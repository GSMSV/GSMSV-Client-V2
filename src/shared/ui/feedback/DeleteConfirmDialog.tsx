import { useId, type ReactNode } from 'react';
import styled from 'styled-components';
import { Button, TextField } from '../controls';
import { Octicon } from '../icons';
import { ModalSurface, type ModalBackdrop } from './ModalSurface';

const Panel = styled.section<{ $matched: boolean }>`
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 480px;
  min-height: ${({ $matched }) => $matched ? '392px' : '426px'};
  padding: 24px;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};

`;

const Header = styled.header`
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
`;

const WarningIcon = styled.span`
  display: inline-flex;
  flex: 0 0 24px;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  color: ${({ theme }) => theme.colors.danger};
`;

const Title = styled.h2`
  margin: 0;
  flex: 1 1 auto;
  color: ${({ theme }) => theme.colors.text};
  font-family: ${({ theme }) => theme.typography.h2.family};
  font-size: ${({ theme }) => theme.typography.h2.size}px;
  font-weight: ${({ theme }) => theme.typography.h2.weight};
  line-height: ${({ theme }) => theme.typography.h2.lineHeight}px;
`;

const Copy = styled.div`
  color: ${({ theme }) => theme.colors.muted};
  font-family: ${({ theme }) => theme.typography.bodySmall.family};
  font-size: ${({ theme }) => theme.typography.bodySmall.size}px;
  line-height: ${({ theme }) => theme.typography.bodySmall.lineHeight}px;
  white-space: pre-line;
`;

const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
`;

const Caption = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.faint};
  font-family: ${({ theme }) => theme.typography.caption.family};
  font-size: ${({ theme }) => theme.typography.caption.size}px;
  line-height: ${({ theme }) => theme.typography.caption.lineHeight}px;
`;

const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  width: 100%;
`;

export interface DeleteConfirmDialogProps {
  open: boolean;
  title: string;
  description?: ReactNode;
  items?: ReactNode;
  fieldLabel: string;
  confirmationName: string;
  value: string;
  onValueChange: (value: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
  caption?: ReactNode;
  hint?: ReactNode;
  cancelLabel?: string;
  confirmLabel?: string;
  confirmIcon?: ReactNode;
  confirmDisabled?: boolean;
  className?: string;
  /**
   * 켜면 스스로 모달 대화상자(`ModalSurface`)로 뜬다. Esc와 `dismissOnBackdrop` 배경 클릭은 `onCancel`을 부른다.
   * 열릴 때는 대화상자 자체에 포커스를 두어 입력 칸에 포커스 테두리가 바로 생기지 않게 하고(예전 오버레이와 같은 모습),
   * Tab을 누르면 입력 칸으로 간다.
   * 끄면 패널만 그려서, 다른 대화상자 안에 넣거나 화면에 바로 놓을 수 있다.
   */
  modal?: boolean;
  /**
   * 패널을 다른 모달(`ModalSurface`) 안에 넣을 때 바깥 대화상자의 제목 id. 넘기면 패널은
   * 대화상자 역할을 바깥에 맡기고 제목에 이 id를 쓴다. 없으면 `useId()`로 만든다.
   */
  titleId?: string;
  dismissOnBackdrop?: boolean;
  backdrop?: ModalBackdrop;
}

export function DeleteConfirmDialog({
  open,
  title,
  description,
  items,
  fieldLabel,
  confirmationName,
  value,
  onValueChange,
  onConfirm,
  onCancel,
  caption,
  hint,
  cancelLabel = '취소',
  confirmLabel = '영구 삭제',
  confirmIcon = <Octicon name="trashcan" size={16} />,
  confirmDisabled = false,
  className,
  modal = false,
  titleId: outerTitleId,
  dismissOnBackdrop = false,
  backdrop,
}: DeleteConfirmDialogProps) {
  const generatedTitleId = useId();
  const titleId = outerTitleId ?? generatedTitleId;
  if (!open) return null;

  const matched = value === confirmationName;

  const panel = (
    <Panel
      $matched={matched}
      className={className}
      // 모달이거나 다른 모달 안에 있으면 바깥 <dialog>가 역할과 제목 연결을 맡는다.
      {...modal || outerTitleId ? {} : { role: 'dialog', 'aria-modal': true, 'aria-labelledby': titleId }}
    >
      <Header>
        <WarningIcon aria-hidden="true"><Octicon name="alert" size={24} /></WarningIcon>
        <Title id={titleId}>{title}</Title>
      </Header>
      {description && <Copy>{description}</Copy>}
      {items && <Copy>{items}</Copy>}
      <FieldGroup>
        <TextField
          variant="subtle"
          label={fieldLabel}
          value={value}
          onChange={event => onValueChange(event.currentTarget.value)}
        />
        {caption && <Caption>{caption}</Caption>}
      </FieldGroup>
      <Actions>
        <Button variant="secondary" icon={<Octicon name="x" size={16} />} onClick={onCancel}>{cancelLabel}</Button>
        <Button variant="danger" icon={confirmIcon} disabled={!matched || confirmDisabled} onClick={onConfirm}>{confirmLabel}</Button>
      </Actions>
      {!matched && hint && <Caption>{hint}</Caption>}
    </Panel>
  );

  if (!modal) return panel;
  return (
    <ModalSurface labelledBy={titleId} onDismiss={onCancel} dismissOnBackdrop={dismissOnBackdrop} backdrop={backdrop} initialFocus="dialog">
      {panel}
    </ModalSurface>
  );
}
