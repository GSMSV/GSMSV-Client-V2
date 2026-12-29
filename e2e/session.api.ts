import { expect, test, type Page, type Route } from '@playwright/test';

const user = { id: 'user-api', name: '테스트 학생', role: 'user' };
const amount = { used: 1, limit: 10 };
const quota = {
  vm: { vcpu: amount, ram_gb: amount, ssd_gb: amount, max_creatable: { vcpu: 2, ram_gb: 4, ssd_gb: 40 } },
  app: { count: amount, memory_mb: amount, always_on: amount },
  db: { count: amount, shared_storage_gb: amount },
  fn: { count: amount, daily_executions: amount },
};
const teamUsage = {
  team_id: 'team-test',
  vm: { vcpu: amount, ram_gb: amount, ssd_gb: amount },
  db: { count: amount, dedicated: amount, storage_gb: { used: 2.5, limit: 2 }, write_locked: true },
  app: { count: { used: 2, limit: 2 }, memory_mb: { used: 128, limit: 512 }, always_on: amount },
  updated_at: '2026-01-01T12:00:00Z',
};
const empty = { items: [], next_cursor: null };
const vm = {
  grn: 'grn:gsmsv:vm:user-api:demo', id: 'vm-test', name: 'API VM', status: 'active', power_state: 'unknown',
  spec: { vcpu: 1, ram_gb: 2, ssd_gb: 30 }, expires_at: '2030-06-01T00:00:00Z', usage: null,
};

async function intercept(page: Page, handle: (route: Route, url: URL) => Promise<void> | undefined) {
  const unexpected: string[] = [];
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.hostname !== '127.0.0.1') return route.abort();
    if (!url.pathname.startsWith('/api/') && url.pathname !== '/actuator/health') return route.continue();
    const response = handle(route, url);
    if (response) return response;
    switch (url.pathname) {
      case '/api/v2/users/me': return route.fulfill({ json: user });
      case '/api/v2/users/me/quota': return route.fulfill({ json: quota });
      case '/api/v2/teams/team-test/usage': return route.fulfill({ json: teamUsage });
      case '/api/v2/notifications': return route.fulfill({ json: { items: [], unread_count: 0 } });
      case '/api/v2/vms':
      case '/api/v2/databases':
      case '/api/v2/teams':
      case '/api/v2/apps': return route.fulfill({ json: empty });
      default:
        unexpected.push(url.pathname);
        return route.fulfill({ status: 404, json: {} });
    }
  });
  return unexpected;
}

test('stale demo role cannot grant access and OAuth returns to the protected page', async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem('gsmsv.session.user', JSON.stringify({ id: 'fake', name: 'Demo', role: 'admin' }));
    localStorage.setItem('gsmsv.demo.mode.v2', 'fixture');
  });
  let signedIn = false;
  let refreshes = 0;
  const unexpected = await intercept(page, (route, url) => {
    switch (url.pathname) {
      case '/api/v2/users/me':
        return signedIn ? route.fulfill({ json: user }) : route.fulfill({ status: 401, json: {} });
      case '/api/v2/auth/refresh':
        refreshes++;
        return route.fulfill({ status: 401, json: {} });
      case '/api/v2/auth/datagsm/authorize':
        expect(url.searchParams.get('redirect')).toBe('/apps?demo=fixture');
        return route.fulfill({ status: 302, headers: { location: '/login/callback?code=fixture-code' } });
      case '/api/v2/auth/token-exchange':
        expect(route.request().method()).toBe('POST');
        expect(route.request().postDataJSON()).toEqual({ code: 'fixture-code' });
        signedIn = true;
        return route.fulfill({ json: { user, redirect: '/apps?demo=fixture' } });
    }
  });
  await page.goto('/apps?demo=fixture');
  await expect(page).toHaveURL(/\/login\?returnTo=/);
  await page.getByRole('button', { name: 'DataGSM으로 계속하기' }).click();
  await expect(page).toHaveURL(/\/apps\?demo=fixture$/);
  await expect(page.getByText('테스트 학생').first()).toBeVisible();
  await page.goto('/admin/infra?demo=1');
  await expect(page).toHaveURL(/\/$/);
  expect(refreshes).toBe(1);
  expect(unexpected).toEqual([]);
});

