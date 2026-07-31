/**
 * 薄弱知识点标签 — 正确率 < 55% 的知识点
 * 点击可查看详情
 */
import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getAccuracyColor } from '../utils/constants';

export const WeakPointTags = ({
  weakPoints = [],    // [{ tag, totalQuestions, totalCorrect, accuracy }]
  colors,
  typography,
  spacing,
  radius,
  onPress,
}) => {
  if (!weakPoints || weakPoints.length === 0) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="warning-outline" size={16} color={colors.danger} />
        <Text style={{ ...typography.caption, color: colors.danger, fontWeight: '600' }}>
          薄弱知识点（正确率 &lt; 55%）
        </Text>
      </View>
      <View style={styles.tagWrap}>
        {weakPoints.map((wp, i) => {
          const accColor = getAccuracyColor(wp.accuracy);
          return (
            <Pressable
              key={i}
              onPress={() => onPress?.(wp)}
              style={[styles.tag, {
                backgroundColor: accColor + '15',
                borderColor: accColor + '40',
                borderRadius: radius.sm,
              }]}
            >
              <Text style={{ ...typography.caption, color: accColor, fontWeight: '600' }}>
                {wp.tag}
              </Text>
              <Text style={{ ...typography.micro, color: colors.textTertiary, marginLeft: 4 }}>
                {wp.accuracy}% · {wp.totalQuestions}题
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 8,
  },
  tagWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
  },
});
