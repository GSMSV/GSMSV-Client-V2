# 백엔드 연결 가이드

## 테스트 서버로 시작하기

기본값은 `demo`다. 데이터 모드는 Vite가 빌드할 때 결정한다. API 모드에서는 주소의 `?demo=fixture`, 이전 데모 세션과 브라우저에 저장된 데모 관리자 역할을 무시한다. 데모 모드에서는 공통 HTTP 클라이언트가 실제 요청을 차단한다.

로컬 서버로 확인하려면 아래처럼 루트의 `.env.local`을 작성하고 `npm run dev`를 실행한다. 포트는 테스트 서버에 맞춘다. 설정을 바꾼 뒤에는 개발 서버를 다시 시작하거나 배포본을 다시 빌드한다.

```dotenv
VITE_DATA_MODE=api
VITE_API_ORIGIN=
API_PROXY_TARGET=http://localhost:8080
```

- 로컬 개발과 미리보기에서는 `VITE_API_ORIGIN`이 비어 있으면 Vite가 `/api/`와 `/actuator/health`를 프록시한다. 기본 대상은 로컬 8080 포트다.
- 브라우저가 API 서버로 직접 접속할 때는 `VITE_API_ORIGIN`에 프로토콜과 호스트, 필요한 경우 포트만 지정한다. `/api/v2` 경로를 붙이지 않는다. `VITE_*` 값은 번들에 공개되므로 인증 정보를 넣지 않는다.
- 정적 배포에는 Vite 프록시가 없다. 현재 `vercel.json`은 SPA 경로를 HTML로 돌려준다. API origin을 지정하거나 SPA 규칙보다 먼저 두 경로를 처리하는 프록시가 필요하다. 배포 설정과 서버 설정은 이 변경에 포함되지 않는다.

## 인증과 배포 전 확인

