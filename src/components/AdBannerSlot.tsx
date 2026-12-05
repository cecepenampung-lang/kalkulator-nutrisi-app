import { useEffect, useState } from 'react';
import { admobService } from '../services/admobService';
import { AdRuntimeSnapshot } from '../types/admob';

interface AdBannerSlotProps {
  visibleOnTab: boolean;
}

/**
 * Reserves exact bottom viewport space ONLY when a real native Android AdMob banner
 * is actively loaded by the Android host bridge. Never renders simulated/fake ads on web.
 */
export function AdBannerSlot({ visibleOnTab }: AdBannerSlotProps) {
  const [adState, setAdState] = useState<AdRuntimeSnapshot>(() =>
    admobService.getSnapshot()
  );

  useEffect(() => {
    return admobService.subscribe(setAdState);
  }, []);

  if (
    !visibleOnTab ||
    !adState.isAndroidNative ||
    !adState.bannerVisible ||
    adState.bannerHeightPx <= 0
  ) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="no-print w-full h-[64px] shrink-0"
    />
  );
}
