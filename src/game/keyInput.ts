type GameKeyEvent = Pick<
  KeyboardEvent,
  "key" | "ctrlKey" | "metaKey" | "altKey" | "isComposing" | "getModifierState"
>;

/**
 * keydown 이벤트가 판정 대상 문자 입력인지 판별한다.
 * 브라우저 단축키 조합과 Space(포커스된 버튼 실행)는 판정하지 않는다.
 * @param event 판별할 키보드 이벤트
 * @returns 판정 대상 문자 입력이면 true
 */
export function isGameCharacterKey(event: GameKeyEvent) {
  if (event.isComposing || event.key.length !== 1 || event.key === " ") {
    return false;
  }

  if (event.metaKey) {
    return false;
  }

  // Windows의 AltGr은 Ctrl+Alt로도 보고되므로 먼저 문자 입력으로 인정한다.
  if (event.getModifierState("AltGraph")) {
    return true;
  }

  return !event.ctrlKey && !event.altKey;
}
