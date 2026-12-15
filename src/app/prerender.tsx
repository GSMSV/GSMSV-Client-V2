import type { ComponentType } from 'react';
import { prerender } from 'react-dom/static';
import { MemoryRouter } from 'react-router';
import { ServerStyleSheet, ThemeProvider } from 'styled-components';
import PublicDocsPage from '../pages/docs/PublicDocsPage';
import { startDemoSession } from '../shared/demo';
import { theme } from '../shared/theme';
import { GlobalStyle } from './styles/GlobalStyle';

/**
 * 빌드 시 프리렌더(scripts/prerender.mjs) 전용 진입점. `vite build --ssr`로 묶어 Node에서 실행한다.
 * JS를 실행하지 않는 크롤러도 공개 페이지의 본문을 읽을 수 있게 정적 HTML을 만든다.
 * 브라우저에서는 쓰지 않는다(앱이 #root에 화면을 그리는 순간 prerenderCleanup.ts가 이 마크업을 걷어 낸다).
 *
 * 처음 온 브라우저 방문자가 보는 화면과 똑같이 그려야 앱이 뜰 때 화면이 바뀌지 않는다. 그래서 scripts/prerender.mjs가
 * 빈 저장소를 가진 최소한의 window를 만들어 두고(데모 모드가 켜진다), 여기서는 라우터 루트 loader
 * (ensureWorkspaceSession)가 첫 방문자에게 하듯 데모 세션을 시작한 뒤 그린다.
 * 실시간 데이터에 기대는 화면은 넣지 않는다(/status는 정적 HTML의 가치가 작고, 데이터 없이 그리면 장애처럼 보인다).
 */
export const prerenderPages: Record<string, ComponentType> = {
  '/docs': PublicDocsPage,
};

export interface PrerenderedPage {
  /** 페이지 <title> 내용(HTML 이스케이프됨). */
  title: string;
  /** 페이지 <meta name="description">의 content(HTML 이스케이프됨). 없으면 null. */
  description: string | null;
  /** #prerender(#root 바로 앞)에 넣을 마크업. */
  body: string;
  /** styled-components가 모은 CSS(<style> 태그 없이 내용만). */
  css: string;
}

/** React 19가 <html> 없이 그릴 때 출력 맨 앞에 끌어올리는 태그(<title>·<meta>·이미지 preload <link>). */
const hoistedTag = /^(?:<title>[\s\S]*?<\/title>|<meta\b[^>]*\/?>|<link\b[^>]*\/?>)/;

export async function prerenderPage(path: string): Promise<PrerenderedPage> {
  const Page = prerenderPages[path];
  if (!Page) throw new Error(`프리렌더 대상이 아닙니다: ${path}`);

  // 라우터 루트 loader의 ensureWorkspaceSession과 같은 일: 저장소가 빈 첫 방문자는 학생 데모 세션으로 시작한다.
  // (그 모듈은 shared/demo의 공개 API 밖이라 직접 가져오지 않는다. 첫 방문 + 공개 페이지 경로에서는 결과가 같다.)
  startDemoSession('user');

  const sheet = new ServerStyleSheet();
  try {
    const { prelude } = await prerender(sheet.collectStyles(
      <ThemeProvider theme={theme}>
        <GlobalStyle />
        <MemoryRouter initialEntries={[path]}>
          <Page />
        </MemoryRouter>
      </ThemeProvider>,
    ));
    let html = await new Response(prelude).text();

    // 본문 앞에 끌어올려진 태그를 떼어 내고, 그중 <title>·description 값만 쓴다(index.html의 기본값 자리에 넣는다).
    let head = '';
    for (let match = hoistedTag.exec(html); match; match = hoistedTag.exec(html)) {
      head += match[0];
      html = html.slice(match[0].length);
    }
    const titles = [...head.matchAll(/<title>([\s\S]*?)<\/title>/g)];
    if (titles.length !== 1) throw new Error(`${path}: 페이지 <title>이 ${titles.length}개입니다.`);
    const description = /<meta\b[^>]*\bname="description"[^>]*\bcontent="([^"]*)"/.exec(head)?.[1] ?? null;

    // 태그는 떼고 CSS만 남긴다. styled-components가 되살리기(rehydrate)에 쓰는 표식 규칙(data-styled.gN[id=...])도 뺀다.
    const css = sheet.getStyleTags()
      .replace(/<style\b[^>]*>|<\/style>/g, '')
      .replace(/data-styled\.g\d+\[id="[^"]*"\]\{content:"[^"]*"\}\/\*!sc\*\/\n?/g, '');
    return { title: titles[0][1], description, body: html, css };
  } finally {
    sheet.seal();
  }
}
