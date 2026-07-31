/**
 * 仪表盘页面 — 首页
 * 问候语 + 今日总览 + 学科速览 + 快捷操作 + 专注统计
 */
import React, { useState, useCallback } from 'react';
import { ScrollView, View, Text, RefreshControl, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { GreetingHeader } from '../components/GreetingHeader';
import { TodayOverviewCard } from '../components/TodayOverviewCard';
import { SubjectQuickView } from '../components/SubjectQuickView';
import { QuickActionBar } from '../components/QuickActionBar';
import { studyRepository } from '../storage/studyRepository';
import { settingsRepository } from '../storage/settingsRepository';
import { pomodoroRepository } from '../storage/pomodoroRepository';
import { formatDuration } from '../utils/helpers';

export const DashboardScreen = ({ navigation }) => {
  const { colors, typography, spacing, radius } = useTheme();
  const [todayStats, setTodayStats] = useState({ totalQuestions: 0, totalCorrect: 0, totalDuration: 0 });
  const [allStats, setAllStats] = useState({});
  const [dailyGoals, setDailyGoals] = useState({});
  const [pomodoroStats, setPomodoroStats] = useState({ totalMinutes: 0, count: 0 });
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [today, all, goals, pomo] = await Promise.all([
        studyRepository.getTodayTotalStats(),
        studyRepository.getAllSubjectsStats(),
        settingsRepository.getDailyGoals(),
        pomodoroRepository.getTodayStats(),
      ]);
      setTodayStats(today);
      setAllStats(all);
      setDailyGoals(goals);
      setPomodoroStats(pomo);
    } catch (e) {
      console.warn('Dashboard loadData error:', e);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    loadData();
  }, [loadData]));

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingVertical: spacing.lg, paddingBottom: 100 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.accent} />}
    >
      <GreetingHeader colors={colors} typography={typography} spacing={spacing} />

      <View style={{ height: spacing.lg }} />

      {/* 今日总览 */}
      <TodayOverviewCard
        todayStats={todayStats}
        dailyGoals={dailyGoals}
        colors={colors}
        typography={typography}
        spacing={spacing}
        radius={radius}
      />

      <View style={{ height: spacing.lg }} />

      {/* 学科速览 */}
      <SubjectQuickView
        stats={allStats}
        colors={colors}
        typography={typography}
        spacing={spacing}
        radius={radius}
        onPress={(subjectKey) => navigation.navigate('StudyWorkbench', { subject: subjectKey })}
      />

      <View style={{ height: spacing.lg }} />

      {/* 快捷操作 */}
      <QuickActionBar
        colors={colors}
        typography={typography}
        spacing={spacing}
        radius={radius}
        onRecord={() => navigation.navigate('StudyWorkbench')}
        onData={() => navigation.navigate('DataDashboard')}
        onPomodoro={() => navigation.navigate('Pomodoro')}
      />

      {/* 今日专注统计 */}
      <View style={[styles.focusCard, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: radius.lg }]}>
        <View style={styles.focusHeader}>
          <Ionicons name="timer-outline" size={20} color={colors.warning} />
          <Text style={{ ...typography.bodyStrong, color: colors.text, marginLeft: 8 }}>
            今日专注
          </Text>
        </View>
        <View style={styles.focusBody}>
          <View style={styles.focusStat}>
            <Text style={{ ...typography.h3, color: colors.warning, fontWeight: '700' }}>
              {formatDuration(pomodoroStats.totalMinutes)}
            </Text>
            <Text style={{ ...typography.caption, color: colors.textTertiary }}>专注时长</Text>
          </View>
          <View style={[styles.focusDivider, { backgroundColor: colors.divider }]} />
          <View style={styles.focusStat}>
            <Text style={{ ...typography.h3, color: colors.accent, fontWeight: '700' }}>
              {pomodoroStats.count}
            </Text>
            <Text style={{ ...typography.caption, color: colors.textTertiary }}>专注次数</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  focusCard: {
    borderWidth: 1,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 16,
  },
  focusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  focusBody: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  focusStat: {
    alignItems: 'center',
  },
  focusDivider: {
    width: 1,
    height: 36,
  },
});
