---
name: Kana layout audio
overview: 카나 출제 영역을 약 3/4 높이로 줄이고 Most missed를 키패드 아래로 옮기며, 게이지를 문자 바로 아래로 재배치한다. 동시에 iOS Web Audio unlock을 silent-buffer 방식으로 강화한다.
todos:
  - id: layout-most-missed
    content: Most missed를 App에서 FlickPad 아래로 이동, 출제 영역 축소·패드 flex 확대
    status: completed
  - id: gauge-under-glyphs
    content: kana-prompt flex 재구성으로 게이지를 문자 바로 아래로
    status: completed
  - id: ios-audio-unlock
    content: silent buffer unlock + interrupted 처리 + Sound ON 확인음
    status: completed
  - id: docs-kana-layout
    content: kana-minigame-rules.md 레이아웃·게이지 위치 문구 갱신
    status: completed
isProject: false
---

# 카나 레이아웃 축소·Most missed 하단·게이지·iOS 사운드

## 목표 (스크린 주석 기준)

1. 출제(흰 카드) 영역 높이를 대략 **1/4 축소** → 확보 공간은 플릭 패드가 흡수
2. **Most missed**를 상단에서 **키패드 아래(최하단)** 로 이동
3. **게이지**를 데스크탑처럼 **출제 문자 바로 아래**에 두기
4. **아이폰에서 효과음**이 나도록 unlock 강화

## 레이아웃

현재 [`App.tsx`](src/mobile-kana/App.tsx) 순서: BuildMeta → Footer → Challenge(Most missed 포함) → FlickPad  
패드 고정 [`33.333dvh`](src/mobile-kana/styles.css).

변경 후 셸 순서:

```
BuildMeta → KanaFooter → KanaChallenge → FlickPad → Most missed
```

- Most missed 마크업을 [`KanaChallenge.tsx`](src/mobile-kana/components/KanaChallenge.tsx)에서 분리해 App에서 패드 아래에 렌더(같은 `weakestCharacters` 전달). 작은 컴포넌트 또는 Challenge에서 바만 export.
- [`.kana-challenge`](src/mobile-kana/styles.css) / [`.kana-prompt`](src/mobile-kana/styles.css): `flex: 1`로 남는 높이를 전부 먹지 않게 `flex: 0 1 auto` + `max-height`로 이전 가용 높이의 약 75% 캡(예: `max-height: 28dvh` 전후, 실기기에서 미세 조정).
- [`.kana-flick-pad`](src/mobile-kana/styles.css): `33.333dvh` 고정 해제 → `flex: 1 1 auto; min-height: 33.333dvh`로 줄어든 출제 영역·Most missed 이동으로 생긴 공간을 키가 차지.
- 문서 [`kana-minigame-rules.md`](docs/reference/kana-minigame-rules.md)의 “BuildMeta → … → 하단 1/3 플릭” 문구를 새 순서·가변 패드에 맞게 수정.

## 게이지가 위에 붙는 원인과 수정

[`kana-prompt-stage`](src/mobile-kana/styles.css)가 `position: absolute; inset: 0`이라 문서 흐름에서 높이를 안 잡고, 인플로우인 [`.kana-inline-gauge`](src/mobile-kana/styles.css)가 **흰 카드 상단**에 붙음(스크린샷의 위쪽 민트 선). DOM상으로는 문자 다음이지만 시각적으로는 위.

데스크탑 패턴([`ChallengeCard`](src/components/ChallengeCard.tsx): 문자 줄 → `challenge-inline-gauge`)에 맞춤:

- `.kana-prompt`를 **세로 flex**로 변경
- `.kana-prompt-stage`의 full-bleed absolute 제거 → flex 중앙(문자 행)으로 배치
- 그 아래 인플로우로 게이지 → 그 아래 `READY`/`PERFECT` 등 status
- 글리프 세로 중심 규칙은 “프롬프트 전체 중심” 대신 **문자 스테이지 블록 중심**으로 유지(문서 한 줄 갱신)

## iOS 사운드

현재 [`feedbackAudio.ts`](src/audio/feedbackAudio.ts)는 `resume()`만 하고, `state !== "running"`이면 재생을 포기함. iOS/WebKit(Edge 포함)에서는 이것만으로는 부족하거나 `interrupted`에서 계속 막히는 경우가 많음.

강화안(같은 모듈 안):

1. **Silent buffer unlock**: 제스처 중 1샘플 silent `AudioBufferSource`를 `destination`에 `start(0)` 후 `await resume()` (표준 iOS unlock 패턴)
2. `interrupted`도 다시 `resume` 시도
3. 재생 가드: `closed`만 스킵, `running` 강제 조건 완화(또는 resume 직후 재확인)
4. Sound 토글 ON 시 unlock + **짧은 확인음** 한 번(제스처 안에서 실제로 들리는지 즉시 검증)
5. 기존 카나 `pointerdown` / PC `keydown` unlock 유지

볼륨·오실레이터 경로(`FEEDBACK_TONE_VOLUME = 1`)는 유지. 하드웨어 무음 스위치는 코드로 우회 불가 — unlock 후에도 무음이면 기기 링 모드 확인이 필요함.

## 수동 확인

- Most missed가 키 아래 한 줄, 말줄임 유지
- 출제 카드가 이전보다 낮고 패드가 더 큼
- 게이지가 문자(`へ` 등) **바로 아래**, READY는 그 아래/하단
- 아이폰 Edge: Sound 토글 시 확인음 → 플릭 HIT/MISS 효과음
- MISS 사선·Restart·게이지 decay 회귀 없음
