/**
 * 番茄钟页面 — 圆环计时器 + 今日专注统计
 */
import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../theme/ThemeContext';
import { PomodoroTimer } from '../components/PomodoroTimer';
import { pomodoroRepository } from '../storage/pomodoroRepository';
import { formatDurationCN } from '../utils/helpers';
import { POMODORO_CONFIG } from '../utils/constants';

export const PomodoroScreen = ({ navigation }) => {
  const { colors, typography, spacing, radius } = useTheme();
  const [todayStats, setTodayStats] = useState({ totalMinutes: 0, count: 0 });

  const loadStats = useCallback(async () => {
    try {
      const stats = await pomodoroRepository.getTodayStats();
      setTodayStats(stats);
    } catch (e) {
      console.warn('Pomodoro loadStats error:', e);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    loadStats();
  }, [loadStats]));

  const handleComplete = useCallback(async ({ mode, durationMinutes }) => {
    try {
      await pomodoroRepository.addLog({
        startedAt: Date.now() - durationMinutes * 60 * 1000,
        durationMinutes,
        type: mode,
      });
      await loadStats();
    } catch (e) {
      console.warn('记录番茄钟失败:', e);
    }
  }, [loadStats]);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      {/* 标题 */}
      <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: spacing.sm }}>
        <Text style={{ ...typography.h2, color: colors.text }}>专注时钟</Text>
        <Text style={{ ...typography.caption, color: colors.textTertiary, marginTop: 4 }}>
          专注 {POMODORO_CONFIG.focusDuration} 分钟 · 休息 {POMODORO_CONFIG.breakDuration} 分钟
        </Text>
      </View>

      {/* 计时器 */}
      <PomodoroTimer
        colors={colors}
        typography={typography}
        spacing={spacing}
        radius={radius}
        onComplete={handleComplete}
      />

      {/* 今日专注统计 */}
      <View style={[styles.statsCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: radius.lg }]}>
        <Text style={{ ...typography.title, color: colors.text, marginBottom: spacing.md }}>
          今日专注
        </Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={{ ...typography.h2, color: colors.warning, fontWeight: '700' }}>
              {formatDurationCN(todayStats.totalMinutes)}
            </Text>
            <Text style={{ ...typography.caption, color: colors.textTertiary, marginTop: 4 }}>
              专注时长
            </Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.divider }]} />
          <View style={styles.statItem}>
            <Text style={{ ...typography.h2, color: colors.accent, fontWeight: '700' }}>
              {todayStats.count}
            </Text>
            <Text style={{ ...typography.caption, color: colors.textTertiary, marginTop: 4 }}>
              专注次数
            </Text>
          </View>
        </View>
      </View>

      {/* 说明 */}
      <View style={{ paddingHorizontal: spacing.lg, marginTop: spacing.md }}>
        <Text style={{ ...typography.caption, color: colors.textTertiary, textAlign: 'center' }}>
          专注结束后自动记录日志，在首页可查看今日专注统计
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  statsCard: {
    borderWidth: 1,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 24,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  divider: {
    width: 1,
    height: 40,
  },
});
