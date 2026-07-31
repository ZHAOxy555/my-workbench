/**
 * 主题上下文 - 管理深色/浅色/跟随系统三种模式
 */
import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { darkColors, lightColors } from './colors';
import { typography, spacing, radius, durations, easings } from './typography';

const THEME_KEY = '@workbench_theme_mode';

export const ThemeContext = createContext({
  colors: darkColors,
  mode: 'dark',
  setMode: () => {},
  toggle: () => {},
  typography,
  spacing,
  radius,
  durations,
  easings,
});

export const ThemeProvider = ({ children }) => {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState('dark'); // 'dark' | 'light' | 'system'

  // 初始化时读取已保存的主题偏好
  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(THEME_KEY);
        if (saved) {
          setModeState(saved);
        }
      } catch (e) {
        console.warn('读取主题设置失败', e);
      }
    })();
  }, []);

  // 设置主题模式并持久化
  const setMode = useCallback(async (newMode) => {
    setModeState(newMode);
    try {
      await AsyncStorage.setItem(THEME_KEY, newMode);
    } catch (e) {
      console.warn('保存主题设置失败', e);
    }
  }, []);

  // 快速切换深色/浅色
  const toggle = useCallback(() => {
    const current = mode === 'system' ? systemScheme : mode;
    setMode(current === 'dark' ? 'light' : 'dark');
  }, [mode, systemScheme, setMode]);

  // 计算实际生效的颜色
  const effectiveMode = mode === 'system' ? (systemScheme || 'dark') : mode;
  const colors = effectiveMode === 'dark' ? darkColors : lightColors;

  const value = {
    colors,
    mode,
    effectiveMode,
    setMode,
    toggle,
    typography,
    spacing,
    radius,
    durations,
    easings,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

// 便捷 Hook
export const useTheme = () => useContext(ThemeContext);
