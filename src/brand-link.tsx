import { branding } from "./branding";
import { brand } from "./site";

export function BrandLink() {
  return (
    <a className="brand" href="/">
      {branding.logo ? (
        <picture className={branding.compactLogo ? "responsive-logo" : undefined}>
          {branding.compactLogo && <source media="(max-width: 600px)" srcSet={branding.compactLogo} />}
          <img src={branding.logo} alt={brand} />
        </picture>
      ) : brand}
    </a>
  );
}
