---
name: Kana gauge combo
overview: 모바일 카나에 PC형 게이지·속도 피드백·스트릭·Restart를 넣고, 자주 틀린 글자 위험 하이라이트를 더 진하게 만든다.
todos:
  - id: session-gauge
    content: createKanaSession에 게이지 decay/보상/MISS/TIME OUT·streak·속도 판정·restart 확장
    status: completed
  - id: challenge-ui
    content: KanaChallenge에 게이지 바·streak·PERFECT/GOOD/OK/TIME OUT 라벨·카드 애니
    status: completed
  - id: restart-key
    content: FlickPad skeleton-tall을 Restart 버튼으로 연결
    status: completed
  - id: risk-highlight
    content: 자주 틀린 글자 위험 하이라이트(알파 상한·CSS 배율) 강화
    status: completed
  - id: docs
    content: kana-minigame-rules.md 범위·판정·Restart·위험도 상한 갱신
    status: completed
isProject: false
---

# 카나 플릭: 게이지·연속 히트 효과·Restart

## 목표

PC([`createGameSession.ts`](src/hooks/createGameSession.ts))와 같은 긴장감을 카나에 이식한다.

- 게이지: 첫 입력 전 정지 → 120ms 비선형 decay → 정답 보상 / MISS −15 → 0이면 `TIME OUT`
- 연속 히트: `streak` 증가·표시, MISS/`TIME OUT` 시 0
- 시각/소리: 반응속도 티어(`PERFECT`/`GOOD`/`OK`) + MISS 흔들림 (기존 [`feedbackAudio.ts`](src/audio/feedbackAudio.ts) + PC 카드 애니 패턴)
- 다시하기: 우하단 [`skeleton-tall`](src/mobile-kana/input/flickMap.ts)을 Restart 버튼으로 사용
- 약점 글자 하이라이트: 현재보다 눈에 띄게(옅은 빨강 → 진한 위험색)

Score HUD·Endless·Visual 토글은 넣지 않는다(모바일 공간·기존 카나 범위 유지). 게이지 0 후에는 Endless가 없으므로 입력 중단 → Restart로만 재개.

```mermaid
flowchart TD
  flick[FlickPad submit] --> started{hasStarted?}
  started -->|첫 입력| startDecay[decay 시작]
  started --> judge{문자 일치?}
  judge -->|HIT| reward[getRewardBySpeed]
  reward --> gaugeUp[게이지 보상]
  reward --> streakUp[streak++]
  reward --> fx[audio + prompt 애니]
  judge -->|MISS| gaugeDown[게이지 -15]
  gaugeDown --> streak0[streak=0]
  streak0 --> lock[600ms lock]
  decay[120ms decay] --> zero{gauge=0?}
  zero -->|yes| timeout[TIME OUT + 입력 중단]
  restartBtn[skeleton-tall Restart] --> reset[게이지/streak/출제 리셋]
```

## 세션 로직 — [`createKanaSession.ts`](src/mobile-kana/hooks/createKanaSession.ts)

PC에서 이미 공유 가능한 것을 재사용:

- [`getGaugeDecayPerTick`](src/game/scoring.ts) / [`getRewardBySpeed`](src/game/scoring.ts)
- [`gaugeMax`](src/game/constants.ts), `startingGauge`, `decayIntervalMs`, `missPenalty`

추가 상태·동작:

- `gauge`, `streak`, `hasStarted`, `challengeStartedAt`, `sessionStartedAt`/`timeoutElapsedMs`(TIME OUT 경과 표시용)
- `canAcceptInput = gauge > 0`, `isRunning = hasStarted && canAcceptInput`
- `createEffect`로 `isRunning`일 때 120ms decay (PC와 동일)
- `submitCharacter`: HIT 시 `getRewardBySpeed` → 게이지/스트릭/`feedback` tone → `triggerAudioFeedback(tone)` + 시각 트리거; MISS 시 −15·스트릭 0·기존 600ms lock 유지
- `restart()` 확장: lock 해제 + 게이지 100 + streak 0 + hasStarted false + feedback 정지 + 출제 reshuffle (누적 통계는 유지)

