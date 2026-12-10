import type { FooterSettings } from "./footer";
/** Override these values in an installation to use the operator's own identity. */
export const branding: {
  logo?: string;
  managerDescription?: string;
  primary?: string;
  onPrimary?: string;
  footer?: FooterSettings;
} = {};
