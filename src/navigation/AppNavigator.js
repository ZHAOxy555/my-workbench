/**
 * 应用导航 — 底部 4 Tab + 堆栈导航（番茄钟/补录）
 */
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';

import { DashboardScreen } from '../screens/DashboardScreen';
import { StudyWorkbenchScreen } from '../screens/StudyWorkbenchScreen';
import { DataDashboardScreen } from '../screens/DataDashboardScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { PomodoroScreen } from '../screens/PomodoroScreen';
import { BatchEntryScreen } from '../screens/BatchEntryScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// 底部 Tab 图标映射
const TAB_ICONS = {
  Dashboard: { outline: 'grid-outline',        filled: 'grid' },
  StudyWorkbench: { outline: 'book-outline',   filled: 'book' },
  DataDashboard: { outline: 'stats-chart-outline', filled: 'stats-chart' },
  Profile: { outline: 'person-outline',        filled: 'person' },
};

const TAB_LABELS = {
  Dashboard: '仪表盘',
  StudyWorkbench: '行测工作台',
  DataDashboard: '数据看板',
  Profile: '我的',
};

// 主 Tab 导航
function MainTabs() {
  const { colors, typography } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          const icons = TAB_ICONS[route.name];
          return <Ionicons name={focused ? icons.filled : icons.outline} size={22} color={color} />;
        },
        tabBarLabel: TAB_LABELS[route.name] || route.name,
        tabBarActiveTintColor: colors.tabBarActive,
        tabBarInactiveTintColor: colors.tabBarInactive,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 6,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="StudyWorkbench" component={StudyWorkbenchScreen} />
      <Tab.Screen name="DataDashboard" component={DataDashboardScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

// 根堆栈导航
export const AppNavigator = () => {
  const { colors } = useTheme();

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen
          name="Pomodoro"
          component={PomodoroScreen}
          options={{
            headerShown: true,
            headerTitle: '专注时钟',
            headerTintColor: colors.text,
            headerStyle: { backgroundColor: colors.background },
            headerShadowVisible: false,
            headerBackTitleVisible: false,
          }}
        />
        <Stack.Screen
          name="BatchEntry"
          component={BatchEntryScreen}
          options={{
            headerShown: false,
            presentation: 'modal',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
