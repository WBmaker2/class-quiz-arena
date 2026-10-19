import { useOnlineStatus } from '../hooks/useOnlineStatus';

export default function OfflineBanner() {
  const { isOnline, lastSeen } = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="fixed top-0 left-0 right-0 bg-red-600 text-white p-2 text-center z-50 text-sm"
    >
      인터넷 연결이 끊어졌어요. 연결되면 다시 시도할 수 있어요. (마지막 확인 {new Date(lastSeen).toLocaleTimeString()})
    </div>
  );
}
