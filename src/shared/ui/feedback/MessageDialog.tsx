import { useId, type ReactNode } from 'react';
import styled from 'styled-components';
import { ModalSurface } from './ModalSurface';
import { Octicon, type OcticonName } from '../icons';
import { font } from '../../theme';

const Panel = styled.div<{ $wide: boolean }>`
  display: flex;
  width: min(${({ $wide }) => $wide ? 640 : 480}px, calc(100vw - 32px));
  flex-direction: column;
  gap: ${({ theme }) => theme.space[16]}px;
  padding: ${({ theme }) => theme.space[24]}px;
`;

const Header = styled.header`
  display: flex;
  align-items: center;
  gap: ${({ theme }) => theme.space[8]}px;

  svg { flex: none; }
`;

const Title = styled.h2`
  margin: 0;
  ${font('h2')}
`;

export const DialogCopy = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.muted};
  white-space: pre-line;
  overflow-wrap: anywhere;
  ${font('bodySmall')}
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: ${({ theme }) => theme.space[8]}px;
`;

/** 제목·아이콘·설명·버튼으로 이루어진 일반 확인/안내 대화상자. */
export function MessageDialog({ title, icon, description, children, actions, onDismiss, wide = false }: {
  title: string;
  icon: OcticonName;
  description?: string;
  children?: ReactNode;
  actions: ReactNode;
  onDismiss?: () => void;
  wide?: boolean;
}) {
  const titleId = useId();
  return (
    <ModalSurface labelledBy={titleId} onDismiss={onDismiss}>
      <Panel $wide={wide}>
        <Header><Octicon name={icon} size={24} aria-hidden="true" /><Title id={titleId}>{title}</Title></Header>
        {description && <DialogCopy>{description}</DialogCopy>}
        {children}
        <Actions>{actions}</Actions>
      </Panel>
    </ModalSurface>
  );
}