test('refreshes the cookie, traverses VM cursors and preserves unknown power state', async ({ page }) => {
  let refreshed = false;
  const unexpected = await intercept(page, (route, url) => {
    if (url.pathname === '/api/v2/users/me' && !refreshed) return route.fulfill({ status: 401, json: {} });
    if (url.pathname === '/api/v2/auth/refresh') {
      expect(route.request().method()).toBe('POST');
      refreshed = true;
      return route.fulfill({ status: 204 });
    }
    if (url.pathname === '/api/v2/vms') {
      expect(url.searchParams.get('owner')).toBe('me');
      if (!url.searchParams.has('cursor')) return route.fulfill({ json: { items: [], next_cursor: '+/=' } });
      expect(url.searchParams.get('cursor')).toBe('+/=');
      return route.fulfill({ json: { items: [vm], next_cursor: null } });
    }
  });
  await page.goto('/?demo=fixture&demoError=home');
  await expect(page.getByText('API VM', { exact: true })).toBeVisible();
  await expect(page.getByText('전원 상태 미확인')).toBeVisible();
  expect(refreshed).toBe(true);
  expect(unexpected).toEqual([]);
});

test('a transient refresh failure allows retry without logging out', async ({ page }) => {
  let retry = false;
  const unexpected = await intercept(page, (route, url) => {
    if (!retry && url.pathname === '/api/v2/users/me') return route.fulfill({ status: 401, json: {} });
    if (url.pathname === '/api/v2/auth/refresh') return route.fulfill({ status: 503, json: {} });
  });
  await page.goto('/');
  await expect(page.getByRole('alert')).toContainText('로그인 정보를 확인하지 못했습니다');
  retry = true;
  await page.getByRole('button', { name: '다시 시도' }).click();
  await expect(page.getByText('개인 VM이 없습니다.')).toBeVisible();
  expect(unexpected).toEqual([]);
});

test('expired sessions during a resource request return to login', async ({ page }) => {
  const unexpected = await intercept(page, (route, url) => {
    if (['/api/v2/apps', '/api/v2/auth/refresh'].includes(url.pathname)) {
      return route.fulfill({ status: 401, json: {} });
    }
  });
  await page.goto('/');
  await expect(page).toHaveURL(/\/login\?returnTo=%2F$/);
  expect(unexpected).toEqual([]);
});

test('public status uses health without requesting a session', async ({ page }) => {
  let checkedSession = false;
  const unexpected = await intercept(page, (route, url) => {
    if (url.pathname === '/api/v2/users/me') checkedSession = true;
    if (url.pathname === '/actuator/health') return route.fulfill({ status: 503, json: { status: 'DOWN' } });
  });
  await page.goto('/status?demo=fixture');
  await expect(page.getByText('응답하지 않음').first()).toBeVisible();
  expect(checkedSession).toBe(false);
  expect(unexpected).toEqual([]);
});

test('database creation submits once and follows the returned operation', async ({ page }) => {
  let submissions = 0;
  let checks = 0;
  const unexpected = await intercept(page, (route, url) => {
    if (url.pathname === '/api/v2/databases' && route.request().method() === 'POST') {
      submissions++;
      expect(route.request().headers()['idempotency-key']).toBeTruthy();
      expect(route.request().postDataJSON()).toMatchObject({ name: 'test-db' });
      return route.fulfill({ status: 202, json: { operation: { id: 'op-test', status: 'queued' }, resource: { grn: 'db-test' } } });
    }
    if (url.pathname === '/api/v2/operations/op-test') {
      checks++;
      return route.fulfill({ json: { id: 'op-test', status: checks === 1 ? 'running' : 'succeeded' } });
    }
  });
  await page.goto('/databases/new');
  await page.getByLabel('이름', { exact: true }).fill('test-db');
  await page.getByRole('button', { name: '발급', exact: true }).click();
  await expect(page.getByText('Database 생성 진행 중')).toBeVisible();
  await expect(page.getByText('Database 생성 완료')).toBeVisible({ timeout: 10_000 });
  expect(submissions).toBe(1);
  expect(checks).toBe(2);
  expect(unexpected).toEqual([]);
});

