import type { BrowserContext } from '@playwright/test';

/** e2e에서 여는 화면 목록. 화면 이동 대부분이 navigate()라서 Figma 목데이터 ID로 상세 화면을 직접 연다. */
export type Persona = 'student' | 'admin';

const welcomeDb = encodeURIComponent('grn:gsmsv:database:demo-student:welcome-db');
const vmTabs = ['', '/monitoring', '/snapshots', '/settings'];
const functionTabs = ['', '/versions', '/triggers', '/environment', '/test', '/logs'];
const serviceTabs = ['deployments', 'logs', 'metrics', 'shell', 'variables', 'settings', 'domains'];

export const screens: Record<Persona, string[]> = {
  student: [
    '/', '/apps', '/apps/new', '/apps/new/service', '/databases', '/databases/new', '/serverless', '/serverless/new',
    '/teams', '/teams/new', '/vms/new', '/vms/new/details', '/vms/new/review', '/settings', '/settings/notifications',
    '/docs', '/help', '/status', '/support/inquiries', '/cli', '/cli/approve?code=WDJB-MJHT', '/login',
    '/__demo/role-selection', '/teams/invitations/accept',
    ...vmTabs.map(tab => `/vms/portfolio-api${tab}`),
    '/vms/vm-portfolio-api/network',
    '/teams/demo-team', '/teams/demo-team/settings', '/teams/demo-team/apps', '/teams/demo-team/apps/new',
    '/teams/demo-team/apps/new/service', '/teams/demo-team/vms', '/teams/demo-team/vms/new',
    ...vmTabs.map(tab => `/teams/demo-team/vms/connect-api${tab}`),
    '/teams/demo-team/vms/team-vm-connect-api/network', '/teams/demo-team/databases/dedicated/new',
    ...functionTabs.map(tab => `/serverless/welcome-api${tab}`),
    `/databases/${welcomeDb}`, `/databases/${welcomeDb}/backups`, `/databases/${welcomeDb}/settings`,
    '/databases/welcome-db/query', '/databases/dedicated/new',
    '/apps/demo-portfolio-web/demo', '/apps/demo-portfolio-web/demo-settings', '/apps/demo-portfolio-web/services/new',
    ...serviceTabs.map(tab => `/apps/demo-portfolio-web/services/demo-web/${tab}`),
    '/public/demo-expired-app/stopped',
  ],
  admin: [
    '/admin/infra', '/admin/vms', '/admin/vms/demo-vm-1', '/admin/accounts', '/admin/team-approvals',
    '/admin/database-approvals', '/admin/inquiries',
  ],
};

const sessions: Record<Persona, { id: string; name: string; role: 'user' | 'admin' }> = {
  student: { id: 'demo-student', name: '김지민', role: 'user' },
  admin: { id: 'demo-admin', name: '관리자', role: 'admin' },
};

/**
 * Figma 목데이터 모드와 데모 세션을 켠다.
 * `freezeTime`이면 브라우저 시계를 고정해(`Date.now`와 `new Date()` 모두) 남은 시간 같은 값이
 * 실행마다 달라지지 않게 한다(스크린샷 비교용). 타이머는 그대로 흘러 목데이터 로딩 지연은 끝난다.
 */
export async function preparePersona(context: BrowserContext, persona: Persona, { freezeTime = false } = {}) {
  if (freezeTime) await context.clock.setFixedTime(new Date('2026-11-28T12:00:00+09:00'));
  await context.addInitScript(([session]) => {
    window.localStorage.setItem('gsmsv.demo.mode.v2', 'fixture');
    window.sessionStorage.setItem('gsmsv.session.user', JSON.stringify(session));
  }, [sessions[persona]] as const);
}
