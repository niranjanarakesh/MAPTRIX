
import React, { useEffect } from 'react';

import { SafeAreaProvider } from 'react-native-safe-area-context';

import AppNavigator from './src/navigation/AppNavigator.jsx';
import { ThemeProvider } from './src/context/ThemeContext.jsx';

import { initializeNotifications } from './src/services/notificationService.js';

export default function App() {
  useEffect(() => {
    const setupNotifications = async () => {
      try {
        const enabled = await initializeNotifications();

        if (enabled) {
          console.log('MAPTRIX notifications initialized successfully.');
        } else {
          console.log('MAPTRIX notification permission not granted.');
        }
      } catch (error) {
        console.error(
          'MAPTRIX notification initialization failed:',
          error
        );
      }
    };

    setupNotifications();
  }, []);

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppNavigator />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
