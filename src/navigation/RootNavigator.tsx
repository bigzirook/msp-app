import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, DefaultTheme, NavigationContainer, Theme as NavTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Home, MapPin, Route as RouteIcon } from 'lucide-react-native';
import React from 'react';
import { ActivityIndicator, StatusBar, View } from 'react-native';
import { useAuth } from '../auth/AuthContext';
import HomeScreen from '../screens/HomeScreen';
import LoginScreen from '../screens/LoginScreen';
import RouteScreen from '../screens/RouteScreen';
import VisitsScreen from '../screens/VisitsScreen';
import { useTheme } from '../ui/theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  const { colors, spacing } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSubtle,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.borderSubtle,
          borderTopWidth: 1,
          height: spacing(8),
          paddingTop: spacing(0.75),
          paddingBottom: spacing(1),
          elevation: 0,
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarIcon: ({ color, size }) => <Home color={color} size={size} strokeWidth={2.2} /> }}
      />
      <Tab.Screen
        name="Visits"
        component={VisitsScreen}
        options={{ tabBarIcon: ({ color, size }) => <MapPin color={color} size={size} strokeWidth={2.2} /> }}
      />
      <Tab.Screen
        name="Route"
        component={RouteScreen}
        options={{ tabBarIcon: ({ color, size }) => <RouteIcon color={color} size={size} strokeWidth={2.2} /> }}
      />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const { user, loading } = useAuth();
  const { colors, scheme } = useTheme();

  const navTheme: NavTheme = {
    ...(scheme === 'dark' ? DarkTheme : DefaultTheme),
    colors: {
      ...(scheme === 'dark' ? DarkTheme : DefaultTheme).colors,
      primary: colors.primary,
      background: colors.bg,
      card: colors.card,
      text: colors.text,
      border: colors.borderSubtle,
    },
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg }}>
        <StatusBar
          barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'}
          backgroundColor={colors.bg}
        />
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // The whole navigator swaps on auth state — no manual redirects in screens.
  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'} backgroundColor={colors.bg} />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <Stack.Screen name="Main" component={MainTabs} />
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
