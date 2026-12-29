import { useId, type ReactNode } from "react";
import styled from "styled-components";
import { Button } from "../../../shared/ui/controls";
import { ModalSurface } from "../../../shared/ui/feedback";
import { Octicon, type OcticonName } from "../../../shared/ui/icons";

const Panel = styled(ModalSurface)`
  width: min(480px, calc(100% - 32px));
  /* 브라우저 기본 <dialog> 최대 너비(이 대화상자가 예전에 쓰던 값)를 그대로 둔다. */
  max-width: calc(100% - 6px - 2em);
  padding: 24px;
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

const Title = styled.h2`
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0 0 16px;
  font-size: ${({ theme }) => theme.typography.h2.size}px;
`;

const Copy = styled.div`
  color: ${({ theme }) => theme.colors.muted};
  font-size: ${({ theme }) => theme.typography.bodySmall.size}px;
  line-height: ${({ theme }) => theme.typography.bodySmall.lineHeight}px;
  white-space: pre-line;
`;

const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
`;

export function DemoAppDialog({
  title, children, confirmLabel, onConfirm, onClose, icon, showCancel = true,
}: {
  title: string;
  children: ReactNode;
  confirmLabel?: string;
  icon?: OcticonName;
  showCancel?: boolean;
  onConfirm?: () => void;
  onClose: () => void;
}) {
  const titleId = useId();
  return (
    <Modal onClose={onClose} titleId={titleId}>
      <Title id={titleId}>{icon && <Octicon name={icon} size={24} />}{title}</Title>
      <Copy>{children}</Copy>
      <Actions>
        {(!onConfirm || showCancel) && <Button variant="secondary" onClick={onClose}>{onConfirm ? "취소" : "확인"}</Button>}
        {onConfirm && <Button onClick={onConfirm}>{confirmLabel}</Button>}
      </Actions>
    </Modal>
  );
}

export function Modal({ children, onClose, titleId }: {
  children: ReactNode;
  onClose: () => void;
  titleId: string;
}) {
  return <Panel labelledBy={titleId} onDismiss={onClose} backdrop="strong">{children}</Panel>;
}
