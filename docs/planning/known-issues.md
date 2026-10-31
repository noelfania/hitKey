---
status: active
audience: developer
verified: 2026-10-31
---

# 알려진 이슈

해결 전 이슈. 고치면 CHANGELOG에 옮기고 여기서 삭제합니다.

## iOS / WebKit — 카나·PC 효과음이 불안정하거나 무음

**증상**

- iPhone(Safari / Edge 등 WebKit)에서 Sound가 켜져 있어도 판정 효과음이 안 나거나, 처음엔 없다가 나중에야 간헐적으로 난다.
- Sound 토글 확인음도 기기·브라우저에 따라 들리지 않을 수 있다.

**상태: v1.4.3에서 유력 원인 수정, iPhone 실기기 확인 대기.** 아래 재현 절차로 확인되면 CHANGELOG에 옮기고 이 항목을 삭제한다.

**적용한 수정**

- [`src/audio/feedbackAudio.ts`](../../src/audio/feedbackAudio.ts): 공유 unlock promise 제거. 제스처마다 동기적으로 silent `AudioBuffer` + `AudioContext.resume()`을 호출하고, `running`이면 같은 콜스택에서 톤 스케줄. resume이 150ms보다 늦게 끝난 톤은 버림
- 카나: 플릭 `pointerdown`·`pointerup`, `Restart` `pointerdown`·`click`에서 `unlockAudio`
- PC: `keydown`에서 `unlockAudio`
- Sound ON 시 확인음

**추정 원인**

- 터치 `pointerdown`이 제스처로 인정되지 않으면 그때 시작한 `resume()`이 끝나지 않을 수 있다. 이전 코드는 이 promise를 공유해 기다렸기 때문에 이후 재생이 모두 막혔다(코드 분석과 가짜 AudioContext 테스트로 확인, 실기기 미확인).
- iOS는 제스처 밖·제스처와 끊긴 async 경로의 Web Audio를 막거나 `suspended`/`interrupted`로 둔다.
- 하드웨어 무음(링/무음 스위치)이 켜져 있으면 Web Audio도 묵음일 수 있다(앱에서 우회 불가).
- Edge on iOS도 WebKit이라 Safari와 동일 제약이 적용된다.

**재현 메모**

- 기기: iPhone + Edge(또는 Safari), 링 모드 ON, Sound 토글 ON
- `?mode=kana`에서 플릭 HIT/MISS, Sound 토글 확인음

**실기기에서 여전히 재현될 때의 다음 후보**

- `<audio>` + 짧은 WAV/data URL fallback (Web Audio 실패 시)
- 첫 화면 “Tap to enable sound” 명시적 unlock UI
- iOS에서 `playsInline` / 별도 unlock 플래그 상태 표시
