import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { requiresAgeGate } from "@/lib/age-gate";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

beforeEach(() => {
  localStorage.clear();
  vi.resetModules();
});
afterEach(() => vi.restoreAllMocks());

describe("device id", () => {
  it("is created once and kept under kvartal_device", async () => {
    const { getDeviceId } = await import("@/lib/device");
    const id = getDeviceId();
    expect(id).toMatch(UUID);
    expect(localStorage.getItem("kvartal_device")).toBe(id);
    expect(getDeviceId()).toBe(id);
  });

  it("falls back to one in-memory id when storage is blocked", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const { getDeviceId } = await import("@/lib/device");
    const id = getDeviceId();
    expect(id).toMatch(UUID);
    expect(getDeviceId()).toBe(id);
  });
});

describe("18+ gate", () => {
  it("covers every screen except Welcome and /pomosht", () => {
    for (const path of ["/home", "/heroes", "/chat/niki", "/council", "/share", "/home/"]) {
      expect(requiresAgeGate(path)).toBe(true);
    }
    expect(requiresAgeGate("/")).toBe(false);
    expect(requiresAgeGate("/pomosht")).toBe(false);
    expect(requiresAgeGate("/pomosht/")).toBe(false);
  });

  it("is not confirmed until the visitor confirms", async () => {
    const { readAgeConfirmed, confirmAge } = await import("@/lib/age-gate");
    expect(readAgeConfirmed()).toBe(false);
    confirmAge();
    expect(readAgeConfirmed()).toBe(true);
  });
});
