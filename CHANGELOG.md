# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

**Language policy:** Existing history through v1.2.0 remains as written. New entries from v1.3.1 onward are written in English.

## [Unreleased]

## [1.4.3] - 2026-10-31

### Fixed

- Audio: a `resume()` that never settles on iOS/WebKit no longer blocks all later sounds; every gesture retries the unlock, including flick `pointerup` and Restart `click` (not yet confirmed on a physical iPhone, see [known issues](docs/planning/known-issues.md))
- PC: non-perfect hits no longer throw a `SyntaxError`, and the hit flash now plays
- PC: browser shortcuts (Ctrl/Cmd/Alt combinations) and Space no longer count as MISS
- PC: game input is ignored while the layout modal is open
- Kana: switching script after TIME OUT no longer leaves the game stuck on READY; a switch now restarts the session and keeps cumulative stats
- Kana: overlapping two-thumb input is no longer dropped
- Response time is measured from the end of the MISS lock, so a fast retry can earn PERFECT/GOOD on PC and kana
- PC: idle time before the first input no longer affects per-character response statistics
- Gauge and survival time pause while the tab is hidden, so best survival is not inflated by throttled timers
- Blocked or full `localStorage` no longer breaks the app

### Changed

- Kana Sound setting persists in the shared `shot-key:sound-enabled` key
- Selecting the already active kana script no longer restarts the session

### Accessibility

- Limit live regions to the current character and judgment
- Layout modal moves focus on open, restores it on close, and closes with Esc when optional
- Add `aria-pressed` to kana toggles, focus outlines for modal and kana buttons, and global `prefers-reduced-motion` handling

### Internal

- Add Vitest (`npm test`) and run it in the Pages workflow
- Update dependencies with `npm audit fix`, including the critical `seroval` advisories in `solid-js`

### Docs

- Sync docs and Cursor guides with v1.4.2 behavior (kana dock layout, no Streak HUD, Endless as toggle, PERFECT/GOOD/OK on kana)

## [1.4.2] - 2026-07-24

### Changed

- Kana shell: top cluster (meta / controls / fixed-height challenge) and bottom dock (Most missed + flick pad); empty middle spacer
- Flick pad 5×5: bottom row of skeleton keys; Restart on bottom-right single cell (former tall Restart is skeleton again)

### Docs

- Document open iOS/WebKit silent-or-flaky feedback audio as a known issue ([docs/planning/known-issues.md](docs/planning/known-issues.md))

## [1.4.1] - 2026-07-24

### Changed

- Kana layout: shrink challenge area to ~3/4 of prior height; keep flick pad at fixed `33.333dvh`
- Move Most missed bar between challenge and flick pad
- Place focus gauge directly under challenge glyphs (full width)

### Fixed

- Stronger iOS Web Audio unlock (silent buffer + interrupted resume + Sound ON chime)

## [1.4.0] - 2026-07-24

### Added

- Kana focus gauge (desktop-style decay, hit reward, MISS −15, TIME OUT)
- Kana speed judgment (PERFECT / GOOD / OK) with matching audio and prompt animations
- Restart on the bottom-right tall flick-pad key (later a single cell in 1.4.2; Streak HUD was not shipped)

### Changed

- Stronger per-glyph risk highlight on the kana flick pad (higher alpha cap and CSS tint)

### Fixed

- Mobile Web Audio unlock: resume AudioContext on Sound toggle / pointer / keydown so the first hit is not silent on iOS

### Removed

- Stale root `LICENSE` (Microsoft MIT boilerplate unrelated to ShotKey)

## [1.3.2] - 2026-07-22

### Added

- Google Search Console HTML ownership verification file (`public/google19a206f5b83a8f38.html`)
- Decorative skeleton keycaps on the kana flick pad for iOS side-function / dakuten slots (no glyphs, no input)

### Changed

- Kana flick pad uses a 5-column grid (skeletons + center flick keys) and a taller bottom inset for home-indicator clearance

## [1.3.1] - 2026-07-21

### Added

- Kana per-character miss stats (hiragana/katakana storage keys), Most missed ranking, and per-glyph risk tint on the flick pad
- Kana MISS lock hazard stripes (top/bottom only; does not cover current/upcoming glyphs)
- README English rewrite with US / JIS / mobile kana screenshots
- SEO copy for Japanese mobile kana flick / phone keyboard practice (EN · JA · KO)

### Changed

- Kana challenge preview: current glyph on the prompt vertical centerline; next 3 glyphs share the same font size
- Removed kana Score/Streak HUD in favor of Most missed

## [1.2.0] - 2026-07-18

### Added

- Multilingual SEO: meta/OG/Twitter/JSON-LD, `robots.txt`, `sitemap.xml`, `og-image.png`
- Kana mobile layout: viewport fill (no scroll), compact Score/Streak, hide Restart
- Kana flick pad punctuation key (`、` / `?` / `。` / `!`)
- `や` flick directions: `ゆ` up, `よ` down, `「` left, `」` right
- `わ` flick right: `ー`

### Changed

- Kana pad pinned to bottom third; BuildMeta + script/sound controls at top
- Flick keycap grid so hint glyphs no longer overflow the key

## [1.1.0] - 2026-07-17

### Added

- Mobile kana minigame (`src/mobile-kana/`): hiragana/katakana gojuon flick pad; entry via coarse pointer, narrow viewport, or `?mode=kana`
- US QWERTY / Japanese (JIS) keyboard layouts with first-run selection modal
- Footer Layout button to change keyboard layout anytime
- JIS Enter keycap rendered as an L-shape (`jis-enter` + `jis-enter-slot`, fixed key unit)
- `docs/reference/keyboard-layout-extensibility.md` — 향후 레이아웃 추가 가이드
- `docs/reference/kana-minigame-rules.md` — 모바일 카나 규칙
- `docs/` 폴더 문서 구조 (development, operations, planning, reference)
- 게임 규칙·코딩 규칙·배포 절차 docs 이전, `.cursor` rules link-only화

### Changed

- Visible UI strings switched to English
- Project name ShotKey (npm `shot-key`, GitHub Pages `/shotKey/`)
- localStorage prefix `shot-key:`

### Removed

- ShotKey와 무관한 `NOTICE.md` (PowerToys 서드파티 내용)
- `doc/issues/` (planning/backlog로 흡수)

## [1.0.0] - 2026-07-04

### Added

- QWERTY 영문 타이핑 훈련 (전체 / 왼손 / 오른손, 무한모드)
- 판정(PERFECT · GOOD · OK · MISS · TIME OUT)과 집중 게이지
- 자주 틀린 문자 재출제, 약점 키 키보드 하이라이트
- 효과음·시각효과·폰트·키보드 패널 설정 (`localStorage` 저장)
- 대소문자 가독성 구분 (대문자 굵게, 소문자 보통)
- 빌드 버전·Last update·변경 이력 링크 (좌하단)
- 라이트 / 다크 테마

### Changed

- React에서 SolidJS로 마이그레이션
- `App.tsx` 단일 파일을 모듈 구조로 분리
