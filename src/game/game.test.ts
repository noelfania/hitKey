import { describe, expect, it } from "vitest";
import {
  advanceChallengeQueueWithRetries,
  createChallengeQueue,
  getChallengeCandidates,
  getRandomChallenge,
  insertRetryIntoQueue,
} from "./challengeQueue";
import { isGameCharacterKey } from "./keyInput";
import { getGaugeDecayPerTick, getRewardBySpeed } from "./scoring";
import { updateCharacterStatsOnHit } from "./stats";
import type { ChallengeEntry, PendingRetry } from "./types";

/**
 * 테스트용 keydown 이벤트를 만든다.
 */
function keyEvent(
  key: string,
  modifiers: Partial<{
    ctrlKey: boolean;
    metaKey: boolean;
    altKey: boolean;
    isComposing: boolean;
    altGraph: boolean;
  }> = {},
) {
  return {
    key,
    ctrlKey: false,
    metaKey: false,
    altKey: false,
    isComposing: false,
    ...modifiers,
    getModifierState: (name: string) =>
      name === "AltGraph" && modifiers.altGraph === true,
  };
}

describe("isGameCharacterKey", () => {
  it("accepts plain and shifted characters", () => {
    expect(isGameCharacterKey(keyEvent("a"))).toBe(true);
    expect(isGameCharacterKey(keyEvent("A"))).toBe(true);
    expect(isGameCharacterKey(keyEvent("/"))).toBe(true);
  });

  it("rejects browser shortcuts, Space, named keys, and composition", () => {
    expect(isGameCharacterKey(keyEvent("r", { ctrlKey: true }))).toBe(false);
    expect(isGameCharacterKey(keyEvent("c", { metaKey: true }))).toBe(false);
    expect(isGameCharacterKey(keyEvent("d", { altKey: true }))).toBe(false);
    expect(isGameCharacterKey(keyEvent(" "))).toBe(false);
    expect(isGameCharacterKey(keyEvent("Shift"))).toBe(false);
    expect(isGameCharacterKey(keyEvent("a", { isComposing: true }))).toBe(false);
  });

  it("accepts AltGr characters reported as Ctrl+Alt", () => {
    expect(
      isGameCharacterKey(
        keyEvent("@", { ctrlKey: true, altKey: true, altGraph: true }),
      ),
    ).toBe(true);
  });
});

describe("scoring", () => {
  it.each([
    [450, "PERFECT"],
    [451, "GOOD"],
    [900, "GOOD"],
    [901, "OK"],
  ])("judges %ims as %s", (elapsedMs, label) => {
    expect(getRewardBySpeed(elapsedMs).feedback.label).toBe(label);
  });

  it("decays faster at a higher gauge", () => {
    expect(getGaugeDecayPerTick(100)).toBeGreaterThan(getGaugeDecayPerTick(10));
  });
});

describe("updateCharacterStatsOnHit", () => {
  it("records response time for a measured hit", () => {
    const stat = updateCharacterStatsOnHit({}, "a", 1000).a;

    expect(stat.solvedCount).toBe(1);
    expect(stat.totalResponseMs).toBe(1000);
    expect(stat.slowCount).toBe(1);
    expect(stat.recentOutcomes).toEqual(["slow"]);
  });

  it("excludes an unmeasured first input from response statistics", () => {
    const stat = updateCharacterStatsOnHit({}, "a", null).a;

    expect(stat.attempts).toBe(1);
    expect(stat.solvedCount).toBe(0);
    expect(stat.totalResponseMs).toBe(0);
    expect(stat.slowCount).toBe(0);
    expect(stat.recentOutcomes).toEqual(["hit"]);
  });
});

describe("challengeQueue", () => {
  const retryEntry: ChallengeEntry = {
    character: "a",
    group: "left",
    keyId: "key-a",
    requiresShift: false,
  };

  it("draws only from the selected hand and avoids the previous character", () => {
    const leftCharacters = new Set(
      getChallengeCandidates("left", "us").map((entry) => entry.character),
    );

    for (let index = 0; index < 200; index += 1) {
      const next = getRandomChallenge("left", {}, "us", "a");

      expect(leftCharacters.has(next.character)).toBe(true);
      expect(next.character).not.toBe("a");
    }
  });

  it("uses each layout's own pool", () => {
    const usCharacters = getChallengeCandidates("all", "us").map(
      (entry) => entry.character,
    );
    const jisCharacters = getChallengeCandidates("all", "jis").map(
      (entry) => entry.character,
    );

    expect(usCharacters).not.toEqual(jisCharacters);
  });

  it("does not place a retry right after the same current character", () => {
    const queue = createChallengeQueue("all", {}, "us");
    const inserted = insertRetryIntoQueue(
      { ...queue, current: retryEntry },
      retryEntry,
      1,
    );

    expect(inserted.upcoming[0]).toEqual(queue.upcoming[0]);
    expect(inserted.upcoming[1]).toEqual(retryEntry);
  });

  it("holds a retry until both its delay and distance are met", () => {
    const queue = createChallengeQueue("all", {}, "us");
    const retry: PendingRetry = {
      id: 1,
      entry: retryEntry,
      dueAt: 1000,
      remainingSteps: 2,
    };

    const early = advanceChallengeQueueWithRetries(
      queue,
      "all",
      {},
      "us",
      [retry],
      999,
    );
    expect(early.pendingRetries).toHaveLength(1);

    const due = advanceChallengeQueueWithRetries(
      queue,
      "all",
      {},
      "us",
      [retry],
      1000,
    );
    expect(due.pendingRetries).toHaveLength(0);
    expect(due.queue.upcoming.some((entry) => entry.character === "a")).toBe(
      true,
    );
  });
});
