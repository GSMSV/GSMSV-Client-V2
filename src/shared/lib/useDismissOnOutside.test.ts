import { describe, expect, it, vi } from 'vitest';
import { bindDismissOnOutside } from './useDismissOnOutside';

// vitest는 DOM 없는 node 환경에서 돌기 때문에 EventTarget으로 문서와 컨테이너를 흉내 낸다.
function setup() {
  const doc = new EventTarget();
  const inside = new EventTarget();
  const outside = new EventTarget();
  const container = Object.assign(new EventTarget(), {
    contains: (node: unknown) => node === container || node === inside,
  });
  const onDismiss = vi.fn<(reason: string) => void>();
  const unbind = bindDismissOnOutside(container, onDismiss, doc);

  function pointerDown(target: EventTarget) {
    const event = new Event('pointerdown');
    Object.defineProperty(event, 'target', { value: target });
    doc.dispatchEvent(event);
  }
  function focusOut(relatedTarget: EventTarget | null) {
    container.dispatchEvent(Object.assign(new Event('focusout'), { relatedTarget }));
  }
  function keyDown(key: string, prevented = false) {
    const event = Object.assign(new Event('keydown', { cancelable: true }), { key });
    if (prevented) event.preventDefault();
    container.dispatchEvent(event);
    return event;
  }

  return { inside, outside, onDismiss, unbind, pointerDown, focusOut, keyDown };
}

describe('bindDismissOnOutside', () => {
  it('dismisses on pointerdown outside the container only', () => {
    const { inside, outside, onDismiss, pointerDown } = setup();
    pointerDown(inside);
    expect(onDismiss).not.toHaveBeenCalled();
    pointerDown(outside);
    expect(onDismiss).toHaveBeenCalledWith('outside');
  });

  it('dismisses when focus moves to an element outside', () => {
    const { inside, outside, onDismiss, focusOut } = setup();
    focusOut(inside);
    focusOut(null);
    expect(onDismiss).not.toHaveBeenCalled();
    focusOut(outside);
    expect(onDismiss).toHaveBeenCalledWith('outside');
  });

  it('dismisses on Escape and marks the event handled', () => {
    const { onDismiss, keyDown } = setup();
    keyDown('Enter');
    expect(onDismiss).not.toHaveBeenCalled();
    const event = keyDown('Escape');
    expect(onDismiss).toHaveBeenCalledWith('escape');
    expect(event.defaultPrevented).toBe(true);
  });

  it('ignores an Escape another handler already took', () => {
    const { onDismiss, keyDown } = setup();
    keyDown('Escape', true);
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it('stops listening after unbind', () => {
    const { outside, onDismiss, unbind, pointerDown, focusOut, keyDown } = setup();
    unbind();
    pointerDown(outside);
    focusOut(outside);
    keyDown('Escape');
    expect(onDismiss).not.toHaveBeenCalled();
  });
});
