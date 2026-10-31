---
status: active
audience: developer
verified: 2026-10-31
---

# 아키텍처

SolidJS + Vite 단일 페이지 앱. PC 쿼티와 모바일 카나 미니게임은 **진입만 공유**하고 게임 로직·UI는 분리한다. 카나는 게이지·속도 판정만 PC `game/scoring`·`game/constants`를 재사용한다.

## 진입 분기

[`src/main.tsx`](../../src/main.tsx): `?mode=` 강제 → 아니면 coarse pointer / 좁은 뷰포트면 `mobile-kana`, 아니면 PC `App`.

## `src/` 모듈 맵

```
src/
  main.tsx                 # bootstrap: pc | kana 선택 후 render
  App.tsx                  # PC ShotKey 셸
  App.css / index.css
  buildMeta.ts
  infoConsole.ts
  vite-env.d.ts
  game/                    # PC 쿼티 전용 (+ 카나가 scoring/constants 일부 재사용)
    constants.ts
    types.ts
    keyboardLayout.ts
    keyInput.ts            # keydown 판정 대상 필터
    challengeQueue.ts
    scoring.ts
    stats.ts
    formatting.ts
  storage/
    persistence.ts
  audio/
    feedbackAudio.ts       # PC·카나 모두 import 가능 (상태 비공유)
  hooks/
    createGameSession.ts
    createDocumentVisible.ts # 탭 표시 여부 (PC·카나 게이지 일시정지)
    useTheme.ts
  components/              # PC UI (+ BuildMeta는 카나도 사용)
    BuildMeta.tsx
    ChallengeCard.tsx
    ChallengeCharacter.tsx
    GameFooter.tsx
    KeyboardLayoutModal.tsx
    KeyboardPanel.tsx
  mobile-kana/             # 모바일 카나 미니게임 (쿼티 세션 비재사용)
    App.tsx
    styles.css
    game/                  # gojuon, challenge, kanaStats, types
    input/                 # flickMap, useFlickPad
    hooks/createKanaSession.ts
    components/            # KanaChallenge, FlickPad, KanaFooter, KanaMostMissed
```

## 데이터 흐름 (PC 요약)

1. `createGameSession` — signal 상태, `keydown` 입력, focus decay, `keyboardLayout` id
2. `keyboardLayout` → `getChallengePool(layoutId)` / `getKeyboardRows(layoutId)`
3. `challengeQueue` — 가중 랜덤 출제, MISS 재출제 삽입
4. `characterStats` — localStorage 동기화, 약점 키 색상·재출제 가중치

## 데이터 흐름 (카나 요약)

1. `createKanaSession` — 출제·스크립트 토글·게이지·문자 통계 (keydown 없음)
2. `FlickPad` pointer → `flickMap`으로 문자 확정 → `submitCharacter` → `kanaStats` 갱신
3. `characterRiskMap` / `weakestCharacters` → 플릭 개별 글자 색·`KanaMostMissed` 랭킹
4. 테마·BuildMeta·효과음 모듈·공통 `App.css`를 PC와 공유(세션 상태는 공유하지 않음)

## 테스트

Vitest(`npm test`, 설정: `vitest.config.ts`). 순수 로직만 대상으로 하며 테스트는 대상 코드 옆 `*.test.ts`에 둔다. 세션·UI 동작은 [push 전 검증](../development/verify-before-push.md)의 수동 플레이로 확인한다.

## 관련 문서

- 게임 규칙: [gameplay-rules.md](gameplay-rules.md)
- 카나 미니게임: [kana-minigame-rules.md](kana-minigame-rules.md)
- 레이아웃 확장: [keyboard-layout-extensibility.md](keyboard-layout-extensibility.md)
- storage 키: [storage-keys.md](storage-keys.md)
