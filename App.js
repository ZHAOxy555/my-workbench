/**
 * App 入口 — 数据库初始化 + 示例数据 + 主题 + 导航
 */
import React, { useState, useEffect } from 'react';
import { ActivityIndicator, View, Text, StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { AppNavigator } from './src/navigation/AppNavigator';
import { getDatabase } from './src/storage/database';
import { seedSampleData } from './src/utils/seedData';

function AppContent() {
  const { colors } = useTheme();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        // 1. 初始化数据库
        await getDatabase();
        // 2. 填充示例数据（首次启动）
        await seedSampleData();
        setReady(true);
      } catch (e) {
        console.error('App 初始化失败:', e);
        setReady(true); // 即使失败也继续启动
      }
    })();
  }, []);

  // 启动加载屏
  if (!ready) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <StatusBar barStyle={colors.mode === 'dark' ? 'light-content' : 'dark-content'} />
        <ActivityIndicator size="large" color={colors.accent} />
        <Text style={{ color: colors.textSecondary, marginTop: 12, fontSize: 14 }}>
          正在初始化...
        </Text>
      </View>
    );
  }

  return (
    <>
      <StatusBar
        barStyle={colors.mode === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />
      <AppNavigator />
    </>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <AppContent />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
