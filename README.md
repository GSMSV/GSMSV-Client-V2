# GSMSV-Client-V2

[ GSMSV-V2 | Client ] 광주소프트웨어마이스터고 재학생을 위한 교내 Infra Platform Web Console

GSMSV v2의 웹 콘솔이다. 학생은 VM·Serverless·Database·Apps를 만들고 관리하며, 관리자는 인프라·승인·문의·계정을 관리한다.

- 운영: https://gsmsv-client-v2.vercel.app
- 디자인: Figma `SV` 파일이 기준이다. 화면을 바꿀 때는 Figma와 똑같이 맞춘다.

개발과 배포의 기본값은 **데모 모드**다. 백엔드를 붙이려면 `.env.local`에서 `VITE_DATA_MODE=api`와 접속 대상을 설정한다. [백엔드 연결 가이드](docs/backend-integration.md)에서 API 모드의 지원 범위, 인증 조건, 명세 갱신 방법을 확인할 수 있다.

## GSMSV v2 저장소

| 저장소 | 내용 |
|---|---|
| [GSMSV-Server-V2](https://github.com/GSMSV/GSMSV-Server-V2) | API 서버 (Kotlin) |
| [GSMSV-Client-V2](https://github.com/GSMSV/GSMSV-Client-V2) | 웹 콘솔 (React) — 이 저장소 |
| [GSMSV-Infra-V2](https://github.com/GSMSV/GSMSV-Infra-V2) | Proxmox·k3s를 다루는 실행 엔진 (Go) |
| [GSMSV-Contracts-V2](https://github.com/GSMSV/GSMSV-Contracts-V2) | 저장소끼리 함께 쓰는 약속 (API 명세, 자원 이름 규칙) |

## 시작하기

Node.js 22가 필요하다.

```bash
git clone https://github.com/GSMSV/GSMSV-Client-V2.git
cd GSMSV-Client-V2
npm ci
npm run dev        # http://localhost:5173
```

| 명령 | 하는 일 |
| --- | --- |
| `npm run dev` | 개발 서버 |
| `npm run build` | 타입 검사 → 빌드 → 공개 페이지(`/docs`) 미리 렌더링 |
| `npm run preview` | 빌드 결과를 로컬에서 띄우기 |

환경 변수는 `.env.example`을 참고한다. 데모에는 설정이 필요 없다. API 모드에서 `VITE_API_ORIGIN`이 비어 있으면 Vite가 `/api/`와 `/actuator/health` 요청을 `API_PROXY_TARGET`으로 넘긴다.

## 목데이터 모드

처음 들어오면 빈 체험 공간에서 시작한다. 만든 자원은 브라우저(localStorage·IndexedDB)에 저장된다.

| URL | 하는 일 |
| --- | --- |
| `/login` → **DataGSM으로 계속하기** | 역할 선택(`/__demo/role-selection`)으로 이동 |
| `?demo=fixture` | Figma에 그려진 예시 데이터로 전환. e2e·시각 회귀가 이 상태로 돈다 |
| `?demo=1` | 빈 체험 공간으로 돌아가기 |
| `/__demo/role-selection?role=admin` / `?role=user` | 역할을 미리 고른 채로 열기 |
| `/__demo/role-selection?firstVisit=1` | 학생을 첫 방문 상태로 시작 |
| `?demoError=<범위>` | 그 화면의 첫 요청을 실패시켜 오류 화면 보기 (예: `home`, `vm`, `database`, 쉼표로 여러 개, `all`) |
| `/status?status=network-outage` | 상태 페이지 장애·점검 화면 (`maintenance`, `normal`) |

저장 형식 v3에서는 이전 v1·v2 체험 데이터를 옮기지 않는다. 처음 읽을 때 이전 저장 키를 정리하고, Serverless 실행 기록도 새 저장 세대로 시작한다.

데이터를 처음부터 다시 보려면 개발자 도구 → Application → **Clear site data**를 누른다.

## 폴더 구조

[Feature-Sliced Design](https://feature-sliced.design/kr/)을 따른다. 위 레이어는 아래 레이어만 가져다 쓸 수 있다.

```text
src/
  app/        라우터, 전역 스타일, 앱 시작
  pages/      도메인별 화면과 전용 로직 (ui, model, api)
  widgets/    여러 화면이 함께 쓰는 화면 구성 요소 (학생 셸, 공용 레이아웃 등)
  features/   사용자 동작 단위 (로그인, 팀 만들기, 앱 만들기 등)
  entities/   도메인 데이터와 목데이터 저장소 (vm, team, app, database, serverless …)
  shared/     공용 UI, 테마 토큰, API 클라이언트, 목데이터 공통 도구
e2e/          Playwright 전체 화면 스모크·시각 회귀
scripts/      빌드 후처리(미리 렌더링), FSD 검사
```

- 디자인 토큰·공용 UI는 `/__design-system`에서 볼 수 있다.
- 글자 스타일은 `shared/theme`의 `font()`를, 색·간격은 테마 토큰을 쓴다.

### 코드를 추가할 때

- 한 화면에서만 쓰는 로직은 해당 페이지 안에 둔다. 화면은 페이지의 `index.ts`에서 `lazy`로 내보내 라우트마다 필요한 코드만 불러온다.
- 다른 슬라이스의 기능은 `index.ts`에서 가져온다. 엔티티 간에 꼭 필요한 의존성만 `@x/<사용하는 엔티티>.ts`에 명시한다. 예를 들어 VM은 `entities/team/@x/vm.ts`를 통해 팀을 조회한다.
- 한 화면의 검증·필터·상태 관리는 해당 페이지의 `model`에, 서버 응답과 목데이터를 화면용 값으로 바꾸는 코드는 `api`에 둔다. 두 모드에서 공유할 수 있는 타입은 서버 응답을 기준으로 정한다.
- 단일 조회는 `shared/lib`의 `useLoadable`로 값, 로딩, 오류, 재시도를 관리한다. 조회 함수는 모듈에 두거나 `useCallback`으로 고정하고 전달받은 `signal`을 요청에 넘긴다.
- 함께 새로고침하되 각각 실패할 수 있는 조회는 `useRequest` 하나에서 `loadInto`를 병렬로 호출한다. 홈 화면의 앱, DB, 할당량 조회가 예시다. 직접 상태를 갱신하는 경우에는 갱신 직전에 `signal.aborted`를 확인한다.
- 팀 목록은 `entities/team`의 `useWorkspaceTeams`를 쓴다. 여러 조회를 합칠 때는 같은 모듈의 `listWorkspaceTeams`와 `getWorkspaceTeam`에 요청의 `signal`을 넘긴다.
- 목데이터 저장과 조회는 `shared/demo`, 세션 생성은 `entities/session`, 여러 자원을 함께 확인하는 로직은 `features/demo-workspace`에 둔다. 테스트에서 `visitDemo()`를 쓰면 독립된 브라우저 저장소가 생긴다. 테스트가 끝나면 `vi.unstubAllGlobals()`를 호출한다.
- 학생 메뉴의 기본 경로는 `widgets/student-shell/model/navigation.ts`에서 정한다. 팀 화면에서는 `StudentShell`에 `teamScopeId`를 전달하거나 `scopeOptions`에 선택된 팀을 표시한다. 특정 항목의 이동 경로가 다른 경우에만 `pathOverrides`를 쓴다.

## 개발 검사

| 명령 | 하는 일 |
| --- | --- |
| `npm run check` | 타입 검사, 린트(경고 포함), FSD 규칙, 단위 테스트를 한 번에 실행 |
| `npm run lint:fsd` | Steiger로 FSD 규칙 검사. 허용된 기존 위반은 0건이며 새 위반이 있으면 실패한다 |
| `npm run test:api` | API 모드로 별도 빌드하고 Playwright 모의 응답으로 인증, 재시도, 작업 추적과 자원 조회를 검사한다 |
| `npm run test:e2e` | 빌드한 앱을 Figma 목데이터로 띄워 전체 화면을 열어 본다. JS 오류·`console.error`·찾을 수 없음 화면이 있거나, `e2e/routes.baseline.json`의 라우트에 닿지 못하면 실패. 라우트를 새로 만들면 `UPDATE_ROUTES=1 npm run test:e2e`로 기준선을 갱신한다 |

`develop` 또는 `main`을 대상으로 연 PR에서는 GitHub Actions(`.github/workflows/ci.yml`)가 위 검사를 모두 돌린다. 시각 회귀 검사는 PR의 base 브랜치 빌드와 화면을 픽셀 단위로 비교하며, 디자인을 일부러 바꾸는 PR은 `visual-change` 라벨로 건너뛴다.

e2e를 처음 실행하기 전에 `npx playwright install chromium`으로 브라우저를 설치한다. 웹폰트를 받으려면 jsDelivr에 연결할 수 있어야 한다. 팀 전환, 폼 이탈, 함수 로그, 요청 재시도, 모달과 키보드 조작은 `npm run test:e2e -- e2e/student.e2e.ts`로 따로 확인할 수 있다.

e2e는 기본으로 매번 새로 빌드해 4173 포트에 띄운다. 여러 worktree에서 동시에 돌리면 `E2E_PORT=4180 npm run test:e2e`처럼 포트를 나누고, 같은 트리에서 반복할 때만 `E2E_REUSE_SERVER=1`로 떠 있는 서버를 재사용한다.

## 브랜치와 배포

- `develop`: 기본 브랜치. 작업 브랜치에서 PR을 열고 **Squash and merge**로 합친다.
- `main`: 운영 배포. `develop → main` PR을 **Create a merge commit**으로 합치면 Vercel이 배포한다.
- PR마다 Vercel 미리보기가 만들어진다.
- 의존성은 정확한 버전으로 고정하고, 업데이트는 Renovate가 매주 월요일에 PR로 올린다.

커밋·PR 제목, 브랜치 이름, PR 본문 규칙은 [CONTRIBUTING](.github/CONTRIBUTING.md)에 있다.

## 참여하기

- 협업 규칙: [CONTRIBUTING](.github/CONTRIBUTING.md)
- 보안 문제 신고: [SECURITY](.github/SECURITY.md)
