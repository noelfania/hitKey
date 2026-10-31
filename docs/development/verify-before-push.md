---
status: active
audience: developer
verified: 2026-10-31
---

# push 전 검증

`main`에 merge·push하기 전에 아래를 실행합니다.

## 자동 검증

```bash
npm run lint
npm test
npm run build
```

## 수동 플레이 (게임 로직 변경 시)

- 훈련 모드 전환 (전체 / 왼손 / 오른손) 및 재시작 (Restart / Ctrl+Enter)
- Endless 토글 on/off (게이지 0에서도 계속 / TIME OUT)
- PC MISS 1초 입력 잠금, 게이지 −15, 잠금 해제 직후 빠른 재입력은 PERFECT
- Ctrl/Cmd 조합·Space·레이아웃 모달 중 입력이 MISS가 되지 않음
- 탭을 숨긴 동안 게이지가 줄지 않음
- 속도 판정 PERFECT / GOOD / OK
- 게이지 decay, TIME OUT
- localStorage 설정 복원 (새로고침 후)
- Guide / Flash / Sound / Visual 토글
- 라이트 / 다크 테마 전환
- US/JIS 레이아웃 전환과 키캡·출제 문자 일치

## 모바일 카나 변경 시

- `?mode=kana` 모바일 뷰포트에서 스크롤 없음
- 상단 클러스터(BuildMeta·컨트롤·출제 `34dvh`) → spacer → 하단 도크(Most missed + 플릭 패드 `33.333dvh`)
- 출제 문자 바로 아래 게이지, Most missed는 도크 안·패드 위
- Restart는 우하단 단일 셀; TIME OUT 후 Restart 또는 스크립트 전환으로 재개
- Sound 설정이 새로고침 후 복원됨
- 속도 판정 PERFECT / GOOD / OK / MISS / TIME OUT
- 히라가나/카타카나 통계가 각각의 storage 키에 저장·복원되는지 확인
- `Most missed` 순서·비율과 플릭 패드 개별 글자 위험 색상 확인
- Sound ON 확인음 / 플릭 정답·MISS 효과음(iOS Web Audio unlock)
- MISS 600ms 잠금 중 프롬프트 상·하 띠만 표시되고 문자는 가리지 않는지 확인
- 현재 문자 중심 오차 ≤1px, 다음 3문자와 font-size 동일 확인

## 배포 관련 변경 시

`vite.config.ts`, `.github/workflows/pages.yml`을 수정했다면 [predeploy-checklist.md](../operations/routine/predeploy-checklist.md)도 함께 확인합니다.
