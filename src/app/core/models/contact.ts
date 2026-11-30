export const CONTACT_ENQUIRY_TYPES = [
  'General Enquiry',
  'Brand Collaboration',
  'Sponsorship',
  'Business Partnership',
  'Content Collaboration',
  'Advertising / Promotion',
  'Other',
] as const;

/** All contact fields are sent to the externally hosted email service. */
export interface ContactFormData {
  name: string;
  email: string;
  enquiryType: string;
  subject: string;
  message: string;
}

export function emptyContactFormData(): ContactFormData {
  return {
    name: '',
    email: '',
    enquiryType: '',
    subject: '',
    message: '',
  };
}
