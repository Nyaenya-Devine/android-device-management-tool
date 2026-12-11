import { NextRequest } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";

export type ApiRole = "viewer" | "operator" | "admin" | "security_analyst";

/**
 * Commands that only an admin may issue and that always require a second,
 * distinct approver.
 *
 * This list was previously written out twice — once inside canIssueCommand's
 * role check and once inside requiresDualControl. Two copies of a security
 * rule is a drift hazard: adding a new destructive command to one and not the
 * other would either let an operator issue it, or let it skip dual control,
 * with nothing to catch the mistake. It is now defined once.
 */
export const DESTRUCTIVE_COMMANDS = ["WIPE", "RELINQUISH_OWNERSHIP", "RESET_PASSWORD"] as const;

export type DestructiveCommand = (typeof DESTRUCTIVE_COMMANDS)[number];

export function isDestructiveCommand(commandType: string): commandType is DestructiveCommand {
  return (DESTRUCTIVE_COMMANDS as readonly string[]).includes(commandType);
}

export type ApiIdentity = { actor: string; role: ApiRole };

const VALID_ROLES = new Set<ApiRole>(["viewer", "operator", "admin", "security_analyst"]);

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

function bearer(req: NextRequest, header = "authorization"): string | null {
  const value = req.headers.get(header)?.trim();
  if (!value || !value.toLowerCase().startsWith("bearer ")) return null;
  const token = value.slice(7).trim();
  return token && token.length <= 512 ? token : null;
}

function configuredIdentity(prefix: "MDM_API" | "MDM_APPROVER"): ApiIdentity | null {
  const token = process.env[`${prefix}_TOKEN`];
  const actor = process.env[`${prefix}_ACTOR`];
  const role = process.env[`${prefix}_ROLE`] as ApiRole | undefined;
  if (!token || !actor || !role) return null;
  if (token.length < 32 || token.length > 512) return null;
  if (actor.length < 1 || actor.length > 100 || !/^[A-Za-z0-9._-]+$/.test(actor)) return null;
  if (!VALID_ROLES.has(role)) return null;
  return { actor, role };
}

function demoIdentity(req: NextRequest): ApiIdentity | null {
  if (process.env.MDM_PUBLIC_DEMO !== "true") return null;
  const secret = process.env.CREDENTIALS_SECRET;
  const session = req.cookies.get("mdm-demo")?.value;
  if (!secret || secret.length < 32 || !session) return null;
  const payload = "public-demo.operator.v1";
  const expected = `${payload}.${createHmac("sha256", secret).update(payload).digest("base64url")}`;
  return safeEqual(session, expected) ? { actor: "public-demo", role: "operator" } : null;
}

export function authenticateApiRequest(req: NextRequest): ApiIdentity | null {
  const demo = demoIdentity(req);
  if (demo) return demo;
  const configured = configuredIdentity("MDM_API");
  const supplied = bearer(req);
  if (!configured || !supplied || !safeEqual(supplied, process.env.MDM_API_TOKEN!)) return null;
  return configured;
}

export function authenticateApprover(req: NextRequest): ApiIdentity | null {
  const configured = configuredIdentity("MDM_APPROVER");
  const supplied = bearer(req, "x-mdm-approval-authorization");
  if (!configured || !supplied || !safeEqual(supplied, process.env.MDM_APPROVER_TOKEN!)) return null;
  return configured;
}

export function canIssueCommand(role: ApiRole, commandType: string): boolean {
  if (role === "admin") return true;
  if (role === "operator") return !isDestructiveCommand(commandType);
  return false;
}

export function requiresDualControl(commandType: string): boolean {
  return isDestructiveCommand(commandType);
}
