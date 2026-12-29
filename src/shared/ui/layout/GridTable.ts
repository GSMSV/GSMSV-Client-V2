import styled from 'styled-components';

/** 각 행이 반응형 그리드의 열 크기를 정하고, 표의 헤더와 셀 관계는 HTML로 유지한다. */
export const GridTable = styled.table`
  display: flex;
  flex-direction: column;
  width: 100%;
  min-width: 0;
  border-spacing: 0;
  text-align: left;

  > thead, > tbody { display: block; }
  th { text-align: inherit; }
  :where(th, td) { padding: 0; }
  :where(th) { font-weight: inherit; }
`;
