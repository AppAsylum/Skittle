import React, { useCallback, useEffect, useState } from 'react';
import { DevSettings, StatusBar, View } from 'react-native';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './navigation/AppNavigator';
import LaunchScreen from './screens/LaunchScreen';
import { useStore } from './store/useStore';
import { COLORS } from './theme';

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: COLORS.bg,
    primary: COLORS.primary,
  },
};

if (__DEV__) {
  DevSettings.addMenuItem('Reset Skittle (demo data)', () =>
    useStore.getState().resetDemo(),
  );
}

const App = () => {
  const [hydrated, setHydrated] = useState(false);
  const [splash, setSplash] = useState(true);
  const done = useCallback(() => setSplash(false), []);

  // Wait for saved data to load. Check right away too, in case loading
  // finished before we subscribed, and never wait more than 2.5 s.
  useEffect(() => {
    const unsub = useStore.persist.onFinishHydration(() => setHydrated(true));
    if (useStore.persist.hasHydrated()) {
      setHydrated(true);
    }
    const t = setTimeout(() => setHydrated(true), 2500);
    return () => {
      unsub();
      clearTimeout(t);
    };
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
        {hydrated ? (
          <NavigationContainer theme={navTheme}>
            <AppNavigator />
          </NavigationContainer>
        ) : null}
        {splash ? <LaunchScreen onDone={done} /> : null}
      </View>
    </SafeAreaProvider>
  );
};

export default App;
