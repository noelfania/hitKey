import { describe, expect, it } from "vitest";
import { getGojuonPool } from "../game/gojuon";
import type { FlickDirection, FlickKeyId, KanaScript } from "../game/types";
import { flickPadLayout, resolveFlickCharacter } from "./flickMap";

const directions: FlickDirection[] = ["center", "up", "down", "left", "right"];
const nonKeyCells = new Set<unknown>([null, "skeleton", "restart"]);
const keyIds = flickPadLayout
  .flat()
  .filter((cell): cell is FlickKeyId => !nonKeyCells.has(cell));

describe("flick map", () => {
  it.each<KanaScript>(["hiragana", "katakana"])(
    "can input every %s challenge character from the pad",
    (script) => {
      const typeable = new Set(
        keyIds.flatMap((keyId) =>
          directions.map((direction) =>
            resolveFlickCharacter(script, keyId, direction),
          ),
        ),
      );

      expect(getGojuonPool(script).filter((c) => !typeable.has(c))).toEqual([]);
    },
  );
});
