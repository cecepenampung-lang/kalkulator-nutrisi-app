import { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed bottom-18 lg:bottom-4 left-3 right-3 sm:left-4 sm:right-auto z-45 flex items-center gap-2 rounded-xl bg-[#0F294A]/95 border border-[#60A5FA]/50 px-3.5 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur-xs"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#FDE047] shrink-0" />
      <span>Mode Offline — Kalkulator tetap aktif menggunakan data cache.</span>
    </div>
  );
}
