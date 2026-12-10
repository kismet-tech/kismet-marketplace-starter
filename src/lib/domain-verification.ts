import { domainVerificationResponse, type DomainVerificationProof } from '@kismet-tech/sdk/server';

/** Trusted server configuration only. The SDK checks expiry and exact HTTPS host
 * on every request; parsing this binding never marks the domain verified.
 */
export function starterDomainVerification(
    request: Request,
    configuration: { origin: string; proofJson?: string }
): Response {
    let proof: DomainVerificationProof | null = null;
    try {
        const value: unknown = JSON.parse(configuration.proofJson ?? 'null');
        if (
            value &&
            typeof value === 'object' &&
            !Array.isArray(value) &&
            'hostname' in value &&
            typeof value.hostname === 'string' &&
            'proof' in value &&
            typeof value.proof === 'string' &&
            'expiresAt' in value &&
            typeof value.expiresAt === 'string'
        ) {
            proof = { hostname: value.hostname, proof: value.proof, expiresAt: value.expiresAt };
        }
    } catch {
        /* Missing or malformed deployment configuration fails closed. */
    }
    return domainVerificationResponse(request, { origin: configuration.origin, proof });
}
