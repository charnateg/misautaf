import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppProvider } from '../context/AppContext';
import { loadData } from '../utils/storage';
import { setupNotifications } from '../utils/notifications';

export default function RootLayout() {
  useEffect(() => {
    loadData().then(data => {
      if (data) setupNotifications(data.settings);
    });
  }, []);

  return (
    <AppProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#ffffff' },
          headerTintColor: '#1a3535',
          headerTitleStyle: { fontWeight: 'bold', color: '#1a3535' },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: '#ffffff' },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="objective/[id]"
          options={{
            title: 'Objectif',
            presentation: 'card',
          }}
        />
      </Stack>
    </AppProvider>
  );
}