test('team database issuance waits for both team details and the database list', async ({ page }) => {
  let listRequests = 0;
  let personalQuotas = 0;
  const unexpected = await intercept(page, (route, url) => {
    if (url.pathname === '/api/v2/users/me/quota') personalQuotas++;
    if (url.pathname === '/api/v2/teams/team-test') {
      return route.fulfill({ json: { id: 'team-test', name: 'API 팀', status: 'approved', my_role: 'leader' } });
    }
    if (url.pathname === '/api/v2/databases') {
      expect(url.searchParams.get('owner')).toBe('team-test');
      if (++listRequests === 1) return route.fulfill({ status: 503, json: {} });
    }
  });
  await page.goto('/databases/new?owner=team-test');
  await page.getByLabel('이름', { exact: true }).fill('team-db');
  const submit = page.getByRole('button', { name: '발급', exact: true });
  await expect(page.getByText('API 팀 Database를 발급합니다')).toBeVisible();
  await expect(submit).toBeDisabled();
  await page.getByRole('button', { name: '다시 시도' }).click();
  await expect(submit).toBeEnabled();
  expect(listRequests).toBe(2);
  expect(personalQuotas).toBe(0);
  expect(unexpected).toEqual([]);
});

test('team app list survives failure of the team switcher and retries it separately', async ({ page }) => {
  let teams = 0;
  let apps = 0;
  const unexpected = await intercept(page, (route, url) => {
    if (url.pathname === '/api/v2/teams' && ++teams === 1) return route.fulfill({ status: 503, json: {} });
    if (url.pathname === '/api/v2/teams/team-test') {
      return route.fulfill({ json: { id: 'team-test', name: 'API 팀', status: 'approved', my_role: 'leader' } });
    }
    if (url.pathname === '/api/v2/teams/team-test/apps') {
      apps++;
      return route.fulfill({ json: empty });
    }
  });
  await page.goto('/teams/team-test/apps');
  await expect(page.getByText('아직 팀 Apps가 없습니다')).toBeVisible();
  await page.getByRole('button', { name: '다시 시도' }).click();
  await expect.poll(() => teams).toBe(2);
  await expect(page.getByText('팀 범위 목록을 불러오지 못했습니다.')).toBeHidden();
  expect(apps).toBe(1);
  expect(unexpected).toEqual([]);
});

test('403 on a resource is local and can be retried without reauthenticating', async ({ page }) => {
  let forbidden = true;
  const unexpected = await intercept(page, (route, url) => {
    if (forbidden && url.pathname === '/api/v2/vms') return route.fulfill({ status: 403, json: {} });
  });
  await page.goto('/');
  await expect(page.getByText('VM 목록을 불러오지 못했습니다.')).toBeVisible();
  forbidden = false;
  await page.getByRole('button', { name: 'VM 다시 불러오기' }).click();
  await expect(page.getByText('개인 VM이 없습니다.')).toBeVisible();
  expect(unexpected).toEqual([]);
});

test('team list retries independently of the other home resources', async ({ page }) => {
  let teamRequests = 0;
  let appRequests = 0;
  const unexpected = await intercept(page, (route, url) => {
    if (url.pathname === '/api/v2/apps') appRequests++;
    if (url.pathname === '/api/v2/teams' && ++teamRequests === 1) {
      return route.fulfill({ status: 503, json: {} });
    }
  });
  await page.goto('/');
  await expect(page.getByText('개인 VM이 없습니다.')).toBeVisible();
  const retry = page.getByRole('button', { name: '팀 다시 불러오기' });
  await retry.click();
  await expect.poll(() => teamRequests).toBe(2);
  await expect(page.getByText('팀 목록을 불러오지 못했습니다')).toBeHidden();
  expect(appRequests).toBe(1);
  expect(unexpected).toEqual([]);
});

