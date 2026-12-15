// 공개 문서(/docs)를 빌드 시 정적 HTML로 미리 그린다(대상 목록은 src/app/prerender.tsx의 prerenderPages).
// JS를 실행하지 않는 크롤러(GPTBot, ClaudeBot 등)도 본문을 읽을 수 있게 하는 것이 목적이다.
// 1. src/app/prerender.tsx를 `vite build --ssr`로 임시 폴더에 묶는다.
// 2. 페이지마다 렌더링해 dist/index.html을 바탕으로 dist/<이름>.html을 쓴다.
//    (index.html의 스크립트·CSS 태그는 그대로 두므로 브라우저에서는 평소처럼 SPA가 뜬다.)
//    정적 마크업은 빈 #root 바로 앞의 #prerender에 넣는다. 앱이 #root에 화면을 그리는 순간
//    src/app/prerenderCleanup.ts가 #prerender와 프리렌더 CSS를 지우므로 빈 화면 없이 바로 바뀐다.
// Vercel은 vercel.json의 rewrite로 /docs → /docs.html을 내보낸다.
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const distDir = new URL('../dist/', import.meta.url);
const ssrOutDir = fileURLToPath(new URL('../node_modules/.tmp/prerender/', import.meta.url));
const entryName = 'prerender.mjs';

/** 프리렌더 CSS 태그 표시. styled-components가 되살리지(rehydrate) 않도록 data-styled를 쓰지 않는다. */
const styleAttr = 'data-prerender-style';
/** 페이지 값으로 바꾼 <title>·description의 index.html 기본값. */
const defaultAttr = 'data-prerender-default';

const templatePath = new URL('index.html', distDir);
if (!existsSync(templatePath)) {
  console.error('dist/index.html이 없습니다. `vite build`를 먼저 실행하세요.');
  process.exit(1);
}
const template = readFileSync(templatePath, 'utf8');

await build({
  root,
  logLevel: 'warn',
  // styled-components는 package.json에 exports가 없어 Node가 CJS 빌드를 고르고, 그러면 default import(styled)가 깨진다.
  // 번들에 포함시켜 ESM 빌드(module 필드)를 쓰게 한다.
  ssr: { noExternal: ['styled-components'] },
  build: {
    ssr: 'src/app/prerender.tsx',
    outDir: ssrOutDir,
    emptyOutDir: true,
    copyPublicDir: false,
    rollupOptions: {
      output: { entryFileNames: entryName },
      // 청크를 하나로 묶는 SSR 빌드에서만 나는 경고라 숨긴다(클라이언트 빌드의 청크 분리와 무관).
      onwarn(warning, warn) {
        if (warning.code !== 'INEFFECTIVE_DYNAMIC_IMPORT') warn(warning);
      },
    },
  },
});

/** 메모리에만 두는 Web Storage. */
class MemoryStorage {
  #items = new Map();
  get length() { return this.#items.size; }
  key(index) { return [...this.#items.keys()][index] ?? null; }
  getItem(key) { return this.#items.has(key) ? this.#items.get(key) : null; }
  setItem(key, value) { this.#items.set(key, String(value)); }
  removeItem(key) { this.#items.delete(key); }
  clear() { this.#items.clear(); }
}

/**
 * 처음 온 방문자의 브라우저처럼 보이게 하는 최소한의 window. 브라우저에서 앱은 항상 데모 모드(isDemoMode는
 * window가 있으면 true)로 돌기 때문에, 이것 없이 그리면 비데모 화면이 나와 앱이 뜰 때 내용이 바뀐다.
 * 이 Node 스크립트 안에서만 만들므로 브라우저 번들에는 들어가지 않는다. effect는 프리렌더에서 실행되지 않으므로
 * 렌더 중에 읽는 것(location, storage)만 흉내 내고 이벤트 등록은 아무 일도 하지 않는다.
 * HTMLElement는 두지 않는다(styled-components가 브라우저로 착각해 DOM에 스타일을 넣으려 하지 않게).
 */
const browserLocation = { pathname: '/', search: '', hash: '', origin: 'http://localhost', href: 'http://localhost/' };
const browserWindow = {
  location: browserLocation,
  localStorage: new MemoryStorage(),
  sessionStorage: new MemoryStorage(),
  addEventListener() {},
  removeEventListener() {},
  dispatchEvent() { return true; },
};
globalThis.window = browserWindow;

/** 페이지마다 저장소가 빈 첫 방문 상태에서 시작한다. */
function visit(path) {
  Object.assign(browserLocation, { pathname: path, search: '', hash: '', href: `${browserLocation.origin}${path}` });
  browserWindow.localStorage.clear();
  browserWindow.sessionStorage.clear();
}

const { prerenderPage, prerenderPages } = await import(pathToFileURL(`${ssrOutDir}/${entryName}`).href);

function replaceOnce(html, pattern, replacement, label) {
  let count = 0;
  const result = html.replace(pattern, () => {
    count += 1;
    return replacement;
  });
  if (count !== 1) throw new Error(`index.html에서 ${label}을(를) 정확히 하나 찾지 못했습니다(${count}개).`);
  return result;
}

function count(html, pattern) {
  return html.match(pattern)?.length ?? 0;
}

try {
  for (const path of Object.keys(prerenderPages)) {
    visit(path);
    const { title, description, body, css } = await prerenderPage(path);
    if (!body.trim()) throw new Error(`${path}: 본문이 비었습니다.`);

    let html = template;
    // index.html의 <title>·description 자리에 페이지 값을 넣고, 기본값은 data-prerender-default에 남긴다.
    // 앱이 뜰 때 src/app/prerenderCleanup.ts가 기본값으로 되돌려 지금과 똑같은 문서에서 시작한다.
    const defaultTitle = /<title>([\s\S]*?)<\/title>/.exec(template)?.[1] ?? '';
    html = replaceOnce(html, /<title>[\s\S]*?<\/title>/, `<title ${defaultAttr}="${defaultTitle.replaceAll('"', '&quot;')}">${title}</title>`, '<title>');
    if (description !== null) {
      html = replaceOnce(
        html,
        /<meta name="description" content="([^"]*)"/,
        `<meta name="description" content="${description}" ${defaultAttr}="${/<meta name="description" content="([^"]*)"/.exec(template)?.[1] ?? ''}"`,
        'description',
      );
    }
    html = replaceOnce(html, '</head>', `  <style ${styleAttr}>${css}</style>\n  </head>`, '</head>');
    html = replaceOnce(html, '<div id="root"></div>', `<div id="prerender">${body}</div>\n    <div id="root"></div>`, '#root');

    if (count(html, /<title[\s>]/g) !== 1) throw new Error(`${path}: 결과 문서의 <title>이 하나가 아닙니다.`);
    if (count(html, /<meta\b[^>]*name="description"/g) > 1) throw new Error(`${path}: description이 중복됩니다.`);

    const file = new URL(`.${path}.html`, distDir);
    writeFileSync(file, html);
    console.log(`프리렌더: ${path} → dist${path}.html (${(Buffer.byteLength(html) / 1024).toFixed(1)} KiB)`);
  }
} finally {
  rmSync(ssrOutDir, { recursive: true, force: true });
}
