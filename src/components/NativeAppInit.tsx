'use client';

import { useEffect } from 'react';

interface NativeCapPlugins {
  AdMob?: {
    initialize: (opts?: Record<string, unknown>) => Promise<void>;
    showBanner: (opts: {
      adId: string;
      adSize: string;
      position: string;
      margin?: number;
      isTesting?: boolean;
    }) => Promise<void>;
  };
  PushNotifications?: {
    requestPermissions: () => Promise<{ receive: string }>;
    register: () => Promise<void>;
  };
}

export function NativeAppInit() {
  useEffect(() => {
    const cap = (
      window as unknown as {
        Capacitor?: {
          isNativePlatform?: () => boolean;
          Plugins?: NativeCapPlugins;
        };
      }
    ).Capacitor;

    if (!cap?.isNativePlatform?.() || !cap.Plugins) return;

    const { AdMob, PushNotifications } = cap.Plugins;

    if (AdMob) {
      const adId =
        process.env.NEXT_PUBLIC_ADMOB_BANNER_ID ||
        'ca-app-pub-3940256099942544/6300978111';
      AdMob.initialize({})
        .then(() =>
          AdMob.showBanner({
            adId,
            adSize: 'ADAPTIVE_BANNER',
            position: 'BOTTOM_CENTER',
            margin: 0,
            isTesting: !process.env.NEXT_PUBLIC_ADMOB_BANNER_ID,
          })
        )
        .catch(() => {});
    }

    if (PushNotifications) {
      PushNotifications.requestPermissions()
        .then((res) => {
          if (res.receive === 'granted') {
            return PushNotifications.register();
          }
        })
        .catch(() => {});
    }
  }, []);

  return null;
}
