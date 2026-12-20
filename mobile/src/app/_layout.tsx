import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StoreProvider } from '../store';
import { c } from '../ui';

export default function Layout() {
  return (
    <StoreProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: c.card },
          headerTintColor: c.green,
          headerTitleStyle: { color: c.ink, fontWeight: '700' },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'TrialWatch' }} />
        <Stack.Screen name="doctor/index" options={{ title: 'My patients' }} />
        <Stack.Screen name="doctor/[id]" options={{ title: 'Patient' }} />
        <Stack.Screen name="patient" options={{ title: 'Today’s log' }} />
        <Stack.Screen name="research" options={{ title: 'Research summary' }} />
      </Stack>
    </StoreProvider>
  );
}
