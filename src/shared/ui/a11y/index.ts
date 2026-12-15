import styled, { css } from 'styled-components';

/** 화면에는 보이지 않지만 스크린 리더는 읽는 요소의 스타일. */
export const visuallyHidden = css`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  clip-path: inset(50%);
`;

export const VisuallyHidden = styled.span`
  ${visuallyHidden}
`;
