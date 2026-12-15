import styled from 'styled-components';
import { font } from '../../theme';

/** 라벨·컨트롤·메시지를 세로로 쌓는 입력 필드 묶음. */
export const Field = styled.div`
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: ${({ theme }) => theme.space[8]}px;
`;

/** 펼침 메뉴나 달력을 띄우는 필드는 이 묶음을 기준으로 위치를 잡는다. */
export const AnchoredField = styled(Field)`
  position: relative;
`;

export const FieldLabel = styled.label<{ $muted?: boolean }>`
  color: ${({ theme, $muted }) => ($muted ? theme.colors.muted : theme.colors.text)};
  ${font('label')}
`;

export const FieldMessage = styled.p<{ $error?: boolean }>`
  margin: 0;
  color: ${({ theme, $error }) => ($error ? theme.colors.danger : theme.colors.muted)};
  ${font('caption')}
`;
