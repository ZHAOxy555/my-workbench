/**
 * 学科看板 — 单个学科的完整数据展示
 * 包含：总廓区域、今日概括、任务进度、薄弱点
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RingProgress } from './RingProgress';
import { StatCard } from './StatCard';
import { ProgressBar } from './ProgressBar';
import { WeakPointTags } from './WeakPointTags';
import { getAccuracyColor, getSubjectColor, getSubjectName } from '../utils/constants';
import {
  calculateAccuracy, formatDuration, calculateTrend, getTrendArrow,
} from '../utils/helpers';

export const SubjectBoard = ({
  subject,                 // subject key
  cumulativeStats,         // { totalQuestions, totalCorrect, totalDuration, recordCount }
  todayStats,              // { totalQuestions, totalCorrect, totalDuration }
  yesterdayStats,          // { totalQuestions, totalCorrect, totalDuration }
  maxConsecutive,          // number
  dailyGoal,               // number
  weakPoints,              // [{ tag, totalQuestions, totalCorrect, accuracy }]
  colors,
  typography,
  spacing,
  radius,
  onWeakPointPress,
}) => {
  const subjectColor = getSubjectColor(subject);
  const subjectName = getSubjectName(subject);

  // 累计正确率
  const cumulativeAcc = calculateAccuracy(cumulativeStats.totalCorrect, cumulativeStats.totalQuestions);
  const cumulativeAccColor = getAccuracyColor(cumulativeAcc);

  // 今日正确率
  const todayAcc = calculateAccuracy(todayStats.totalCorrect, todayStats.totalQuestions);
  const todayAccColor = getAccuracyColor(todayAcc);

  // 趋势对比
  const questionTrend = calculateTrend(todayStats.totalQuestions, yesterdayStats.totalQuestions);
  const accTrend = calculateTrend(todayAcc, calculateAccuracy(yesterdayStats.totalCorrect, yesterdayStats.totalQuestions));

  return (
    <View style={styles.container}>
      {/* ====== 总廓区域 ====== */}
      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: radius.lg }]}>
        <View style={styles.sectionHeader}>
          <Text style={{ ...typography.title, color: colors.text }}>{subjectName} · 总览</Text>
          <View style={[styles.badge, { backgroundColor: subjectColor + '18' }]}>
            <Text style={{ ...typography.micro, color: subjectColor, fontWeight: '600' }}>
              {cumulativeStats.recordCount || 0} 次记录
            </Text>
          </View>
        </View>

        <View style={styles.totalBody}>
          {/* 环形正确率 */}
          <RingProgress
            size={90}
            strokeWidth={8}
            progress={cumulativeAcc}
            color={cumulativeAccColor}
            trackColor={colors.chartTrack}
          >
            <Text style={{ ...typography.h3, color: cumulativeAccColor, fontWeight: '700' }}>{cumulativeAcc}%</Text>
            <Text style={{ ...typography.micro, color: colors.textTertiary }}>正确率</Text>
          </RingProgress>

          {/* 统计 */}
          <View style={styles.totalStats}>
            <View style={styles.totalStatRow}>
              <Ionicons name="layers-outline" size={16} color={colors.textTertiary} />
              <Text style={{ ...typography.caption, color: colors.textSecondary, marginLeft: 6 }}>
                累计做题
              </Text>
              <Text style={{ ...typography.bodyStrong, color: colors.text, marginLeft: 'auto' }}>
                {cumulativeStats.totalQuestions} 题
              </Text>
            </View>
            <View style={styles.totalStatRow}>
              <Ionicons name="checkmark-done-outline" size={16} color={colors.textTertiary} />
              <Text style={{ ...typography.caption, color: colors.textSecondary, marginLeft: 6 }}>
                累计正确
              </Text>
              <Text style={{ ...typography.bodyStrong, color: colors.text, marginLeft: 'auto' }}>
                {cumulativeStats.totalCorrect} 题
              </Text>
            </View>
            <View style={styles.totalStatRow}>
              <Ionicons name="trophy-outline" size={16} color={colors.textTertiary} />
              <Text style={{ ...typography.caption, color: colors.textSecondary, marginLeft: 6 }}>
                最高连续
              </Text>
              <Text style={{ ...typography.bodyStrong, color: colors.warning, marginLeft: 'auto' }}>
                {maxConsecutive} 次
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* ====== 今日概括 ====== */}
      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: radius.lg }]}>
        <Text style={{ ...typography.title, color: colors.text, marginBottom: spacing.md }}>
          今日概括
        </Text>
        <View style={styles.todayGrid}>
          <StatCard
            label="做题量"
            value={todayStats.totalQuestions}
            unit="题"
            color={colors.text}
            trend={yesterdayStats.totalQuestions > 0 ? { ...questionTrend, unit: '题' } : null}
            colors={colors}
            typography={typography}
            spacing={spacing}
            radius={radius}
          />
          <View style={{ width: spacing.sm }} />
          <StatCard
            label="正确率"
            value={todayAcc}
            unit="%"
            color={todayAccColor}
            trend={yesterdayStats.totalQuestions > 0 ? accTrend : null}
            colors={colors}
            typography={typography}
            spacing={spacing}
            radius={radius}
          />
        </View>
        <View style={styles.todayGrid}>
          <StatCard
            label="学习时长"
            value={formatDuration(todayStats.totalDuration)}
            color={colors.text}
            colors={colors}
            typography={typography}
            spacing={spacing}
            radius={radius}
          />
          <View style={{ width: spacing.sm }} />
          <StatCard
            label="较昨日"
            value={questionTrend.direction === 'flat' ? '持平' : `${getTrendArrow(questionTrend.direction)} ${questionTrend.percent}%`}
            color={questionTrend.direction === 'up' ? colors.success : questionTrend.direction === 'down' ? colors.danger : colors.textTertiary}
            colors={colors}
            typography={typography}
            spacing={spacing}
            radius={radius}
          />
        </View>
      </View>

      {/* ====== 今日任务进度 ====== */}
      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: radius.lg }]}>
        <ProgressBar
          current={todayStats.totalQuestions}
          target={dailyGoal}
          label="今日任务进度"
          colors={colors}
          typography={typography}
          spacing={spacing}
          radius={radius}
        />
      </View>

      {/* ====== 薄弱知识点 ====== */}
      {weakPoints && weakPoints.length > 0 && (
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: radius.lg }]}>
          <WeakPointTags
            weakPoints={weakPoints}
            colors={colors}
            typography={typography}
            spacing={spacing}
            radius={radius}
            onPress={onWeakPointPress}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  section: {
    borderWidth: 1,
    padding: 16,
    marginHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  totalBody: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  totalStats: {
    flex: 1,
    gap: 10,
  },
  totalStatRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  todayGrid: {
    flexDirection: 'row',
    marginBottom: 8,
  },
});
