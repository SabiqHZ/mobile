import { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useAuthStore } from '../stores/auth.store';

import { useFonts } from 'expo-font';
import {
  Nunito_600SemiBold,
  Nunito_700Bold,
} from '@expo-google-fonts/nunito';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from '@expo-google-fonts/inter';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { user, isHydrated, hydrate } = useAuthStore();
  const router = useRouter();
  const segments = useSegments();
  const [fontsLoaded, fontError] = useFonts({
    Nunito_600SemiBold,
    Nunito_700Bold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  useEffect(() => {
    hydrate();
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    SplashScreen.hideAsync();

    const inAuth = segments[0] === '(auth)';
    const inParent = segments[0] === '(parent)';
    const inNurse = segments[0] === '(nurse)';

    if (!user && !inAuth) {
      router.replace('/(auth)/code-entry');
    } else if (user?.role === 'parent' && !inParent) {
      router.replace('/(parent)/dashboard');
    } else if (user?.role === 'nurse' && !inNurse) {
      router.replace('/(nurse)/dashboard');
    }
  }, [isHydrated, user]);

  return <Stack screenOptions={{ headerShown: false }} />;
}