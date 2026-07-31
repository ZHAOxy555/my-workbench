/**
 * 今日总览卡片 — 仪表盘核心卡片
 * 显示：今日学习时长、做题量、正确率、目标完成进度
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { RingProgress } from './RingProgress';
import { StatCard } from './StatCard';
import { calculateAccuracy, formatDuration, calculateProgress } from '../utils/helpers';
import { getAccuracyColor, getTotalGoal } from '../utils/constants';

export const TodayOverviewCard = ({
  todayStats,         // { totalQuestions, totalCorrect, totalDuration }
  dailyGoals,         // { verbal: 20, ... }
  colors,
  typography,
  spacing,
  radius,
}) => {
  const accuracy = calculateAccuracy(todayStats.totalCorrect, todayStats.totalQuestions);
  const accColor = getAccuracyColor(accuracy);
  const totalGoal = getTotalGoal(dailyGoals);
  const progress = calculateProgress(todayStats.totalQuestions, totalGoal);

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: radius.lg }]}>
      {/* 标题 */}
      <View style={styles.header}>
        <Text style={{ ...typography.title, color: colors.text }}>今日总览</Text>
        <Text style={{ ...typography.caption, color: colors.textTertiary }}>
          目标 {totalGoal} 题
        </Text>
      </View>

      {/* 正确率环形 + 关键数据 */}
      <View style={styles.body}>
        {/* 左侧环形正确率 */}
        <RingProgress
          size={100}
          strokeWidth={10}
          progress={accuracy}
          color={accColor}
          trackColor={colors.chartTrack}
        >
          <Text style={{ ...typography.h2, color: accColor, fontWeight: '700' }}>{accuracy}%</Text>
          <Text style={{ ...typography.micro, color: colors.textTertiary, marginTop: 2 }}>正确率</Text>
        </RingProgress>

        {/* 右侧统计 */}
        <View style={styles.statsCol}>
          <View style={styles.statRow}>
            <Text style={{ ...typography.caption, color: colors.textSecondary }}>做题量</Text>
            <Text style={{ ...typography.bodyStrong, color: colors.text }}>
              {todayStats.totalQuestions} 题
            </Text>
          </View>
          <View style={[styles.statRow, { borderTopColor: colors.divider, borderTopWidth: 1, paddingTop: 8, marginTop: 8 }]}>
            <Text style={{ ...typography.caption, color: colors.textSecondary }}>学习时长</Text>
            <Text style={{ ...typography.bodyStrong, color: colors.text }}>
              {formatDuration(todayStats.totalDuration)}
            </Text>
          </View>
          <View style={[styles.statRow, { borderTopColor: colors.divider, borderTopWidth: 1, paddingTop: 8, marginTop: 8 }]}>
            <Text style={{ ...typography.caption, color: colors.textSecondary }}>完成进度</Text>
            <Text style={{ ...typography.bodyStrong, color: progress >= 100 ? colors.success : colors.accent }}>
              {progress}%
            </Text>
          </View>
        </View>
      </View>

      {/* 目标进度条 */}
      <View style={[styles.progressTrack, { backgroundColor: colors.chartTrack }]}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${Math.min(100, progress)}%`,
              backgroundColor: progress >= 100 ? colors.success : colors.accent,
            },
          ]}
        />
      </View>
      <Text style={{ ...typography.micro, color: colors.textTertiary, marginTop: 4, textAlign: 'center' }}>
        {progress >= 100 ? '🎉 今日目标已完成！' : `已完成 ${todayStats.totalQuestions} / ${totalGoal} 题`}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    padding: 16,
    marginHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  body: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
    marginBottom: 16,
  },
  statsCol: {
    flex: 1,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressTrack: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
});
