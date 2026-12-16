import { Stack } from 'expo-router';
import { Platform } from 'react-native';

export default function TiereLayout() {
  return (
    <Stack
      screenOptions={{
        // Im Browser übernimmt die eigene Kopfzeile der Seiten die Navigation.
        headerShown: Platform.OS !== 'web',
        headerBackTitle: 'Tiere',
      }}>
      <Stack.Screen
        name="index"
        options={{ title: 'Unsere Tiere', headerLargeTitle: Platform.OS === 'ios' }}
      />
      <Stack.Screen name="[id]" options={{ title: '' }} />
    </Stack>
  );
}