test('team settings remain usable when invitations fail and respect changed permissions', async ({ page }) => {
  let canInvite = true;
  let requests = 0;
  const unexpected = await intercept(page, (route, url) => {
    if (url.pathname === '/api/v2/teams/team-test') {
      return route.fulfill({ json: {
        id: 'team-test', name: 'API 팀', status: 'approved', my_role: canInvite ? 'leader' : 'member',
        members: [], quota: null, permissions: { invite_member: canInvite },
      } });
    }
    if (url.pathname === '/api/v2/teams/team-test/invitations') {
      requests++;
      return requests === 1 ? route.fulfill({ status: 503, json: {} }) : route.fulfill({ json: empty });
    }
  });
  await page.goto('/teams/team-test/settings');
  const invite = page.getByRole('button', { name: '초대 보내기' });
  await expect(invite).toBeEnabled();
  await page.getByRole('button', { name: '다시 시도' }).click();
  await expect(page.getByText('보낸 초대가 없습니다.')).toBeVisible();
  canInvite = false;
  await page.reload();
  await expect(invite).toBeDisabled();
  await expect(page.getByText('초대 목록은 팀장 권한으로만 확인할 수 있습니다.')).toBeVisible();
  expect(requests).toBe(2);
  expect(unexpected).toEqual([]);
});

for (const status of [200, 404, 403]) {
  test(`team home uses service usage and only falls back to lists for unsupported routes (${status})`, async ({ page }) => {
    const requests: string[] = [];
    const unexpected = await intercept(page, (route, url) => {
      if (url.pathname === '/api/v2/teams/team-test') {
        return route.fulfill({ json: {
          id: 'team-test', name: 'API 팀', status: 'approved', my_role: 'member',
          members: [], permissions: { invite_member: false }, quota: null,
        } });
      }
      if (url.pathname === '/api/v2/teams/team-test/usage') {
        requests.push('usage');
        return route.fulfill({ status, json: status === 200 ? teamUsage : {} });
      }
      if (url.pathname === '/api/v2/teams/team-test/apps') {
        requests.push('apps');
        return route.fulfill({ json: empty });
      }
      if (url.pathname === '/api/v2/databases') {
        expect(url.searchParams.get('owner')).toBe('team-test');
        requests.push('db');
        return route.fulfill({ json: empty });
      }
    });

    await page.goto('/teams/team-test');
    if (status === 200) {
      await expect(page.getByText('메모리 128 / 512 MB · 상시 실행 1개')).toBeVisible();
      await expect(page.getByText('용량 2.5 / 2 GB · 전용형 1개 · 쓰기 제한')).toBeVisible();
    } else if (status === 404) {
      await expect(page.getByText('등록된 Apps · 전체 한도 정보 없음')).toBeVisible();
      await expect(page.getByText('용량 0 / — GB · 전용형 0개')).toBeVisible();
    } else {
      await expect(page.getByText('팀 사용량을 불러오지 못했습니다.')).toBeVisible();
    }
    expect(requests.sort()).toEqual(status === 404 ? ['apps', 'db', 'usage'] : ['usage']);
    expect(unexpected).toEqual([]);
  });
}

test('team settings keep VM quota on usage failure and retry only the usage request', async ({ page }) => {
  let details = 0;
  let usage = 0;
  const unexpected = await intercept(page, (route, url) => {
    if (url.pathname === '/api/v2/teams/team-test') {
      details++;
      return route.fulfill({ json: {
        id: 'team-test', name: 'API 팀', status: 'approved', my_role: 'member',
        members: [], permissions: { invite_member: false },
        quota: { vm: { vcpu: { used: 1, limit: 4 }, ram_gib: amount, ssd_gib: amount } },
      } });
    }
    if (url.pathname === '/api/v2/teams/team-test/usage') {
      expect(route.request().method()).toBe('GET');
      usage++;
      if (usage === 1) return route.fulfill({ status: 503, json: {} });
      return route.fulfill({ json: teamUsage });
    }
  });

  await page.goto('/teams/team-test/settings');
  const panel = page.getByRole('region', { name: /팀 할당량/ });
  await expect(panel.getByText('1 / 4', { exact: true })).toBeVisible();
  await panel.getByRole('button', { name: '사용량 다시 불러오기' }).click();
  await expect(panel.getByText('2.5 / 2 GB')).toBeVisible();
  await expect(panel.getByText('128 / 512 MB')).toBeVisible();
  await expect(panel.getByText(/공유형 DB 쓰기가 제한/)).toBeVisible();
  await expect(panel.getByRole('meter', { name: 'vCPU 할당량' })).toHaveAttribute('aria-valuetext', '1 / 10');
  expect([details, usage]).toEqual([1, 2]);
  expect(unexpected).toEqual([]);
});

