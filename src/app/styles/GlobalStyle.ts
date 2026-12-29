import { createGlobalStyle } from 'styled-components';

export const GlobalStyle = createGlobalStyle`
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  html {
    color-scheme: dark;
    background: ${({ theme }) => theme.colors.canvas};
  }

  body {
    margin: 0;
    background: ${({ theme }) => theme.colors.canvas};
    color: ${({ theme }) => theme.colors.text};
    font-family: ${({ theme }) => theme.typography.body.family}, sans-serif;
    font-size: ${({ theme }) => theme.typography.body.size}px;
    font-weight: ${({ theme }) => theme.typography.body.weight};
    line-height: ${({ theme }) => theme.typography.body.lineHeight}px;
    letter-spacing: ${({ theme }) => theme.typography.body.letterSpacing}px;
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }

  :where(fieldset) {
    margin: 0;
    border: 0;
    min-inline-size: 0;
    padding: 0;
  }

  :where(dialog[open]:not(:modal)) {
    margin: 0;
    inset: auto;
    color: inherit;
    padding: 0;
    border: 0;
  }

  button,
  input,
  select,
  textarea {
    font: inherit;
  }

  button {
    color: inherit;
  }

  a {
    color: inherit;
  }

  /* 라우트 이동 뒤 스크린 리더가 새 화면 제목부터 읽도록 h1에 옮긴 포커스는 테두리를 그리지 않는다. */
  [data-route-focus]:focus {
    outline: none;
  }

  /* 움직임 줄이기를 켠 사용자에게는 애니메이션과 전환 효과를 사실상 끈다. */
  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
      scroll-behavior: auto !important;
    }
  }
`;
