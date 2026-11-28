import { css, type DefaultTheme } from 'styled-components';

export type TypographyToken = keyof DefaultTheme['typography'];

/** `font` shorthand for a theme typography token. */
export function font(token: TypographyToken, fallback: 'sans-serif' | 'monospace' = 'sans-serif') {
  return css`
    font: ${({ theme }) => {
      const t = theme.typography[token];
      return `${t.weight} ${t.size}px/${t.lineHeight}px ${t.family}`;
    }}, ${fallback};
  `;
}
