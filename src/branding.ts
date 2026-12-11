import type { FooterSettings } from "./footer";
/** Override these values in an installation to use the operator's own identity. */
export const branding: {
  logo?: string;
  compactLogo?: string;
  managerDescription?: string;
  primary?: string;
  onPrimary?: string;
  footer?: FooterSettings;
} = {
  logo: process.env.NEXT_PUBLIC_SITE_LOGO || undefined,
  compactLogo: process.env.NEXT_PUBLIC_SITE_COMPACT_LOGO || undefined,
};
