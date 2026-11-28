import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

const waitLimitMs = 3000;

/**
 * SPA에서 화면이 바뀌어도 포커스가 이전 화면의 버튼에 남아 스크린 리더가 새 화면을 알리지 못하는 문제를 막는다.
 * 경로가 바뀌면(첫 진입 제외) 새 화면의 첫 `h1`로 포커스를 옮긴다. 화면 코드와 목데이터가 늦게 도착할 수 있어
 * `h1`이 나타날 때까지 잠시 기다린다. 대화상자가 열려 있거나 사용자가 이미 다른 곳에 포커스를 두었으면 건드리지 않는다.
 */
export function useRouteFocus() {
  const { pathname } = useLocation();
  // 첫 진입 경로를 기억해 둔다. StrictMode가 effect를 두 번 실행해도 경로가 같으면 건너뛴다.
  const lastPathname = useRef(pathname);

  useEffect(() => {
    if (lastPathname.current === pathname) return;
    lastPathname.current = pathname;
    const startedFocus = document.activeElement;
    const focusHeading = () => {
      if (document.querySelector('dialog[open], [role="dialog"]')) return true;
      if (document.activeElement !== startedFocus && document.activeElement !== document.body) return true;
      const heading = document.querySelector<HTMLElement>('main h1, h1');
      if (!heading) return false;
      if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
      heading.setAttribute('data-route-focus', '');
      heading.focus({ preventScroll: true });
      return true;
    };
    if (focusHeading()) return;
    const observer = new MutationObserver(() => {
      if (focusHeading()) stop();
    });
    const timer = window.setTimeout(() => stop(), waitLimitMs);
    function stop() {
      observer.disconnect();
      window.clearTimeout(timer);
    }
    observer.observe(document.body, { childList: true, subtree: true });
    return stop;
  }, [pathname]);
}
