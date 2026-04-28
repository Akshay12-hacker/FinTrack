// src/navigation/index.tsx
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { LinearGradient } from 'expo-linear-gradient';

import { Colors, Fonts } from '../theme';

// Screens
import SplashScreen from '../screens/SplashScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import DashboardScreen from '../screens/DashboardScreen';
import IncomeScreen from '../screens/IncomeScreen';
import ExpenseScreen from '../screens/ExpenseScreen';
import HistoryScreen from '../screens/HistoryScreen';
import AssetsScreen from '../screens/AssetsScreen';
import LiabilitiesScreen from '../screens/LiabilitiesScreen';
import IncomeSheetScreen from '../screens/IncomeSheetScreen';
import BalanceSheetScreen from '../screens/BalanceSheetScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// ─── Custom Tab Bar ────────────────────────────────────────────────────────────
function CustomTabBar({ state, descriptors, navigation }: any) {
  const tabs = [
    { name: 'Dashboard', icon: '🏠', label: 'Home' },
    { name: 'Income', icon: '📈', label: 'Income' },
    null, // FAB placeholder
    { name: 'Expense', icon: '📉', label: 'Expense' },
    { name: 'History', icon: '🗂️', label: 'History' },
  ];

  return (
    <View style={tabStyles.bar}>
      {tabs.map((tab, idx) => {
        if (!tab) {
          // FAB
          return (
            <TouchableOpacity
              key="fab"
              style={tabStyles.fabWrap}
              onPress={() => navigation.navigate('Expense')}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={['#a78bfa', '#f472b6']}
                style={tabStyles.fab}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Text style={tabStyles.fabText}>+</Text>
              </LinearGradient>
            </TouchableOpacity>
          );
        }

        const routeIdx = state.routes.findIndex((r: any) => r.name === tab.name);
        const isFocused = state.index === routeIdx;

        return (
          <TouchableOpacity
            key={tab.name}
            style={tabStyles.tabItem}
            onPress={() => navigation.navigate(tab.name)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                tabStyles.tabIcon,
                isFocused && tabStyles.tabIconActive,
              ]}
            >
              {tab.icon}
            </Text>
            <Text
              style={[
                tabStyles.tabLabel,
                isFocused && tabStyles.tabLabelActive,
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// ─── Bottom Tabs ──────────────────────────────────────────────────────────────
function AppTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Income" component={IncomeScreen} />
      <Tab.Screen name="Expense" component={ExpenseScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
    </Tab.Navigator>
  );
}

// ─── Dark Nav Theme ────────────────────────────────────────────────────────────
const darkTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: Colors.bg,
    card: Colors.surface,
    text: Colors.text,
    border: Colors.border,
    primary: Colors.accent,
  },
};

// ─── Root Navigator ────────────────────────────────────────────────────────────
export default function AppNavigator() {
  return (
    <NavigationContainer theme={darkTheme}>
      <Stack.Navigator
        screenOptions={{ headerShown: false, animation: 'fade_from_bottom' }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="App" component={AppTabs} />
        <Stack.Screen
          name="Assets"
          component={AssetsScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="Liabilities"
          component={LiabilitiesScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="IncomeSheet"
          component={IncomeSheetScreen}
          options={{ animation: 'slide_from_right' }}
        />
        <Stack.Screen
          name="BalanceSheet"
          component={BalanceSheetScreen}
          options={{ animation: 'slide_from_right' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const tabStyles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingBottom: 24,
    paddingTop: 8,
    alignItems: 'flex-end',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  tabIcon: {
    fontSize: 22,
    opacity: 0.45,
  },
  tabIconActive: {
    opacity: 1,
  },
  tabLabel: {
    fontSize: 9,
    color: Colors.muted,
    ...Fonts.semibold,
  },
  tabLabelActive: {
    color: Colors.accent,
  },
  fabWrap: {
    flex: 1,
    alignItems: 'center',
    marginTop: -22,
  },
  fab: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: Colors.bg,
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  fabText: {
    fontSize: 28,
    color: '#fff',
    ...Fonts.bold,
    lineHeight: 32,
  },
});
