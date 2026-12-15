import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { preparePersona, screens, type Persona } from './screens';

/**
 * 전체 화면 스모크 테스트.
 *
 * 1. 학생·관리자 목데이터 세션으로 시작 화면들을 연 뒤, 화면 안의 내부 링크를 따라가며(BFS) 닿는 화면을 모두 방문한다.
 * 2. 화면마다 JS 예외, console.error, "찾을 수 없습니다" 화면이 없는지 확인한다.
 * 3. 방문한 라우트 패턴을 기준선(routes.baseline.json)과 비교한다. 기준선에 있던 라우트에 더는 닿지 못하면
 *    리팩터링 중 화면이나 링크가 빠진 것이므로 실패한다. 새 라우트가 생기면 `UPDATE_ROUTES=1`로 기준선을 갱신한다.
 */

const baselineUrl = new URL('./routes.baseline.json', import.meta.url);
const maxPagesPerPersona = 250;

/** 동적 세그먼트를 접어 라우트 패턴으로 만든다. 기준선 비교와 중복 방문 방지에 쓴다. */
function routePattern(pathname: string): string {
  return pathname
    .split('/')
    .map((segment, index, parts) => {
      const previous = parts[index - 1];
      if (['apps', 'databases', 'serverless', 'teams', 'vms', 'public'].includes(previous)
        && !['new', 'dedicated', 'invitations'].includes(segment)) return ':id';
      if (previous === 'services' && segment !== 'new') return ':id';
      return decodeURIComponent(segment);
    })
    .join('/') || '/';
}

async function visit(page: Page, path: string, problems: string[]) {
  const errors: string[] = [];
  const onPageError = (error: Error) => errors.push(`pageerror: ${error.message}`);
  const onConsole = (message: { type(): string; text(): string }) => {
    if (message.type() === 'error') errors.push(`console.error: ${message.text()}`);
  };
  page.on('pageerror', onPageError);
  page.on('console', onConsole);
  try {
    await page.goto(path, { waitUntil: 'networkidle' });
    // 목데이터 요청은 일부러 600ms 늦게 끝난다(로딩 화면 확인용).
    await page.waitForTimeout(900);
    if (await page.getByText('찾을 수 없습니다', { exact: true }).first().isVisible().catch(() => false)) {
      errors.push('not-found 화면');
    }
    const links = await page.$$eval('a[href]', anchors => anchors.map(anchor => anchor.getAttribute('href') ?? ''));
    return links;
  } finally {
    page.off('pageerror', onPageError);
    page.off('console', onConsole);
    for (const error of errors) problems.push(`${path} → ${error}`);
  }
}

function internalPath(href: string): string | null {
  if (!href.startsWith('/') || href.startsWith('//')) return null;
  const url = new URL(href, 'http://localhost');
  if (url.pathname.startsWith('/login/callback') || url.pathname.startsWith('/assets/')) return null;
  return url.pathname;
}

test('모든 화면이 오류 없이 열리고, 기준선의 라우트에 모두 닿는다', async ({ browser }) => {
  const visitedPatterns = new Set<string>();
  const problems: string[] = [];

  for (const persona of Object.keys(screens) as Persona[]) {
    const context = await browser.newContext();
    await preparePersona(context, persona);
    const page = await context.newPage();
    const queue = [...screens[persona]];
    const seenPatterns = new Set<string>();
    let visits = 0;
    while (queue.length > 0 && visits < maxPagesPerPersona) {
      const path = queue.shift()!;
      const pattern = routePattern(new URL(path, 'http://localhost').pathname);
      if (seenPatterns.has(pattern)) continue;
      seenPatterns.add(pattern);
      visits += 1;
      const links = await visit(page, path, problems);
      // 리다이렉트된 경우 실제로 도착한 화면의 패턴도 기록한다.
      visitedPatterns.add(routePattern(new URL(page.url()).pathname));
      for (const href of links) {
        const next = internalPath(href);
        if (next && !seenPatterns.has(routePattern(next))) queue.push(next);
      }
    }
    await context.close();
  }

  const discovered = [...visitedPatterns].sort();
  if (process.env.UPDATE_ROUTES || !existsSync(baselineUrl)) {
    writeFileSync(baselineUrl, `${JSON.stringify(discovered, null, 2)}\n`);
  }
  const baseline: string[] = JSON.parse(readFileSync(baselineUrl, 'utf8'));
  const missing = baseline.filter(route => !visitedPatterns.has(route));

  expect(problems, '화면 오류').toEqual([]);
  expect(missing, '기준선에 있었지만 더는 닿지 않는 라우트(화면·링크 누락)').toEqual([]);
});
