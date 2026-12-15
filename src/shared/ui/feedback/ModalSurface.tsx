import { useLayoutEffect, useRef, type ReactNode } from 'react';
import styled from 'styled-components';

const Dialog = styled.dialog`
  width: fit-content;
  max-width: calc(100% - 32px);
  padding: 0;
  overflow: auto;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};

  &::backdrop {
    background: rgb(0 0 0 / 54%);
  }
`;

export function ModalSurface({ labelledBy, onDismiss, dismissOnBackdrop = false, children }: {
  labelledBy: string;
  onDismiss?: () => void;
  dismissOnBackdrop?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const pressedBackdrop = useRef(false);

  useLayoutEffect(() => {
    const dialog = ref.current;
    // 닫힌 뒤 키보드 사용자가 제자리로 돌아오도록, 열기 전에 포커스가 있던 요소를 기억한다.
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog?.showModal();
    return () => {
      dialog?.close();
      if (previous?.isConnected) previous.focus();
    };
  }, []);

  return (
    <Dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onCancel={event => {
        event.preventDefault();
        onDismiss?.();
      }}
      onPointerDown={dismissOnBackdrop ? event => {
        pressedBackdrop.current = event.target === event.currentTarget;
      } : undefined}
      onClick={dismissOnBackdrop ? event => {
        if (pressedBackdrop.current && event.target === event.currentTarget) onDismiss?.();
        pressedBackdrop.current = false;
      } : undefined}
    >
      {children}
    </Dialog>
  );
}
