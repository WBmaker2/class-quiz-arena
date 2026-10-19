import { useEffect, useState } from 'react';

/**
 * 브라우저의 온라인/오프라인 상태를 감지한다.
 * lastSeen은 마지막으로 오프라인이 된 시각(ms)이다.
 */
export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(() => (typeof navigator === 'undefined' ? true : navigator.onLine));
  const [lastSeen, setLastSeen] = useState(() => Date.now());

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => {
      setIsOnline(false);
      setLastSeen(Date.now());
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return { isOnline, lastSeen };
}
