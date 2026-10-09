---
status: active
audience: operations
verified: 2026-07-25
---

# 배포 사실 (reference)

절차(How-to)는 [../operations/routine/deploy-github-pages.md](../operations/routine/deploy-github-pages.md)를 참고합니다.

## URL

- 프로덕션: `https://noelfania.github.io/shotKey/`
- 저장소: `https://github.com/noelfania/shotKey`

## Vite

- `base`: `/shotKey/` ([`vite.config.ts`](../../vite.config.ts))
- 저장소명(`shotKey`)과 일치해야 GitHub Pages project site에서 asset 경로가 맞습니다.
- 앱 버전·빌드일은 `package.json` 버전과 빌드 시각이 Vite `define`으로 주입된다 (`__APP_VERSION__`, `__APP_BUILD_DATE__`).

## GitHub Actions

- 워크플로: [`.github/workflows/pages.yml`](../../.github/workflows/pages.yml)
- 트리거: `main` push, `workflow_dispatch`
- Node: **22** (`actions/setup-node`)
- build: `npm ci` → lint → build → `dist` artifact (`upload-pages-artifact`)
- deploy: `actions/deploy-pages`
- concurrency 그룹 `pages`, `cancel-in-progress: true`

## Pages Source

- **GitHub Actions** (Deploy from a branch 아님)
- 최초 설정: [../operations/migration/pages-first-time-setup.md](../operations/migration/pages-first-time-setup.md)

## 스택

- SolidJS + Vite 정적 빌드
- DB·백엔드 없음
