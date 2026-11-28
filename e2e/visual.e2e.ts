import { mkdirSync, writeFileSync } from 'node:fs';
import { expect, test, type Browser } from '@playwright/test';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import { preparePersona, screens, type Persona } from './screens';

/**
 * 시각 회귀 검사. 기준 빌드(`VISUAL_BASE_URL`, 보통 PR의 base 브랜치)와 이 빌드에서 같은 화면을
 * 전체 페이지로 찍어 픽셀 단위로 비교한다. 리팩터링은 화면이 바뀌면 안 된다.
 * 단, 둥근 모서리 같은 곳의 안티에일리어싱은 같은 빌드끼리도 실행마다 몇 픽셀씩 달라질 수 있어
 * pixelmatch의 안티에일리어싱 판별로 그런 픽셀은 차이로 세지 않는다. 크기가 다르거나
 * 안티에일리어싱이 아닌 픽셀이 하나라도 다르면 실패한다.
 * 디자인을 일부러 바꾸는 PR은 `visual-change` 라벨을 붙여 CI에서 이 검사를 건너뛴다.
 * 다른 화면은 `test-results/visual/`에 기준(base)·현재(head)·차이(diff) 이미지를 남긴다.
 */

const baseUrl = process.env.VISUAL_BASE_URL;
const outDir = 'test-results/visual';

/** 다른 픽셀 수를 돌려준다(안티에일리어싱 제외). 크기가 다르면 Infinity. */
function countDifferentPixels(base: Buffer, head: Buffer, diffPath?: string): number {
  if (base.equals(head)) return 0;
  const a = PNG.sync.read(base);
  const b = PNG.sync.read(head);
  if (a.width !== b.width || a.height !== b.height) return Number.POSITIVE_INFINITY;
  const diff = new PNG({ width: a.width, height: a.height });
  const count = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold: 0.1, includeAA: false });
  if (count > 0 && diffPath) writeFileSync(diffPath, PNG.sync.write(diff));
  return count;
}

async function shoot(browser: Browser, origin: string, persona: Persona, path: string) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await preparePersona(context, persona, { freezeTime: true });
  const page = await context.newPage();
  await page.goto(new URL(path, origin).toString(), { waitUntil: 'networkidle' });
  // 목데이터 요청은 일부러 600ms 늦게 끝난다.
  await page.waitForTimeout(1200);
  await page.evaluate(() => document.fonts.ready);
  // 펼침 화살표 회전처럼 진행 중인 transition이 찍히면 안티에일리어싱이 실행마다 달라지므로,
  // 찍는 순간에는 transition·animation을 모두 끄고 최종 상태를 찍는다(base·head 똑같이 적용).
  const image = await page.screenshot({
    fullPage: true,
    animations: 'disabled',
    caret: 'hide',
    style: '*, *::before, *::after { transition: none !important; animation: none !important; }',
  });
  await context.close();
  return image;
}

test('리팩터링 전후 화면이 픽셀 단위로 같다', async ({ browser, baseURL }) => {
  test.skip(!baseUrl, 'VISUAL_BASE_URL이 없으면 건너뛴다(CI에서 base 브랜치 빌드를 띄워 넣는다).');
  const different: string[] = [];
  for (const persona of Object.keys(screens) as Persona[]) {
    for (const path of screens[persona]) {
      const pair = () => Promise.all([shoot(browser, baseUrl!, persona, path), shoot(browser, baseURL!, persona, path)]);
      let [base, head] = await pair();
      // 폰트·이미지 로딩 타이밍으로 한 번 흔들릴 수 있어 다르면 다시 찍어 확인한다.
      if (countDifferentPixels(base, head) > 0) [base, head] = await pair();
      const name = `${persona}${path}`.replace(/[^a-z0-9]+/gi, '_');
      mkdirSync(outDir, { recursive: true });
      const count = countDifferentPixels(base, head, `${outDir}/${name}.diff.png`);
      if (count > 0) {
        different.push(`${persona} ${path} (${count === Number.POSITIVE_INFINITY ? '크기 다름' : `${count}px`})`);
        writeFileSync(`${outDir}/${name}.base.png`, base);
        writeFileSync(`${outDir}/${name}.head.png`, head);
      }
    }
  }
  expect(different, '기준 빌드와 다르게 보이는 화면').toEqual([]);
});
