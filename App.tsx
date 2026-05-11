import 'react-native-gesture-handler';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { Provider as PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';
import TopAlertBanner from './src/components/TopAlertBanner';
import { paperTheme, navigationTheme } from './src/theme/paperTheme';
import { palette } from './src/theme/tokens';
import { View } from 'react-native';

export default function App() {
  return (
    <SafeAreaProvider>
      <PaperProvider theme={paperTheme}>
        <View style={{ flex: 1, backgroundColor: palette.frost }}>
          <StatusBar style="dark" />
          <TopAlertBanner />
          <NavigationContainer theme={navigationTheme as any}>
            <AppNavigator />
          </NavigationContainer>
        </View>
      </PaperProvider>
    </SafeAreaProvider>
  );
}
