import { siteOrigin } from "@/lib/agent-site";
import { starterDomainVerification } from "@/lib/domain-verification";
export const dynamic = "force-dynamic";
export function GET(request: Request) {
 return starterDomainVerification(request, {origin: siteOrigin(), proofJson: process.env.KISMET_DOMAIN_VERIFICATION_PROOF});
}
export const HEAD = GET;
