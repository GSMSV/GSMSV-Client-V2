export const theme = {
  colors: {
    primary: '#00ff90',
    onPrimary: '#15251d',
    primaryHover: '#4dffb1',
    primaryPressed: '#00d97a',
    primarySoft: '#203d30',
    canvas: '#2b292f',
    sidebar: '#232127',
    surface: '#343238',
    raised: '#3d3a42',
    raisedHover: '#4a4750',
    raisedPressed: '#322f37',
    field: '#403d45',
    text: '#f7f6f8',
    muted: '#c0bbc6',
    faint: '#a8a2af',
    border: '#514d57',
    overlayHover: '#ffffff14',
    overlayPressed: '#00000033',
    warning: '#ffd08a',
    warningSoft: '#433829',
    danger: '#ffb0b0',
    dangerSoft: '#482e33',
    dangerSoftHover: '#573840',
    dangerSoftPressed: '#3b262a',
  },
  space: {
    4: 4,
    8: 8,
    16: 16,
    24: 24,
    32: 32,
  },
  radii: {
    sm: 4,
    base: 8,
  },
  size: {
    control: 42,
  },
  /**
   * 모달 대화상자 뒤를 덮는 배경색. 대화상자는 네이티브 `<dialog>`의 top layer에 올라가므로
   * z-index가 필요 없다. 화면마다 달랐던 색을 그대로 옮겨 둔 것이라, 디자인이 정해지면 하나로 줄인다.
   */
  backdrop: {
    base: 'rgb(0 0 0 / 54%)',
    dim: 'rgb(0 0 0 / 45%)',
    strong: '#00000099',
    tinted: 'rgba(14, 12, 16, 0.66)',
    /** colors.sidebar에 60% 불투명도 */
    sidebar: '#23212799',
  },
  /** 모달이 아닌 겹침 요소의 쌓임 순서. 모달 대화상자는 top layer라 여기에 없다. */
  zIndex: {
    menu: 30,
    popover: 40,
    navigationOverlay: 70,
    navigation: 80,
    dropdown: 1100,
  },
  typography: {
    h1: {
      family: 'Pretendard',
      style: 'Bold',
      size: 32,
      weight: 700,
      lineHeight: 42,
      letterSpacing: 0,
    },
    h2: {
      family: 'Pretendard',
      style: 'Bold',
      size: 24,
      weight: 700,
      lineHeight: 34,
      letterSpacing: 0,
    },
    title: {
      family: 'Pretendard',
      style: 'Medium',
      size: 20,
      weight: 500,
      lineHeight: 42,
      letterSpacing: 0,
    },
    body: {
      family: 'Pretendard',
      style: 'Regular',
      size: 16,
      weight: 400,
      lineHeight: 24,
      letterSpacing: 0,
    },
    bodySmall: {
      family: 'Pretendard',
      style: 'Regular',
      size: 14,
      weight: 400,
      lineHeight: 22,
      letterSpacing: 0,
    },
    label: {
      family: 'Pretendard',
      style: 'Medium',
      size: 12,
      weight: 500,
      lineHeight: 18,
      letterSpacing: 0,
    },
    caption: {
      family: 'Pretendard',
      style: 'Regular',
      size: 12,
      weight: 400,
      lineHeight: 18,
      letterSpacing: 0,
    },
    code: {
      family: 'DM Mono',
      style: 'Regular',
      size: 13,
      weight: 400,
      lineHeight: 22,
      letterSpacing: 0,
    },
    codeDisplay: {
      family: 'DM Mono',
      style: 'Medium',
      size: 32,
      weight: 500,
      lineHeight: 40,
      letterSpacing: 2.56,
    },
    button: {
      family: 'Pretendard',
      style: 'Medium',
      size: 14,
      weight: 500,
      lineHeight: 20,
      letterSpacing: 0,
    },
  },
} as const;

export type Theme = typeof theme;

export { font, type TypographyToken } from './typography';
