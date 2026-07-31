/**
 * 问候头部 — 日期 + 星期 + 个性化问候语
 */
import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getFullDateString, getGreeting } from '../utils/helpers';

export const GreetingHeader = ({ colors, typography, spacing }) => (
  <View style={{ paddingHorizontal: spacing.lg, paddingTop: spacing.sm }}>
    <Text style={{ ...typography.caption, color: colors.textTertiary, marginBottom: 2 }}>
      {getFullDateString()}
    </Text>
    <Text style={{ ...typography.h2, color: colors.text }}>
      {getGreeting()}
    </Text>
  </View>
);
