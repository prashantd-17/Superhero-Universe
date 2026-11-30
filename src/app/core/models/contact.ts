export const CONTACT_ENQUIRY_TYPES = [
  'General Enquiry',
  'Brand Collaboration',
  'Sponsorship',
  'Business Partnership',
  'Content Collaboration',
  'Advertising / Promotion',
  'Other',
] as const;

/** Visitor-facing fields; the email service maps richer details into its legacy message field. */
export interface ContactFormData {
  name: string;
  email: string;
  company?: string;
  enquiryType: string;
  subject: string;
  message: string;
}

export function emptyContactFormData(): ContactFormData {
  return {
    name: '',
    email: '',
    company: '',
    enquiryType: '',
    subject: '',
    message: '',
  };
}
