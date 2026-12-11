/**
 * Endpoint resolution for the Android Management API.
 *
 * Kept separate from amapi-service.ts because that module is `server-only`,
 * which makes it unimportable from a test; the URL rules are exactly the part
 * worth testing in isolation.
 */

export const AMAPI_BASE_URL = "https://androidmanagement.googleapis.com/v1";

/**
 * Resolve an API endpoint to an absolute URL, refusing to leave the AMAPI origin.
 *
 * This previously lived inline in callAmapi and read
 * `endpoint.startsWith("http") ? endpoint : ...`, which meant any caller
 * passing an absolute URL would have the request — including its
 * `Authorization: Bearer <google access token>` header — sent to whatever host
 * that string named. That is an SSRF sink by construction, even though no
 * current caller can reach it: every googleDeviceName/googlePolicyName is
 * either built server-side from a validated `enterprises/[A-Za-z0-9_-]+` id or
 * seeded. Defence in depth is cheap here and the cost of being wrong is
 * exfiltrating a Google credential, so the absolute-URL path is pinned to the
 * one origin this module exists to talk to.
 */
export function resolveAmapiUrl(endpoint: string): string {
  const trimmed = endpoint.trim();
  if (!trimmed) throw new Error("AMAPI endpoint must not be empty");

  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed) || trimmed.startsWith("//")) {
    if (!trimmed.startsWith(`${AMAPI_BASE_URL}/`)) {
      throw new Error("Refusing to call a non-AMAPI absolute endpoint");
    }
    return trimmed;
  }

  const relative = trimmed.replace(/^\/+/, "");
  // `..` would let a stored value climb out of the version prefix.
  if (relative.split("/").includes("..")) {
    throw new Error("Refusing to call an AMAPI endpoint containing '..'");
  }
  return `${AMAPI_BASE_URL}/${relative}`;
}
