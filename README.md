# GSMSV-Client-V2
[ GSMSV-V2 | Client ] 광주소프트웨어마이스터고 재학생을 위한 교내 Infra Platform Web Console

## 개발 검사

| 명령 | 하는 일 |
| --- | --- |
| `npm run check` | 타입 검사, 린트(oxlint), FSD 규칙, 단위 테스트를 한 번에 실행 |
| `npm run lint:fsd` | steiger로 FSD 규칙 검사. 기존 위반은 `fsd-baseline.json`에 있고, 새 위반이 생기면 실패. 위반을 고쳤으면 `npm run lint:fsd -- --update`로 기준선을 줄인다 |
| `npm run test:e2e` | 빌드한 앱을 Figma 목데이터로 띄워 전체 화면을 열어 본다. JS 오류·`console.error`·찾을 수 없음 화면이 있거나, `e2e/routes.baseline.json`의 라우트에 닿지 못하면 실패. 라우트를 새로 만들면 `UPDATE_ROUTES=1 npm run test:e2e`로 기준선을 갱신한다 |

PR마다 GitHub Actions(`.github/workflows/ci.yml`)가 위 검사를 모두 돌린다. 시각 회귀 검사는 PR의 base 브랜치 빌드와 화면을 픽셀 단위로 비교하며, 디자인을 일부러 바꾸는 PR은 `visual-change` 라벨로 건너뛴다.

e2e는 기본으로 매번 새로 빌드해 4173 포트에 띄운다. 여러 worktree에서 동시에 돌리면 `E2E_PORT=4180 npm run test:e2e`처럼 포트를 나누고, 같은 트리에서 반복할 때만 `E2E_REUSE_SERVER=1`로 떠 있는 서버를 재사용한다.
