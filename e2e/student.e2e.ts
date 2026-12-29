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
