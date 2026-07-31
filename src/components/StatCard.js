/**
 * 统计卡片 — 展示单个统计指标
 * 支持标题、数值、单位、趋势指示器
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { getTrendArrow } from '../utils/helpers';

export const StatCard = ({
  label,
  value,
  unit,
  color,
  trend,
  colors,
  typography,
  spacing,
  radius,
  style,
}) => (
  <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: radius.md, padding: spacing.md }, style]}>
    <Text style={{ ...typography.caption, color: colors.textTertiary, marginBottom: 4 }}>
      {label}
    </Text>
    <View style={styles.valueRow}>
      <Text style={{ ...typography.h3, color: color || colors.text, fontWeight: '700' }}>
        {value}
      </Text>
      {unit && (
        <Text style={{ ...typography.caption, color: colors.textTertiary, marginLeft: 2 }}>
          {unit}
        </Text>
      )}
    </View>
    {trend && (
      <View style={styles.trendRow}>
        <Text style={{
          ...typography.micro,
          color: trend.direction === 'up' ? colors.success : trend.direction === 'down' ? colors.danger : colors.textTertiary,
        }}>
          {getTrendArrow(trend.direction)} {trend.diff}{trend.unit || ''}
          {trend.direction !== 'flat' && ` (${trend.percent}%)`}
        </Text>
      </View>
    )}
  </View>
);

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    flex: 1,
    minWidth: 0,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  trendRow: {
    marginTop: 4,
  },
});
