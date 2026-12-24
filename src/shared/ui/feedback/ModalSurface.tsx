import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import styled, { css } from 'styled-components';
import type { Theme } from '../../theme';

export type ModalBackdrop = keyof Theme['backdrop'];

/**
 * - `surface`: `<dialog>` 자체가 내용 크기만큼의 패널이 된다(배경·모서리 포함).
 * - `viewport`: `<dialog>`가 화면 전체를 덮는 투명한 배치 틀이 되고, 패널은 자식이 직접 그린다.
 *   기존 `position: fixed` 오버레이를 옮길 때 쓴다. 배치(가운데 정렬·여백·스크롤)는
 *   `styled(ModalSurface)`로 덧붙인 className에서 정한다.
 */
export type ModalLayout = 'surface' | 'viewport';

const surface = css`
  width: fit-content;
  max-width: calc(100% - 32px);
  padding: 0;
  overflow: auto;
  border: 0;
  border-radius: ${({ theme }) => theme.radii.base}px;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
`;

const viewport = css`
  box-sizing: border-box;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 0;
  overflow: visible;
  border: 0;
  background: transparent;
  color: inherit;
`;

const Dialog = styled.dialog<{ $layout: ModalLayout; $backdrop: ModalBackdrop }>`
  ${({ $layout }) => $layout === 'surface' ? surface : viewport}

  &:not([open]) {
    display: none;
  }

  /* initialFocus="dialog"일 때 대화상자 자체가 포커스를 받는다. 틀 전체에 테두리를 그리지 않는다. */
  &:focus {
    outline: none;
  }

  &::backdrop {
    background: ${({ theme, $backdrop }) => theme.backdrop[$backdrop]};
  }
`;

const fieldSelector = 'input:not(:disabled), textarea:not(:disabled)';

export interface ModalSurfaceProps {
  /** 제목 요소의 id. 보통 `useId()`로 만든다. */
  labelledBy: string;
  describedBy?: string;
  /** Esc, 배경 클릭(`dismissOnBackdrop`)으로 닫으려 할 때 부른다. 없으면 Esc로 닫히지 않는다. */
  onDismiss?: () => void;
  dismissOnBackdrop?: boolean;
  layout?: ModalLayout;
  backdrop?: ModalBackdrop;
  role?: 'dialog' | 'alertdialog';
  /**
   * 열릴 때 포커스를 둘 곳.
   * - `auto`: 브라우저 기본(첫 포커스 가능 요소).
   * - `field`: 첫 입력 칸(없으면 `auto`와 같다).
   * - `dialog`: 대화상자 자체. 화면에 포커스 표시가 생기지 않고, Tab을 누르면 안의 첫 요소로 간다.
   * 기본값은 `surface`면 `auto`, `viewport`면 `dialog`(예전 오버레이처럼 열릴 때 포커스 표시가 생기지 않게).
   */
  initialFocus?: 'auto' | 'field' | 'dialog';
  className?: string;
  children: ReactNode;
}

/**
 * 모든 모달 대화상자의 바탕. 네이티브 `<dialog>`를 `showModal()`로 열어
 * top layer에 올리고(z-index 불필요), 바깥을 inert로 만들어 포커스를 가두며,
 * Esc 닫기와 닫힌 뒤 원래 요소로의 포커스 복귀를 처리한다.
 */
export function ModalSurface({
  labelledBy,
  describedBy,
  onDismiss,
  dismissOnBackdrop = false,
  layout = 'surface',
  backdrop = 'base',
  role,
  initialFocus = layout === 'viewport' ? 'dialog' : 'auto',
  className,
  children,
}: ModalSurfaceProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const pressedBackdrop = useRef(false);
  const dismiss = useRef(onDismiss);
  useLayoutEffect(() => {
    dismiss.current = onDismiss;
  });
  const focusTarget = useRef(initialFocus);
  // 닫힌 뒤 키보드 사용자가 제자리로 돌아오도록, 열기 전에 포커스가 있던 요소를 기억한다.
  // 자식의 autoFocus가 커밋 중에 먼저 포커스를 가져가므로 첫 렌더에서 읽어 둔다.
  const [previous] = useState(() => document.activeElement instanceof HTMLElement ? document.activeElement : null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    if (focusTarget.current === 'field') dialog.querySelector<HTMLElement>(fieldSelector)?.focus();
    if (focusTarget.current === 'dialog') dialog.focus();
    // 브라우저는 Esc를 연달아 누르면 cancel을 막아도 대화상자를 닫는다.
    // 아직 마운트되어 있으면 다시 열고, 닫기는 onDismiss를 통해 부모 상태로만 한다.
    function handleClose() {
      if (!dialog || !dialog.isConnected) return;
      dialog.showModal();
      dismiss.current?.();
    }
    dialog.addEventListener('close', handleClose);
    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.close();
      if (previous?.isConnected) previous.focus();
    };
  }, [previous]);

  return (
    <Dialog
      ref={ref}
      className={className}
      $layout={layout}
      $backdrop={backdrop}
      role={role}
      tabIndex={initialFocus === 'dialog' ? -1 : undefined}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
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
