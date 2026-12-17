import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'in.vibears.shayari',
  appName: 'Vibears Shayari',
  webDir: 'www',
  server: {
    url: 'https://shayari.vibears.in',
    cleartext: false,
    allowNavigation: ['shayari.vibears.in'],
  },
  android: {
    backgroundColor: '#060813',
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
  },
};

export default config;
