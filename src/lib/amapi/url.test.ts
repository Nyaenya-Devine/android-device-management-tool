import { describe, it, expect } from "vitest";
import { resolveAmapiUrl } from "./url";

const BASE = "https://androidmanagement.googleapis.com/v1";

/**
 * The access token travels in this request's Authorization header, so the
 * origin has to be non-negotiable. These cases are the ones that would have
 * quietly succeeded before.
 */
describe("resolveAmapiUrl", () => {
  it("prefixes a normal relative endpoint", () => {
    expect(resolveAmapiUrl("enterprises/LC01/devices/abc")).toBe(`${BASE}/enterprises/LC01/devices/abc`);
  });

  it("tolerates a leading slash", () => {
    expect(resolveAmapiUrl("/enterprises/LC01/policies/p1")).toBe(`${BASE}/enterprises/LC01/policies/p1`);
  });

  it("allows an absolute URL that is already on the AMAPI origin", () => {
    const same = `${BASE}/enterprises/LC01/devices/abc`;
    expect(resolveAmapiUrl(same)).toBe(same);
  });

  it("refuses an absolute URL to any other host", () => {
    for (const evil of [
      "https://attacker.example/steal",
      "http://169.254.169.254/latest/meta-data/",
      "http://localhost:8080/admin",
      "https://androidmanagement.googleapis.com.evil.example/v1/x",
      "file:///etc/passwd",
    ]) {
      expect(() => resolveAmapiUrl(evil)).toThrow(/non-AMAPI/);
    }
  });

  it("refuses protocol-relative endpoints", () => {
    expect(() => resolveAmapiUrl("//attacker.example/x")).toThrow(/non-AMAPI/);
  });

  it("refuses traversal out of the version prefix", () => {
    expect(() => resolveAmapiUrl("../../../etc/passwd")).toThrow(/'\.\.'/);
    expect(() => resolveAmapiUrl("enterprises/../../admin")).toThrow(/'\.\.'/);
  });

  it("refuses an empty endpoint", () => {
    expect(() => resolveAmapiUrl("")).toThrow(/empty/);
    expect(() => resolveAmapiUrl("   ")).toThrow(/empty/);
  });
});
