import styled from 'styled-components';
import { font } from '../../theme';

/**
 * 화면 곳곳에서 똑같이 다시 정의하던 글자 스타일.
 * 새 화면은 페이지 안에 같은 styled 정의를 만들지 말고 여기 것을 쓴다.
 */

/** 페이지 제목(h1). */
export const PageTitle = styled.h1`
  margin: 0;
  color: ${({ theme }) => theme.colors.text};
  ${font('h1')}
`;

/** 대화상자·빈 상태 같은 블록 제목(h2, h2 크기). */
export const DialogTitle = styled.h2`
  margin: 0;
  color: ${({ theme }) => theme.colors.text};
  ${font('h2')}
`;

/** 페이지 안의 구역 제목(h2, title 크기). */
export const SectionTitle = styled.h2`
  margin: 0;
  color: ${({ theme }) => theme.colors.text};
  ${font('title')}
`;

/** 보조 설명(본문 작은 크기, muted). */
export const Description = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.muted};
  ${font('bodySmall')}
`;

/** 제목 아래 안내 문단(본문 크기, muted). */
export const Lead = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.muted};
  ${font('body')}
`;

/** 작은 부가 정보(caption, faint). */
export const Caption = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.faint};
  ${font('caption')}
`;

/** 페이지 맨 위 위치 표시(`Apps / 설정`). */
export const Breadcrumb = styled.p`
  width: 100%;
  margin: 0;
  color: ${({ theme }) => theme.colors.faint};
  ${font('caption')}
`;

/** 제목과 설명을 세로로 묶는다. */
export const TitleGroup = styled.div`
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 8px;
`;