test('team apps use the server limit and fall back to list count without assuming a limit', async ({ page }) => {
  let unavailable = true;
  let lists = 0;
  const unexpected = await intercept(page, (route, url) => {
    if (url.pathname === '/api/v2/teams/team-test') {
      return route.fulfill({ json: { id: 'team-test', name: 'API 팀', status: 'approved', my_role: 'leader' } });
    }
    if (url.pathname === '/api/v2/teams/team-test/apps') {
      lists++;
      return route.fulfill({ json: empty });
    }
    if (url.pathname === '/api/v2/teams/team-test/usage' && unavailable) {
      return route.fulfill({ status: 404, json: {} });
    }
  });

  await page.goto('/teams/team-test/apps');
  const create = page.getByRole('button', { name: '새 앱' });
  await expect(page.getByText('아직 팀 Apps가 없습니다')).toBeVisible();
  await expect(page.getByText('0개', { exact: true })).toBeVisible();
  await expect(create).toBeEnabled();
  unavailable = false;
  await page.getByRole('button', { name: '사용량 다시 불러오기' }).click();
  await expect(page.getByText('2 / 2', { exact: true })).toBeVisible();
  await expect(create).toBeDisabled();
  expect(lists).toBe(1);
  expect(unexpected).toEqual([]);
});

test('a malformed current user is never treated as a signed-in session', async ({ page }) => {
  const unexpected = await intercept(page, (route, url) => {
    if (url.pathname === '/api/v2/users/me') return route.fulfill({ json: { id: 'user', role: 'admin' } });
  });
  await page.goto('/admin/infra');
  await expect(page.getByRole('alert')).toContainText('로그인 정보를 확인하지 못했습니다');
  expect(unexpected).toEqual([]);
});

test('a confirmed admin can inspect nodes with unavailable live usage', async ({ page }) => {
  const allocation = { allocated: 0, allocatable: null };
  const unexpected = await intercept(page, (route, url) => {
    switch (url.pathname) {
      case '/api/v2/users/me': return route.fulfill({ json: { ...user, role: 'admin' } });
      case '/api/v2/admin/infra/nodes': return route.fulfill({ json: { items: [{
        node: 'node-test', online: true, usage: null, clone_queue_length: 0,
        allocation: { vcpu: allocation, ram_gb: allocation, ssd_gb: allocation },
      }] } });
      case '/api/v2/admin/infra/nodes/node-test/vms':
      case '/api/v2/admin/resources': return route.fulfill({ json: empty });
    }
  });
  await page.goto('/admin/infra');
  await expect(page.getByText('node-test', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('가동 시간 확인 불가').first()).toBeVisible();
  expect(unexpected).toEqual([]);
});

test('logout ends the cookie session and leaves demo storage untouched', async ({ page }) => {
  let logouts = 0;
  await page.addInitScript(() => { sessionStorage.setItem('gsmsv.session.user', 'demo-value'); });
  const unexpected = await intercept(page, (route, url) => {
    if (url.pathname === '/api/v2/users/me/notification-settings') {
      return route.fulfill({ json: { channels: { email: 'user@example.org', discord: { connected: false } }, items: [] } });
    }
    if (url.pathname === '/api/v2/auth/logout') {
      expect(route.request().method()).toBe('POST');
      logouts++;
      return route.fulfill({ status: 204 });
    }
  });
  await page.goto('/settings');
  await page.getByRole('button', { name: '로그아웃', exact: true }).click();
  await expect(page).toHaveURL(/\/login$/);
  expect(logouts).toBe(1);
  expect(await page.evaluate(() => sessionStorage.getItem('gsmsv.session.user'))).toBe('demo-value');
  expect(unexpected).toEqual([]);
});
