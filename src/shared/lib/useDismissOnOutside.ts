import { useEffect, useRef, type RefObject } from 'react';

export type DismissReason = 'outside' | 'escape';

interface ContainerLike extends EventTarget {
  contains(other: Node | null): boolean;
}

/**
 * 팝오버(드롭다운·달력)를 바깥 클릭, 바깥으로 포커스 이동, Esc로 닫는 리스너를 붙이고 해제 함수를 돌려준다.
 * React 없이도 시험할 수 있도록 훅과 분리했다.
 *
 * - 바깥 pointerdown: 컨테이너 밖을 누르면 닫는다.
 * - focusout: 포커스가 컨테이너 밖 요소로 옮겨 가면 닫는다. 옮겨 갈 곳이 없으면(relatedTarget이 null)
 *   Safari처럼 버튼 클릭에 포커스를 주지 않는 경우와 구분할 수 없으므로 pointerdown 판단에 맡긴다.
 * - Esc: 컨테이너 안에서 누른 Esc만 처리하고 preventDefault해, 바깥 모달 대화상자(ModalSurface)가 함께 닫히지 않게 한다.
 */
export function bindDismissOnOutside(
  container: ContainerLike,
  onDismiss: (reason: DismissReason) => void,
  doc: EventTarget = document,
) {
  const isInside = (target: EventTarget | null) => target !== null && container.contains(target as Node);

  function handlePointerDown(event: Event) {
    if (!isInside(event.target)) onDismiss('outside');
  }
  function handleFocusOut(event: Event) {
    const next = (event as FocusEvent).relatedTarget;
    if (next !== null && next !== undefined && !isInside(next)) onDismiss('outside');
  }
  function handleKeyDown(event: Event) {
    if ((event as KeyboardEvent).key !== 'Escape' || event.defaultPrevented) return;
    event.preventDefault();
    onDismiss('escape');
  }

  doc.addEventListener('pointerdown', handlePointerDown, { capture: true });
  container.addEventListener('focusout', handleFocusOut);
  container.addEventListener('keydown', handleKeyDown);
  return () => {
    doc.removeEventListener('pointerdown', handlePointerDown, { capture: true });
    container.removeEventListener('focusout', handleFocusOut);
    container.removeEventListener('keydown', handleKeyDown);
  };
}

/**
 * 열린 팝오버를 바깥 클릭·바깥 포커스 이동·Esc로 닫는다. 포커스를 옮기거나 되돌리지 않으므로
 * 모달 대화상자에는 shared/ui의 ModalSurface를 쓴다.
 */
export function useDismissOnOutside(
  container: RefObject<HTMLElement | null>,
  open: boolean,
  onDismiss: (reason: DismissReason) => void,
) {
  const latest = useRef(onDismiss);
  useEffect(() => {
    latest.current = onDismiss;
  });

  useEffect(() => {
    const root = container.current;
    if (!open || !root) return;
    return bindDismissOnOutside(root, (reason) => latest.current(reason));
  }, [open, container]);
}
