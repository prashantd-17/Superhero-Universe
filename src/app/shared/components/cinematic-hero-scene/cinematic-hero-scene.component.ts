import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  ViewChild,
  inject,
  Input,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/**
 * Real-time Three.js superhero scene.
 * Models are loaded lazily from the repository's main-branch asset files via jsDelivr.
 * Browser-only initialization keeps WebGL and GLTFLoader out of the SSR render pass.
 */
@Component({
  selector: 'app-cinematic-hero-scene',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="scene-shell" aria-hidden="true">
      <canvas #sceneCanvas class="scene-canvas"></canvas>
      <div class="scene-vignette"></div>
      <div class="scene-grain"></div>
    </div>
  `,
  styles: `
    :host {
      position: absolute;
      z-index: 1;
      inset: 0 0 0 38%;
      display: block;
      overflow: hidden;
      pointer-events: none;
    }
    .scene-shell, .scene-canvas, .scene-vignette, .scene-grain {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }
    .scene-shell { overflow: hidden; }
    .scene-canvas { display: block; outline: 0; }
    .scene-vignette {
      background:
        linear-gradient(90deg, rgba(8,9,11,.86) 0%, rgba(8,9,11,.34) 20%, rgba(8,9,11,.04) 48%, transparent 100%),
        linear-gradient(0deg, #08090b 0%, transparent 16%, rgba(8,9,11,.04) 100%);
    }
    .scene-grain {
      opacity: .09;
      background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.35'/%3E%3C/svg%3E");
      mix-blend-mode: soft-light;
    }
    @media (max-width: 760px) {
      :host { inset: 0 -8% 28% 12%; opacity: .9; }
      .scene-vignette {
        background:
          linear-gradient(90deg, rgba(8,9,11,.3), rgba(8,9,11,.12) 65%, rgba(8,9,11,.5)),
          linear-gradient(0deg, #08090b 0%, transparent 34%, rgba(8,9,11,.28) 100%);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .scene-grain { display: none; }
    }
  `,
})
export class CinematicHeroSceneComponent {
  @Input() modelUrl = 'https://cdn.jsdelivr.net/gh/prashantd-17/Superhero-Universe@main/iron_man.glb';
  @Input() sceneTheme: 'stark' | 'gotham' = 'stark';
  @ViewChild('sceneCanvas', { static: true }) private canvasRef!: ElementRef<HTMLCanvasElement>;

  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private renderer?: THREE.WebGLRenderer;
  private scene?: THREE.Scene;
  private camera?: THREE.PerspectiveCamera;
  private character?: THREE.Group;
  private mixer?: THREE.AnimationMixer;
  private clock = new THREE.Clock();
  private resizeObserver?: ResizeObserver;
  private scrollCleanup?: () => void;
  private characterBaseY = 0;
  private reducedMotion = false;
  private destroyed = false;

  constructor() {
    this.destroyRef.onDestroy(() => this.dispose());
    afterNextRender(() => {
      if (isPlatformBrowser(this.platformId)) void this.initialize();
    });
  }

  private async initialize(): Promise<void> {
    const canvas = this.canvasRef.nativeElement;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: window.innerWidth > 760,
        powerPreference: 'high-performance',
      });
    } catch {
      // Keep the page usable on browsers/devices where WebGL is unavailable.
      this.destroyed = true;
      return;
    }

    const renderer = this.renderer;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 760 ? 1.15 : 1.6));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.38;

    this.scene = new THREE.Scene();
    const sceneColor = this.sceneTheme === 'stark' ? 0x080a10 : 0x080a10;
    this.scene.background = new THREE.Color(sceneColor);
    this.scene.fog = new THREE.FogExp2(sceneColor, 0.035);
    this.camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    // Keep the model in the visual center of the right-hand character stage.
    this.camera.position.set(2.05, 2.45, 9.25);
    this.camera.lookAt(2.05, 2.35, 0);

    this.buildGothamEnvironment();
    this.resize();
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas.parentElement ?? canvas);

    try {
      const gltf = await new GLTFLoader().loadAsync(this.modelUrl);
      if (this.destroyed) {
        this.disposeObject(gltf.scene);
        return;
      }
      this.character = gltf.scene;
      this.prepareCharacter(this.character);
      this.characterBaseY = this.character.position.y;
      this.scene.add(this.character);

      if (gltf.animations.length) {
        this.mixer = new THREE.AnimationMixer(this.character);
        const preferred = gltf.animations.find((clip) => /idle|breath|cape|stand/i.test(clip.name)) ?? gltf.animations[0];
        this.mixer.clipAction(preferred).play();
      }
      await this.initScrollMotion();
    } catch (error) {
      // The local model is intentionally not fetched from a third-party CDN.
      // Add the authorized GLB at the documented public path to activate it.
      console.warn('[CinematicHeroScene] 3D character model could not be loaded:', this.modelUrl, error);
    }

    this.renderer.setAnimationLoop(() => this.renderFrame());
  }

  private buildGothamEnvironment(): void {
    const scene = this.scene!;
    const ambient = new THREE.HemisphereLight(this.sceneTheme === 'stark' ? 0xe8edf8 : 0x9ab8d8, 0x171923, 2.0);
    scene.add(ambient);

    const moon = new THREE.DirectionalLight(this.sceneTheme === 'stark' ? 0xffd7ad : 0xb4d0f5, 3.4);
    moon.position.set(-4, 8, 5);
    scene.add(moon);

    const rim = new THREE.SpotLight(this.sceneTheme === 'stark' ? 0xff783d : 0xe0c28b, 115, 30, Math.PI / 4.5, 0.55, 1.1);
    rim.position.set(4.5, 7, 4);
    rim.target.position.set(1.2, 1.7, 0);
    scene.add(rim, rim.target);

    const redFill = new THREE.PointLight(this.sceneTheme === 'stark' ? 0xff4b20 : 0x8f1724, 18, 12, 2);
    redFill.position.set(4, 2.3, -1.5);
    scene.add(redFill);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(60, 60),
      new THREE.MeshStandardMaterial({ color: 0x10141b, roughness: 0.82, metalness: 0.18 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.04;
    scene.add(ground);

    const buildingMaterial = new THREE.MeshStandardMaterial({
      color: 0x111720,
      roughness: 0.76,
      metalness: 0.25,
      emissive: 0x080e18,
      emissiveIntensity: 0.3,
    });
    const windowMaterial = new THREE.MeshBasicMaterial({ color: 0xd3a85e, transparent: true, opacity: 0.52 });
    const towerSpecs = [
      [-7.5, 5.4, -9, 2.8, 11, 2.8], [-4.8, 3.3, -7, 2.1, 7, 2.1],
      [6.2, 6.5, -10, 3.2, 13, 3.2], [9.2, 4.2, -7, 2.3, 8, 2.3],
      [-10.5, 3.1, -4, 2.6, 6, 2.6], [12, 3.8, -4, 2.7, 7, 2.7],
      [3.8, 3.2, -13, 2.1, 6.5, 2.1],
    ];
    for (const [x, width, z, depth, height, ignored] of towerSpecs) {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), buildingMaterial);
      tower.position.set(x, height / 2 - 0.08, z);
      scene.add(tower);
      const windowCount = Math.max(2, Math.floor(height / 1.4));
      for (let row = 0; row < windowCount; row++) {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(width * 0.72, 0.035, 0.025), windowMaterial);
        strip.position.set(x, 0.7 + row * 1.25, z + depth / 2 + 0.018);
        scene.add(strip);
      }
    }

    const roofEdge = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.42, 0.28),
      new THREE.MeshStandardMaterial({ color: 0x202a36, metalness: 0.72, roughness: 0.36 }),
    );
    roofEdge.position.set(1.5, 0.2, 2.5);
    scene.add(roofEdge);

    const rainCount = window.innerWidth < 760 ? 260 : 620;
    const rainPositions = new Float32Array(rainCount * 3);
    for (let i = 0; i < rainCount; i++) {
      rainPositions[i * 3] = (Math.random() - 0.5) * 24;
      rainPositions[i * 3 + 1] = Math.random() * 12;
      rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 22 - 3;
    }
    const rainGeometry = new THREE.BufferGeometry();
    rainGeometry.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
    const rain = new THREE.Points(
      rainGeometry,
      new THREE.PointsMaterial({ color: 0x9eb4ce, size: 0.025, transparent: true, opacity: 0.42 }),
    );
    rain.name = 'gotham-rain';
    scene.add(rain);
  }

  private prepareCharacter(model: THREE.Group): void {
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const maxDimension = Math.max(size.x, size.y, size.z) || 1;
    model.scale.setScalar(4.35 / maxDimension);
    // Normalize the GLB around its feet and place it inside the right-side stage.
    model.position.set(-center.x * model.scale.x + 2.05, -box.min.y * model.scale.y, -center.z * model.scale.z);
    model.rotation.set(0, this.sceneTheme === 'stark' ? -0.18 : -0.08, 0);

    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      object.castShadow = true;
      object.receiveShadow = true;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of materials) {
        if ('roughness' in material && typeof material.roughness === 'number') {
          material.roughness = Math.max(0.28, material.roughness);
        }
      }
    });
  }

  private async initScrollMotion(): Promise<void> {
    if (this.reducedMotion || !this.character) return;
    const [{ gsap }, { ScrollTrigger }] = await Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger'),
    ]);
    if (this.destroyed || !this.character) return;
    gsap.registerPlugin(ScrollTrigger);
    const model = this.character;
    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: this.canvasRef.nativeElement.closest('.hero') ?? this.canvasRef.nativeElement,
        start: 'top top',
        end: 'bottom top',
        scrub: 1.2,
      },
    });
    timeline
      .to(model.rotation, { y: 0.42, duration: 1 }, 0)
      .to(model.position, { x: 0.45, y: 0.28, duration: 1 }, 0)
      .to(this.camera!.position, { x: 0.85, y: 2.65, z: 9.1, duration: 1 }, 0);
    this.scrollCleanup = () => {
      timeline.scrollTrigger?.kill();
      timeline.kill();
    };
  }

  private renderFrame(): void {
    if (!this.renderer || !this.scene || !this.camera || this.destroyed) return;
    const delta = Math.min(this.clock.getDelta(), 0.05);
    this.mixer?.update(delta);
    if (this.character && !this.mixer && !this.reducedMotion) {
      const elapsed = this.clock.elapsedTime;
      this.character.position.y = this.characterBaseY + Math.sin(elapsed * 1.1) * 0.035;
      this.character.rotation.z = Math.sin(elapsed * 0.48) * 0.012;
    }
    const rain = this.scene.getObjectByName('gotham-rain') as THREE.Points | undefined;
    const positions = rain?.geometry.getAttribute('position') as THREE.BufferAttribute | undefined;
    if (positions && !this.reducedMotion) {
      for (let i = 0; i < positions.count; i++) {
        const y = positions.getY(i) - delta * 5.2;
        positions.setY(i, y < 0 ? 12 : y);
      }
      positions.needsUpdate = true;
    }
    this.renderer.render(this.scene, this.camera);
  }

  private resize(): void {
    if (!this.renderer || !this.camera) return;
    const canvas = this.canvasRef.nativeElement;
    const width = canvas.clientWidth || canvas.parentElement?.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || canvas.parentElement?.clientHeight || window.innerHeight;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / Math.max(1, height);
    this.camera.position.x = 2.05;
    this.camera.position.y = width < 760 ? 2.65 : 2.45;
    this.camera.position.z = width < 760 ? 10.4 : 9.25;
    this.camera.fov = width < 760 ? 43 : 36;
    this.camera.lookAt(2.05, width < 760 ? 2.35 : 2.35, 0);
    this.camera.updateProjectionMatrix();
  }

  private disposeObject(root: THREE.Object3D): void {
    root.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (mesh.geometry) mesh.geometry.dispose();
      if (mesh.material) {
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        materials.forEach((material) => {
          for (const value of Object.values(material)) {
            if (value instanceof THREE.Texture) value.dispose();
          }
          material.dispose();
        });
      }
    });
  }

  private dispose(): void {
    this.destroyed = true;
    this.scrollCleanup?.();
    this.resizeObserver?.disconnect();
    this.renderer?.setAnimationLoop(null);
    if (this.scene) this.disposeObject(this.scene);
    this.renderer?.dispose();
    this.renderer = undefined;
  }
}
