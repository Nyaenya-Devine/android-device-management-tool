import { describe, it, expect } from "vitest";
import {
  canIssueCommand,
  requiresDualControl,
  isDestructiveCommand,
  DESTRUCTIVE_COMMANDS,
  type ApiRole,
} from "./api-auth";

/**
 * These rules are the whole authorization model for device commands: an admin
 * may issue anything, an operator may issue anything except a destructive
 * command, and every destructive command additionally needs a second, distinct
 * account to approve it. None of that was covered by a test before, so a
 * regression here would have shipped silently.
 */
describe("device command authorization", () => {
  const ROLES: ApiRole[] = ["viewer", "operator", "admin", "security_analyst"];

  it("lets an admin issue every command", () => {
    for (const cmd of DESTRUCTIVE_COMMANDS) {
      expect(canIssueCommand("admin", cmd)).toBe(true);
    }
    expect(canIssueCommand("admin", "LOCK")).toBe(true);
  });

  it("stops an operator issuing a destructive command", () => {
    for (const cmd of DESTRUCTIVE_COMMANDS) {
      expect(canIssueCommand("operator", cmd)).toBe(false);
    }
  });

  it("lets an operator issue every non-destructive command", () => {
    for (const cmd of ["LOCK", "REBOOT", "CLEAR_APP_DATA", "START_LOST_MODE", "STOP_LOST_MODE"]) {
      expect(canIssueCommand("operator", cmd)).toBe(true);
    }
  });

  it("denies viewer and security_analyst outright", () => {
    for (const role of ["viewer", "security_analyst"] as ApiRole[]) {
      expect(canIssueCommand(role, "LOCK")).toBe(false);
      expect(canIssueCommand(role, "REBOOT")).toBe(false);
    }
  });

  it("requires a second approver for exactly the destructive commands", () => {
    for (const cmd of DESTRUCTIVE_COMMANDS) {
      expect(requiresDualControl(cmd)).toBe(true);
    }
    for (const cmd of ["LOCK", "REBOOT", "CLEAR_APP_DATA", "START_LOST_MODE", "STOP_LOST_MODE"]) {
      expect(requiresDualControl(cmd)).toBe(false);
    }
  });

  it("keeps the operator denial list and the dual-control list identical", () => {
    // The two lists were once duplicated in source; this asserts they cannot
    // drift apart, which is the failure mode that made them worth merging.
    for (const role of ROLES) {
      if (role === "admin") continue;
      for (const cmd of DESTRUCTIVE_COMMANDS) {
        expect(canIssueCommand(role, cmd)).toBe(false);
        expect(requiresDualControl(cmd)).toBe(true);
      }
    }
  });

  it("does not treat lookalike command names as destructive", () => {
    for (const cmd of ["wipe", "WIPE ", " wipe", "WIPE_", "LOCK", ""]) {
      expect(isDestructiveCommand(cmd)).toBe(false);
    }
  });
});
