/**
 * 进度条组件 — 今日任务完成进度
 * 支持完成时的庆祝动画
 */
import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, Easing, StyleSheet } from 'react-native';
import { calculateProgress } from '../utils/helpers';

export const ProgressBar = ({
  current = 0,
  target = 0,
  label = '今日任务',
  colors,
  typography,
  spacing,
  radius,
  showText = true,
}) => {
  const progress = calculateProgress(current, target);
  const isComplete = progress >= 100 && target > 0;

  // 庆祝动画
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isComplete) {
      Animated.sequence([
        Animated.timing(opacityAnim, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1.05, friction: 4, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, friction: 4, useNativeDriver: true }),
      ]).start();
    } else {
      opacityAnim.setValue(0);
      scaleAnim.setValue(1);
    }
  }, [isComplete]);

  const barColor = isComplete ? colors.success : colors.accent;

  return (
    <View style={styles.container}>
      {showText && (
        <View style={styles.labelRow}>
          <Text style={{ ...typography.caption, color: colors.textSecondary }}>
            {label}
          </Text>
          <Text style={{ ...typography.caption, color: isComplete ? colors.success : colors.accent, fontWeight: '600' }}>
            {current} / {target} 题 · {progress}%
          </Text>
        </View>
      )}
      <View style={[styles.track, { backgroundColor: colors.chartTrack, borderRadius: radius.full }]}>
        <Animated.View
          style={[
            styles.fill,
            {
              width: `${Math.min(100, progress)}%`,
              backgroundColor: barColor,
              borderRadius: radius.full,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        />
      </View>
      {isComplete && (
        <Animated.View style={{ opacity: opacityAnim, marginTop: 4 }}>
          <Text style={{ ...typography.caption, color: colors.success, fontWeight: '600' }}>
            🎉 今日目标已完成！
          </Text>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  track: {
    height: 10,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});
