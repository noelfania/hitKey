---
status: active
audience: developer
verified: 2026-10-31
---

# localStorage 키

정의: [`src/game/constants.ts`](../../src/game/constants.ts) (PC), [`src/mobile-kana/hooks/createKanaSession.ts`](../../src/mobile-kana/hooks/createKanaSession.ts) / [`src/mobile-kana/game/kanaStats.ts`](../../src/mobile-kana/game/kanaStats.ts) (카나)

| 키 | 저장 내용 |
|----|-----------|
| `shot-key:training-mode` | `all` \| `left` \| `right` |
| `shot-key:endless-mode` | `"true"` \| `"false"` (문자열 boolean) |
| `shot-key:character-stats` | 문자별 학습 JSON |
| `shot-key:sound-enabled` | 효과음 on/off (PC·카나 공유) |
| `shot-key:visual-effects-enabled` | 시각효과 on/off |
| `shot-key:keyboard-panel-visible` | 키보드 패널 표시 |
| `shot-key:keyboard-hints-visible` | 키 가이드 하이라이트 (Guide) |
| `shot-key:typed-key-flash-enabled` | 키캡 반짝 (Flash) |
| `shot-key:typing-font` | `consolas` \| `cascadia` (UI 프리셋; 그 외 값은 기본으로 폴백) |
| `shot-key:best-score` | 최고 점수 |
| `shot-key:best-streak` | 최고 연속 |
| `shot-key:best-survival-ms` | 최고 버틴 시간(ms) |
| `shot-key:theme` | `light` \| `dark` |
| `shot-key:keyboard-layout` | `us` \| `jis` (없으면 선택 모달) |
| `shot-key:kana-script` | `hiragana` \| `katakana` (모바일 카나) |
| `shot-key:kana-character-stats:hiragana` | 히라가나 + 해당 모드 공용 구두점 문자 통계 JSON |
| `shot-key:kana-character-stats:katakana` | 카타카나 + 해당 모드 공용 구두점 문자 통계 JSON |

읽기/쓰기:

- 공용·PC 키: [`src/storage/persistence.ts`](../../src/storage/persistence.ts) 헬퍼. 저장소 차단·용량 초과 시 기본값으로 동작하며 예외를 던지지 않음
- `shot-key:kana-script`: `createKanaSession`이 persistence 헬퍼(`readStoredString`, `writeStoredValue`) 사용
- 카나 문자 통계: `kanaStats.ts`가 직접 검증·저장
