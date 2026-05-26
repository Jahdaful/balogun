import React, { useEffect } from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Text, View, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { AuthProvider, useAuth } from './src/hooks/useAuth';
import { registerForPushNotifications } from './src/hooks/useNotifications';
import { C } from './src/theme';

import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import AlertsScreen from './src/screens/AlertsScreen';
import AlertDetailScreen from './src/screens/AlertDetailScreen';
import ScanScreen from './src/screens/ScanScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const NAV_THEME = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: C.bgBase, card: C.bgSurface, text: C.textPrimary, border: C.border }
};

const SCREEN_OPTIONS = {
  headerStyle: { backgroundColor: C.bgSurface },
  headerTintColor: C.accent,
  headerTitleStyle: { fontFamily: 'monospace', fontSize: 14, letterSpacing: 2, fontWeight: '700' }
};

function TabIcon({ label, focused }) {
  const icons = { HOME: '⬡', ALERTS: '◈', SCAN: '◉', SETTINGS: '⚙' };
  return <Text style={{ fontSize: 20, color: focused ? C.accent : C.textMuted }}>{icons[label] || '○'}</Text>;
}

function AlertsStack() {
  return (
    <Stack.Navigator screenOptions={SCREEN_OPTIONS}>
      <Stack.Screen name="AlertsList" component={AlertsScreen} options={{ title: 'ALERTS' }} />
      <Stack.Screen name="AlertDetail" component={AlertDetailScreen} options={{ title: 'ALERT DETAIL' }} />
    </Stack.Navigator>
  );
}

function HomeStack() {
  return (
    <Stack.Navigator screenOptions={SCREEN_OPTIONS}>
      <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'BALOGUN' }} />
      <Stack.Screen name="AlertDetail" component={AlertDetailScreen} options={{ title: 'ALERT DETAIL' }} />
      <Stack.Screen name="Incidents" component={HomeScreen} options={{ title: 'INCIDENTS' }} />
    </Stack.Navigator>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...SCREEN_OPTIONS,
        headerShown: false,
        tabBarStyle: { backgroundColor: C.bgSurface, borderTopColor: C.border, borderTopWidth: 1, height: 70, paddingBottom: 10 },
        tabBarActiveTintColor: C.accent,
        tabBarInactiveTintColor: C.textMuted,
        tabBarLabelStyle: { fontFamily: 'monospace', fontSize: 9, letterSpacing: 1 },
        tabBarIcon: ({ focused }) => <TabIcon label={route.name.toUpperCase()} focused={focused} />
      })}
    >
      <Tab.Screen name="Home" component={HomeStack} />
      <Tab.Screen name="Alerts" component={AlertsStack} />
      <Tab.Screen name="Scan" component={ScanScreen} options={{ headerShown: true, title: 'SCAN CENTER', ...SCREEN_OPTIONS }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ headerShown: true, title: 'SETTINGS', ...SCREEN_OPTIONS }} />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const { isAuthenticated, initialized, initialize } = useAuth();

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (isAuthenticated) {
      registerForPushNotifications().catch(() => {});
    }
  }, [isAuthenticated]);

  if (!initialized) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bgBase, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={C.accent} size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer theme={NAV_THEME}>
      <StatusBar style="light" backgroundColor={C.bgBase} />
      {isAuthenticated ? <MainTabs /> : (
        <Stack.Navigator screenOptions={{ ...SCREEN_OPTIONS, headerShown: false }}>
          <Stack.Screen name="Login" component={LoginScreen} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
