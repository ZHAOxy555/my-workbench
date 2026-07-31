/**
 * 学科速览 — 横向滚动的五学科卡片
 * 每张卡片显示学科名 + 当前正确率（颜色标识）
 */
import React from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SUBJECTS, getAccuracyColor } from '../utils/constants';
import { calculateAccuracy } from '../utils/helpers';

export const SubjectQuickView = ({
  stats = {},          // { verbal: { totalQuestions, totalCorrect }, ... }
  colors,
  typography,
  spacing,
  radius,
  onPress,
}) => (
  <View style={{ marginBottom: spacing.md }}>
    <Text style={{ ...typography.bodyStrong, color: colors.text, marginBottom: spacing.sm, paddingHorizontal: spacing.lg }}>
      学科速览
    </Text>
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.md }}
    >
      {SUBJECTS.map(subject => {
        const s = stats[subject.key] || { totalQuestions: 0, totalCorrect: 0 };
        const accuracy = calculateAccuracy(s.totalCorrect, s.totalQuestions);
        const accColor = getAccuracyColor(accuracy);
        const hasData = s.totalQuestions > 0;

        return (
          <Pressable
            key={subject.key}
            onPress={() => onPress?.(subject.key)}
            style={[styles.card, {
              backgroundColor: colors.card,
              borderColor: subject.color + '30',
              borderRadius: radius.md,
            }]}
          >
            {/* 顶部色条 */}
            <View style={[styles.topBar, { backgroundColor: subject.color }]} />

            <View style={{ padding: 12, alignItems: 'center', minWidth: 72 }}>
              <Ionicons name={subject.icon} size={20} color={subject.color} />
              <Text style={{ ...typography.caption, color: colors.text, marginTop: 4, fontWeight: '600' }}>
                {subject.short}
              </Text>
              <Text style={{ ...typography.h3, color: hasData ? accColor : colors.textTertiary, marginTop: 4, fontWeight: '700' }}>
                {hasData ? `${accuracy}%` : '--'}
              </Text>
              <Text style={{ ...typography.micro, color: colors.textTertiary }}>
                {hasData ? `${s.totalQuestions}题` : '暂无'}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  </View>
);

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  topBar: {
    height: 3,
    width: '100%',
  },
});