피드백 타입([`types.ts`](src/mobile-kana/game/types.ts)): `"ready" | "hit" | "miss"` → PC에 가깝게 `label`/`tone` 구조 또는 `perfect`/`good`/`ok`/`miss`/`timeout`으로 확장. UI 라벨은 `PERFECT`/`GOOD`/`OK`/`MISS`/`TIME OUT`/`READY`.

## UI

### 챌린지 카드 — [`KanaChallenge.tsx`](src/mobile-kana/components/KanaChallenge.tsx) + [`styles.css`](src/mobile-kana/styles.css)

- 프롬프트에 슬림 게이지 바(PC `.gauge-track-slim` / `.gauge-fill` 스타일 재사용 가능 — [`App.css`](src/App.css)가 카나에서도 import됨)
- Streak 숫자 표시(작은 HUD 한 줄)
- 상태 문구를 속도 티어/`TIME OUT`에 맞게 갱신
- 시각 효과: prompt에 `is-miss-shake` / `is-perfect-pop`(및 hit용 flash) 클래스를 PC와 같이 reflow 재트리거. `ref`로 prompt 엘리먼트 전달하거나 세션에서 콜백

### Restart 키 — [`FlickPad.tsx`](src/mobile-kana/components/FlickPad.tsx)

- [`flickMap.ts`](src/mobile-kana/input/flickMap.ts)의 `skeleton-tall`만 특별 처리: 장식 `div` → `button` (`Restart` 라벨, PC Footer와 동일 영문)
- `pointer-events` 활성화, lock/`TIME OUT` 중에도 누를 수 있게 `isInputLocked`와 무관하게 `onRestart` 호출
- 나머지 `skeleton`은 기존처럼 비입력 유지
- CSS: tall 키에 세로 라벨, 스켈레톤보다 약간 더 읽히게(완전 활성 키와는 구분)

### 약점 글자 하이라이트 강화

원인: 위험도 상한 `0.72` × CSS 배경 `×0.22` / 테두리 `×0.28`이라 최대여도 거의 연분홍.

변경:

- [`kanaStats.ts`](src/mobile-kana/game/kanaStats.ts) `getKanaVisualRiskAlpha`: 상한 `0.72` → `0.95`, 초기 샘플 캡(`attempts < 5`)도 비례 상향
- [`styles.css`](src/mobile-kana/styles.css) `.kana-flick-glyph`: 배경 `0.22` → `0.45`, inset 테두리 `0.28` → `0.55` (글자색 mix는 `--glyph-risk` 그대로라 상한 상향만으로도 더 붉어짐)

문서의 `0~0.72` 표기도 `0~0.95`로 맞춤.

### 연결 — [`App.tsx`](src/mobile-kana/App.tsx)

- `KanaChallenge`에 gauge/streak/feedback 전달
- `FlickPad`에 `onRestart={session.restart}`

## 문서

[`docs/reference/kana-minigame-rules.md`](docs/reference/kana-minigame-rules.md) 갱신:

- 포함: 게이지·속도 판정·스트릭·효과음/애니·우하단 Restart
- 미포함에서 Score/Streak HUD·Restart UI 없음 문구 삭제/수정
- TIME OUT 시 입력 중단 → Restart로 재개 명시
- MISS 잠금 600ms 유지(PC 1s와 다름 유지)
- 위험도 표시 범위 `0~0.95`, 하이라이트 더 진함

## 수동 확인

- 첫 플릭 전 게이지 안 깎임 → 이후 decay
- 빠른 연속 HIT: PERFECT 팝 + 높은 tone, streak 증가
- MISS: 흔들림 + miss tone + streak 0 + 사선 lock
- 게이지 0: TIME OUT, 플릭 무시, Restart로 복구
- tall Restart만 동작, 다른 skeleton은 여전히 입력 없음
- 자주 틀린 글자 위험색이 이전보다 분명히 보임(키 전체가 아니라 해당 글리프만)
- 히라/카타 전환·통계 회귀 없음
