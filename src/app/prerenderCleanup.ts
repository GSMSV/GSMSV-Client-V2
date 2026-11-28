/** 앱이 끝내 화면을 그리지 못해도 오래된 정적 마크업이 계속 남지 않게, 이 시간이 지나면 걷어 낸다. */
const prerenderSafetyTimeoutMs = 10_000;

/**
 * /docs는 빌드 시 프리렌더한 HTML(scripts/prerender.mjs)로 내려온다. 정적 마크업은 빈 #root 바로 앞의
 * #prerender에 있고, CSS는 <head>의 <style data-prerender-style>에 있다. 앱 쪽에서는 지금과 똑같이
 * 빈 #root에 createRoot로 그리고, 정적 마크업은 앱 화면이 #root에 들어오는 순간 걷어 낸다.
 *
 * - <title>·description은 렌더 전에 index.html 기본값(data-prerender-default)으로 되돌린다.
 *   (React 19는 문서의 첫 <title>과 content가 같은 <meta>를 자기 것으로 가져가므로, 되돌리지 않으면
 *   다른 화면으로 옮겼을 때 제목·설명이 사라지는 등 동작이 달라진다.)
 * - #root에 글자가 생기는(화면 코드가 도착해 실제 내용이 그려진) 첫 변경에서 #prerender와 프리렌더 CSS를
 *   지운다. MutationObserver 콜백은 React 커밋 직후 마이크로태스크로 실행되어 다음 페인트 전에 끝나므로,
 *   빈 화면이나 두 화면이 겹친 상태가 그려지지 않는다.
 */
export function handOffPrerenderedPage(container: HTMLElement) {
  document.querySelectorAll<HTMLElement>('[data-prerender-default]').forEach(element => {
    const value = element.dataset.prerenderDefault ?? '';
    if (element instanceof HTMLMetaElement) element.content = value;
    else element.textContent = value;
    element.removeAttribute('data-prerender-default');
  });

  const prerendered = document.getElementById('prerender');
  if (!prerendered) return;

  const observer = new MutationObserver(() => {
    if (container.textContent?.trim()) discard();
  });
  const timer = window.setTimeout(discard, prerenderSafetyTimeoutMs);
  function discard() {
    observer.disconnect();
    window.clearTimeout(timer);
    prerendered?.remove();
    document.querySelectorAll('style[data-prerender-style]').forEach(style => style.remove());
  }
  observer.observe(container, { childList: true, subtree: true, characterData: true });
}
