/**
 * 番茄钟计时器 — 圆环倒计时 + 暂停/继续/重置/跳过
 * 专注 25 分钟 / 休息 5 分钟
 */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { RingProgress } from './RingProgress';
import { POMODORO_CONFIG } from '../utils/constants';

export const PomodoroTimer = ({ colors, typography, spacing, radius, onComplete }) => {
  const [mode, setMode] = useState('focus');  // 'focus' | 'break'
  const [secondsLeft, setSecondsLeft] = useState(POMODORO_CONFIG.focusDuration * 60);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef(null);
  const completedRef = useRef(false);

  const totalSeconds = (mode === 'focus' ? POMODORO_CONFIG.focusDuration : POMODORO_CONFIG.breakDuration) * 60;
  const progress = ((totalSeconds - secondsLeft) / totalSeconds) * 100;

  // 计时逻辑
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft(prev => {
          if (prev <= 1) {
            // 计时完成
            clearInterval(intervalRef.current);
            setIsRunning(false);
            if (!completedRef.current) {
              completedRef.current = true;
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              onComplete?.({ mode, durationMinutes: totalSeconds / 60 });
            }
            // 切换模式
            const newMode = mode === 'focus' ? 'break' : 'focus';
            setMode(newMode);
            completedRef.current = false;
            return (newMode === 'focus' ? POMODORO_CONFIG.focusDuration : POMODORO_CONFIG.breakDuration) * 60;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, mode]);

  const handleStartPause = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsRunning(prev => !prev);
  }, []);

  const handleReset = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setIsRunning(false);
    setSecondsLeft(totalSeconds);
  }, [totalSeconds]);

  const handleSkip = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsRunning(false);
    const newMode = mode === 'focus' ? 'break' : 'focus';
    setMode(newMode);
    setSecondsLeft((newMode === 'focus' ? POMODORO_CONFIG.focusDuration : POMODORO_CONFIG.breakDuration) * 60);
  }, [mode]);

  // 格式化时间
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const timeStr = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const timerColor = mode === 'focus' ? colors.accent : colors.success;

  return (
    <View style={styles.container}>
      {/* 模式标签 */}
      <View style={[styles.modeBadge, { backgroundColor: timerColor + '18' }]}>
        <Ionicons name={mode === 'focus' ? 'brain' : 'cafe-outline'} size={16} color={timerColor} />
        <Text style={{ ...typography.caption, color: timerColor, marginLeft: 4, fontWeight: '600' }}>
          {mode === 'focus' ? '专注模式' : '休息模式'}
        </Text>
      </View>

      {/* 计时圆环 */}
      <RingProgress
        size={240}
        strokeWidth={12}
        progress={progress}
        color={timerColor}
        trackColor={colors.chartTrack}
        duration={1000}
      >
        <Text style={{ ...typography.timer, color: timerColor, fontVariant: ['tabular-nums'] }}>
          {timeStr}
        </Text>
        <Text style={{ ...typography.caption, color: colors.textSecondary, marginTop: 4 }}>
          {isRunning ? '进行中...' : '已暂停'}
        </Text>
      </RingProgress>

      {/* 控制按钮 */}
      <View style={styles.controls}>
        <Pressable onPress={handleReset} style={styles.controlBtn} hitSlop={12}>
          <Ionicons name="refresh-outline" size={24} color={colors.textSecondary} />
          <Text style={{ ...typography.micro, color: colors.textTertiary, marginTop: 2 }}>重置</Text>
        </Pressable>

        <Pressable
          onPress={handleStartPause}
          style={[styles.playBtn, { backgroundColor: timerColor }]}
        >
          <Ionicons name={isRunning ? 'pause' : 'play'} size={32} color="#fff" />
        </Pressable>

        <Pressable onPress={handleSkip} style={styles.controlBtn} hitSlop={12}>
          <Ionicons name="play-skip-forward-outline" size={24} color={colors.textSecondary} />
          <Text style={{ ...typography.micro, color: colors.textTertiary, marginTop: 2 }}>跳过</Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  modeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginBottom: 24,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 32,
    marginTop: 32,
  },
  controlBtn: {
    alignItems: 'center',
  },
  playBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
