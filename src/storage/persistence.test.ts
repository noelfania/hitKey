import { afterEach, describe, expect, it, vi } from "vitest";
import {
  readStoredBoolean,
  readStoredCharacterStats,
  readStoredKeyboardLayout,
  readStoredNumber,
  readStoredString,
  readStoredTrainingMode,
  writeStoredValue,
} from "./persistence";

/**
 * localStorage 대역을 window에 설치한다.
 */
function stubStorage(values: Record<string, string>) {
  vi.stubGlobal("window", {
    localStorage: { getItem: (key: string) => values[key] ?? null },
  });
}

describe("persistence", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("falls back when accessing localStorage throws", () => {
    vi.stubGlobal("window", {
      get localStorage() {
        throw new DOMException("denied", "SecurityError");
      },
    });

    expect(readStoredString("any")).toBeNull();
    expect(readStoredTrainingMode()).toBe("all");
    expect(readStoredBoolean("any", true)).toBe(true);
    expect(readStoredNumber("any", 7)).toBe(7);
    expect(readStoredKeyboardLayout()).toBeNull();
    expect(readStoredCharacterStats()).toEqual({});
    expect(() => writeStoredValue("any", "1")).not.toThrow();
  });

  it("does not throw when writing exceeds the quota", () => {
    vi.stubGlobal("window", {
      localStorage: {
        setItem: () => {
          throw new DOMException("full", "QuotaExceededError");
        },
      },
    });

    expect(() => writeStoredValue("any", "1")).not.toThrow();
  });

  it("rejects invalid stored values", () => {
    stubStorage({
      "shot-key:training-mode": "both",
      "shot-key:keyboard-layout": "dvorak",
      flag: "yes",
      count: "-1",
    });

    expect(readStoredTrainingMode()).toBe("all");
    expect(readStoredKeyboardLayout()).toBeNull();
    expect(readStoredBoolean("flag", false)).toBe(false);
    expect(readStoredNumber("count", 3)).toBe(3);
  });

  it("repairs corrupted character stats", () => {
    stubStorage({ "shot-key:character-stats": "{broken" });
    expect(readStoredCharacterStats()).toEqual({});

    stubStorage({
      "shot-key:character-stats": JSON.stringify({
        a: { attempts: 2, miss: "x", recentOutcomes: ["hit", "bad"] },
        b: null,
      }),
    });
    const stats = readStoredCharacterStats();

    expect(Object.keys(stats)).toEqual(["a"]);
    expect(stats.a.attempts).toBe(2);
    expect(stats.a.miss).toBe(0);
    expect(stats.a.recentOutcomes).toEqual(["hit"]);
  });
});
