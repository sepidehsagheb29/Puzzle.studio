import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.puzzlestudio.kitchendesigner',
  appName: 'PUZZLE STUDIO',
  webDir: 'dist',
  bundledWebRuntime: false,
  server: { androidScheme: 'https' },
  plugins: {
    SplashScreen: { launchShowDuration: 1200, backgroundColor: '#f5f3ed', showSpinner: false },
    StatusBar: { style: 'DARK', backgroundColor: '#f5f3ed' }
  }
};
export default config;
