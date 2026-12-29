import { expect, test } from '@playwright/test';
import { preparePersona } from './screens';

test.beforeEach(async ({ context }) => {
  await preparePersona(context, 'student');
});

test('사이드바에서 팀을 유지한 채 Apps와 Database 사이를 이동한다', async ({ page }) => {
  await page.goto('/teams/demo-team/apps');
  const sidebar = page.locator('#student-navigation');
  await sidebar.getByRole('button', { name: 'Database', exact: true }).click();
  await expect(page).toHaveURL('/databases?owner=demo-team');
  await sidebar.getByRole('button', { name: 'Apps', exact: true }).click();
  await expect(page).toHaveURL('/teams/demo-team/apps');
});

test('작성 중인 폼을 유지하거나 버린 뒤 요청한 경로로 이동한다', async ({ page }) => {
  await page.goto('/databases/new');
  const name = page.getByLabel('이름', { exact: true });
  await name.fill('draft-db');
  const apps = page.locator('#student-navigation').getByRole('button', { name: 'Apps', exact: true });
  await apps.click();
  await page.getByRole('button', { name: '머물기' }).click();
  await expect(name).toHaveValue('draft-db');
  await apps.click();
  await page.getByRole('button', { name: '저장하지 않고 떠나기' }).click();
  await expect(page).toHaveURL('/apps');
});

test('함수 로그 표에서 키보드와 마우스로 실행 상세를 전환한다', async ({ page }) => {
  await page.goto('/serverless/welcome-api/logs');
  const table = page.getByRole('table', { name: '최근 함수 실행' });
  await expect(table.getByRole('columnheader')).toHaveCount(5);
  const toggle = table.getByRole('button', { name: /펼치기/ }).first();
  await toggle.press('Enter');
  const expanded = table.getByRole('button', { name: /접기/ });
  await expect(expanded).toHaveAttribute('aria-expanded', 'true');
  await expanded.click();
  await expect(expanded).toHaveCount(0);
});

test('Apps 목록과 할당량을 한 번에 다시 불러온다', async ({ page }) => {
  await page.goto('/apps?demoError=apps');
  const retry = page.getByRole('button', { name: '다시 시도' });
  await expect(retry).toHaveCount(4);
  await retry.first().click();
  await expect(page.getByText('portfolio-web', { exact: true }).first()).toBeVisible();
  await expect(retry).toHaveCount(0);
});

test('승인 대기 팀에서 앱 생성 안내를 Esc로 닫는다', async ({ page }) => {
  await page.goto('/teams/demo-team/apps/new/service');
  const dialog = page.getByRole('dialog', { name: '팀이 승인되면 앱을 만들 수 있습니다' });
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
});

test('공용 선택 필드와 날짜 필드를 키보드로 조작한다', async ({ page }) => {
  await page.goto('/__design-system');
  const service = page.getByRole('combobox', { name: '서비스 선택' });
  await service.press('ArrowDown');
  await expect(service).toHaveValue('db');
  const search = page.getByRole('combobox', { name: '서비스 검색' });
  await search.fill('데이터베이스');
  await search.press('Tab');
  await expect(search).toHaveValue('데이터베이스');
  const date = page.getByRole('button', { name: '날짜', exact: true });
  await date.press('Enter');
  const calendar = page.getByRole('dialog', { name: '날짜 선택 달력' });
  await expect(calendar.getByRole('columnheader')).toHaveCount(7);
  await calendar.getByRole('button', { name: '2026.11.12' }).press('Enter');
  await expect(date).toBeFocused();
  const owner = page.getByRole('radiogroup', { name: '소유 범위' });
  await owner.getByRole('radio', { name: '개인' }).press('ArrowRight');
  await expect(owner.getByRole('radio', { name: '팀' })).toBeChecked();
});

test('모바일에서 상단 패널이 화면 안에 열리고 Esc로 닫으면 포커스가 돌아온다', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/apps');
  for (const trigger of [
    page.locator('#student-search-trigger'),
    page.locator('#student-notifications-trigger'),
    page.getByRole('button', { name: /계정 메뉴$/ }),
  ]) {
    await trigger.click();
    const panel = page.getByRole('dialog');
    await expect(panel).toBeVisible();
    await expect(panel).toBeInViewport({ ratio: 1 });
    await page.keyboard.press('Escape');
    await expect(panel).toHaveCount(0);
    await expect(trigger).toBeFocused();
  }
});
