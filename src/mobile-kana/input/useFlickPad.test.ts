import { beforeEach, describe, expect, it, vi } from "vitest";
import { createFlickPadController } from "./useFlickPad";

/**
 * 테스트용 포인터 이벤트를 만든다.
 */
function pointer(pointerId: number, clientX = 0, clientY = 0) {
  return { pointerId, clientX, clientY, currentTarget: null } as unknown as PointerEvent;
}

describe("createFlickPadController", () => {
  const onCharacter = vi.fn();
  const onUnlockAudio = vi.fn();
  let locked = false;

  const createController = () =>
    createFlickPadController({
      getScript: () => "hiragana",
      onCharacter,
      isLocked: () => locked,
      onUnlockAudio,
    });

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("Element", class {});
    locked = false;
  });

  it.each([
    [0, 0, "あ"],
    [27, 0, "あ"],
    [-40, 0, "い"],
    [0, -40, "う"],
    [40, 0, "え"],
    [0, 40, "お"],
  ])("resolves movement (%i, %i) to %s", (dx, dy, expected) => {
    const controller = createController();

    controller.handlePointerDown("a", pointer(1));
    controller.handlePointerUp(pointer(1, dx, dy));

    expect(onCharacter).toHaveBeenCalledWith(expected);
  });

  it("keeps overlapping pointers from two thumbs", () => {
    const controller = createController();

    controller.handlePointerDown("a", pointer(1));
    controller.handlePointerDown("ka", pointer(2));
    controller.handlePointerUp(pointer(2));
    controller.handlePointerUp(pointer(1));

    expect(onCharacter.mock.calls.map(([character]) => character)).toEqual([
      "か",
      "あ",
    ]);
  });

  it("ignores empty flick directions", () => {
    const controller = createController();

    controller.handlePointerDown("wa", pointer(1));
    controller.handlePointerUp(pointer(1, 0, 40));

    expect(onCharacter).not.toHaveBeenCalled();
  });

  it("discards a cancelled pointer", () => {
    const controller = createController();

    controller.handlePointerDown("a", pointer(1));
    controller.handlePointerCancel(pointer(1));
    controller.handlePointerUp(pointer(1));

    expect(onCharacter).not.toHaveBeenCalled();
  });

  it("unlocks audio on both press and release even while locked", () => {
    const controller = createController();
    locked = true;

    controller.handlePointerDown("a", pointer(1));
    controller.handlePointerUp(pointer(1));

    expect(onUnlockAudio).toHaveBeenCalledTimes(2);
    expect(onCharacter).not.toHaveBeenCalled();
  });
});
