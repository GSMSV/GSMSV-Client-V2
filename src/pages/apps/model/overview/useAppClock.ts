import { useEffect, useState } from 'react';

/** 만료 배너와 연장 미리보기는 화면을 다시 열지 않아도 최신 시각을 따른다. */
export function useAppClock() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const update = () => setNow(Date.now());
    const timer = window.setInterval(update, 60_000);
    window.addEventListener('focus', update);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', update);
    };
  }, []);
  return now;
}