1. 프런트와 API의 HTTPS 주소, DataGSM 콜백과 서버가 로그인 완료 후 보내는 프런트 주소(`/login/callback`)를 같은 테스트 환경으로 맞춘다. 서버가 쿠키 인증을 허용하는 같은 사이트에서 테스트한다. 다른 origin으로 직접 접속할 때는 서버의 credential CORS와 쓰기 요청의 Origin 허용 목록도 확인한다.
2. 로그인은 `startDatagsmLogin`으로 이동한 뒤 일회용 코드를 `exchangeLoginCode`로 교환한다. 서버에서 받은 이동 경로는 내부 경로만 쓴다. 토큰은 HttpOnly 쿠키로 주고받는다. 화면에 필요한 사용자 정보는 메모리에만 보관한다.
3. 보호된 경로를 직접 열면 `GET /api/v2/users/me`로 세션을 확인한다. 이 API는 [Server의 UserController](https://github.com/GSMSV/GSMSV-Server-V2/blob/36dc7bf40e21d635d55755ac843163c7d39eef50/src/main/kotlin/com/gsmsv/api/user/controller/UserController.kt)와 [MeResponse](https://github.com/GSMSV/GSMSV-Server-V2/blob/36dc7bf40e21d635d55755ac843163c7d39eef50/src/main/kotlin/com/gsmsv/api/user/dto/MeResponse.kt)를 기준으로 `id`, `name`, `role`을 검사한다. 현재 `user.yaml`에는 이 경로가 없다. 명세에 추가되면 `entities/session/api/getCurrentUser.ts`도 생성 클라이언트로 전환한다.
4. 인증이 필요한 요청의 401은 갱신을 한 번 시도한다. 동시 요청은 갱신을 공유한다. 갱신 거부나 재시도 후 401에는 로그인으로 돌아가고, 네트워크 오류와 5xx에는 재시도를 제공한다. 403은 해당 자원의 권한 오류로 처리한다. 최종 권한 판단은 서버가 한다.
5. 테스트 계정으로 새 탭, 새로고침, 로그아웃, 학생과 관리자 전환을 확인한다. 실제 백엔드에서는 먼저 조회와 빈 목록을 확인하고, 별도 테스트 자원으로 생성·수정·삭제, 권한 거부, 비동기 작업과 실패 복구를 확인한다. API 모드의 쓰기 요청은 대상 서버에 실제 반영된다.

## 연결 범위

[Contracts 기준 버전](https://github.com/GSMSV/GSMSV-Contracts-V2/tree/5c57d8bd6f4e1b025206a0d36540b61c8aee2fdc/openapi)의 106개 작업에 대해 경로와 타입을 생성한다. 이 중 57개는 클라이언트 코드에서 호출하거나 이동 주소로 사용한다. 여기에는 로그인·갱신과 상태 확인도 포함된다. 생성한 타입만으로 실제 서버의 배포 여부나 모든 응답 필드를 검증할 수는 없다.

| 영역 | API 모드에 연결한 범위 | 후속 작업 |
| --- | --- | --- |
| 인증·계정 | DataGSM, 세션 복구, 로그아웃, 알림 목록·읽음·삭제·설정 | 프로필 이미지, GitHub·Discord 계정 연결 |
| 개인·팀 VM | 목록과 검색, 상태·사양·만료일, GRN을 사용한 포트·도메인·방화벽 규칙 | 생성·전원·사양 변경·지표·자격 증명 화면, 스냅샷과 방화벽 토글의 계약 확인 |
| Apps | 개인·팀 목록, 이름으로 앱 생성, 상세·이름 변경·연장·삭제, 서브도메인 확인 | GitHub 설치 관리 API 확인, 서비스·환경·배포·변수·로그 화면 연결 |
| Database | 목록·상세·생성·이름 변경·삭제·연장·접속 정보·비밀번호 교체, 백업 목록·다운로드·복원 | 관리자 삭제 복구, 쿼리 콘솔과 전용 DB 신청의 계약 확인 |
| 팀·관리자 | 팀 생성·목록·상세, 초대 관리와 수락, 개인 할당량과 팀 서비스 사용량, 관리자 노드·자원과 노드별 VM | 팀 역할·탈퇴·해산·승인, 감사 로그 |
| 작업·상태 | 공개 상태 확인, DB 생성·복원·삭제 후 작업 ID로 상태 조회 | 다른 비동기 작업 화면, SSE 연결 및 재접속 |
| Serverless·문의·CLI | 데모 전용 동작은 API 모드에서 비활성화 | 별도 API 명세 확정 후 연결 |

### 팀 사용량 동작

승인된 팀의 홈, 설정, Apps 목록에서 `GET /api/v2/teams/{team_id}/usage`를 호출한다. 팀 홈은 한 응답으로 VM·DB·앱 사용량을 표시한다. 팀 설정에서는 사용량만 다시 조회할 수 있다. Apps 목록은 서버의 개수 한도를 사용하며, 최종 생성 가능 여부는 서버가 결정한다.

- 사용량 경로가 없는 서버(404)에서는 팀 홈이 기존 DB·앱 목록을 집계한다. 확인할 수 없는 한도는 표시하지 않는다.
- 권한 거부나 일시적 오류에는 팀 홈에서 목록을 추가로 요청하지 않는다. 사용량을 가져오지 못해도 팀 상세의 VM 할당량과 다른 화면 기능은 유지된다.
- 데모에서는 사용량 API를 호출하지 않는다. 팀 Apps 한도 4개는 데모에서만 사용한다.

## 호출 추가하기

`src/shared/api`의 `callApi`는 작업 이름에 맞춰 경로 변수, 쿼리, 헤더, 본문과 성공 응답 타입을 선택한다. JSON과 204, 백업 파일, 텍스트 로그, multipart 요청을 지원한다. 경로 변수는 원본 값을 넘긴다. GRN을 분해하거나 미리 인코딩하지 않는다. OAuth와 SSE 주소에는 `getOperationUrl`을 사용한다.

```ts
import { callApi, collectPages } from '../../../shared/api';

export function listTeamApps(teamId: string, signal: AbortSignal) {
  return collectPages(query =>
    callApi('listTeamApps', { path: { team_id: teamId }, query, signal })
  );
}
```

- 도메인 API에서 화면 모델과의 차이를 변환한다. 응답은 신뢰 경계에서 필요한 필드를 검사한다. 브라우저 표시 정보는 권한 근거로 쓰지 않는다.
- 쓰기 재시도에서는 같은 사용자 요청에 같은 `Idempotency-Key`를 사용한다. 202 응답을 완료로 표시하지 않는다. DB 화면은 작업 ID로 최대 40회 조회하고, 일시 정지 후에는 상태만 다시 조회한다.
- 목록 커서는 불투명한 문자열로 취급한다. `collectPages`는 페이지 형식과 커서 반복을 확인한다. 요청이 취소되면 다음 화면에 이전 결과를 반영하지 않는다.

## 명세 갱신과 검증

일반 앱 빌드와 CI는 체크인한 생성 파일을 사용한다. 생성 도구가 사용하는 TypeScript 5를 앱의 TypeScript 7과 분리하기 위해 도구 의존성은 `scripts/contracts`에 둔다.

```sh
npm ci --prefix scripts/contracts --ignore-scripts
npm run contracts:check
```

버전을 올릴 때는 `scripts/contracts/generate.mjs`에서 `revision`과 OpenAPI 파일 목록을 확인한 뒤 `npm run contracts:generate`를 실행한다. `src/shared/api/contracts.generated.d.ts`와 `endpoints.generated.ts`의 변경 내역을 함께 검토한다. 로컬 명세로 시험할 때만 `CONTRACTS_OPENAPI_DIR`을 해당 저장소의 `openapi` 디렉터리로 지정한다. 최종 검증에서는 이 값을 해제하고 고정한 커밋과 비교한다.

```sh
npm run contracts:check
npm run check
npx playwright install chromium
npm run test:api
npm run test:e2e
```

`test:api`는 전용 빌드를 사용하고 브라우저에서 API를 가로챈다. 누락된 모의 요청도 로컬에서만 실패하도록 구성했다. `test:e2e`는 데모 모드를 지정한다. 실제 OAuth, 배포 환경의 쿠키와 CORS, 실서버 쓰기는 별도 통합 테스트 대상이다.
