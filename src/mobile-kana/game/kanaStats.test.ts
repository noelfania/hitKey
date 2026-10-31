import { describe, expect, it } from "vitest";
import {
  getKanaVisualRiskAlpha,
  getWeakestKanaCharacters,
  updateKanaStatsOnHit,
  updateKanaStatsOnMiss,
} from "./kanaStats";
import type { KanaCharacterStats } from "./types";

/**
 * 지정한 횟수만큼 HIT/MISS를 반영한 통계를 만든다.
 */
function buildStats(character: string, hits: number, misses: number) {
  let stats: KanaCharacterStats = {};
  for (let index = 0; index < hits; index += 1) {
    stats = updateKanaStatsOnHit(stats, character);
  }
  for (let index = 0; index < misses; index += 1) {
    stats = updateKanaStatsOnMiss(stats, character);
  }
  return stats;
}

describe("kanaStats", () => {
  it("counts attempts and misses and limits recent history", () => {
    const stat = buildStats("あ", 12, 3)["あ"];

    expect(stat.attempts).toBe(15);
    expect(stat.misses).toBe(3);
    expect(stat.recentOutcomes).toHaveLength(10);
  });

  it("keeps risk at zero without samples and within the cap with many misses", () => {
    expect(getKanaVisualRiskAlpha(undefined)).toBe(0);

    const risk = getKanaVisualRiskAlpha(buildStats("あ", 0, 50)["あ"]);

    expect(risk).toBeGreaterThan(0);
    expect(risk).toBeLessThanOrEqual(0.95);
  });

  it("ranks the most missed character first and honours the limit", () => {
    const stats = {
      ...buildStats("あ", 9, 1),
      ...buildStats("か", 1, 9),
      ...buildStats("さ", 5, 5),
    };
    const ranking = getWeakestKanaCharacters(stats, 2);

    expect(ranking.map((item) => item.character)).toEqual(["か", "さ"]);
    expect(ranking[0].missRateLabel).toBe("90%");
    expect(ranking[0].sampleLabel).toBe("(9/10)");
  });
});
