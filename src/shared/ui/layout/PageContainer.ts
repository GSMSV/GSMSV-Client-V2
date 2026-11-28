import styled from 'styled-components';

/** 콘솔 페이지 본문의 기본 폭과 여백. 화면이 좁아지면 여백을 줄인다. */
export const PageContainer = styled.div`
  box-sizing: border-box;
  display: flex;
  width: 100%;
  max-width: 1224px;
  flex-direction: column;
  gap: 24px;
  padding: 40px;

  @media (max-width: 960px) {
    padding: 24px;
  }

  @media (max-width: 600px) {
    padding: 20px 16px;
  }

  @media (max-width: 380px) {
    padding: 16px 12px;
  }
`;
