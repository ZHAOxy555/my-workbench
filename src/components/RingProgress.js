/**
 * 环形进度条 — 使用 react-native-svg + Reanimated 动画
 * 用于正确率展示、目标完成度等
 */
import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, { useSharedValue, useAnimatedProps, withTiming, Easing } from 'react-native-reanimated';

const ReanimatedCircle = Animated.createAnimatedComponent(Circle);

export const RingProgress = ({
  size = 80,
  strokeWidth = 8,
  progress = 0,          // 0-100
  color = '#4FACFE',
  trackColor,
  children,
  duration = 800,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const sv = useSharedValue(0);

  useEffect(() => {
    sv.value = withTiming(progress, { duration, easing: Easing.out(Easing.cubic) });
  }, [progress, duration]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - sv.value / 100),
  }));

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        {/* 轨道 */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={trackColor || 'rgba(128,128,128,0.12)'}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* 进度 */}
        <ReanimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          animatedProps={animatedProps}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      {/* 中心内容 */}
      {children && (
        <View style={{ position: 'absolute', alignItems: 'center', justifyContent: 'center' }}>
          {children}
        </View>
      )}
    </View>
  );
};

/** 带文字的环形进度条 */
export const LabeledRingProgress = ({
  size = 80,
  strokeWidth = 8,
  progress = 0,
  color = '#4FACFE',
  trackColor,
  label,
  sublabel,
  typography,
  colors,
}) => (
  <RingProgress size={size} strokeWidth={strokeWidth} progress={progress} color={color} trackColor={trackColor}>
    <Text style={{ ...typography.h2, color }}>{progress}%</Text>
    {label && <Text style={{ ...typography.caption, color: colors.textSecondary, marginTop: 2 }}>{label}</Text>}
    {sublabel && <Text style={{ ...typography.micro, color: colors.textTertiary }}>{sublabel}</Text>}
  </RingProgress>
);
