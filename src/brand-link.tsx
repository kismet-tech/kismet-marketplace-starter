import { branding } from "./branding";
import { brand } from "./site";

export function BrandLink() {
  return (
    <a className="brand" href="/">
      {branding.logo ? <img src={branding.logo} alt={brand} /> : brand}
    </a>
  );
}
