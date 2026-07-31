/**
 * 空状态占位组件
 */
import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const EmptyState = ({ icon = 'document-text-outline', title = '暂无数据', subtitle, colors, typography, spacing }) => (
  <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: spacing?.xxxl || 48 }}>
    <Ionicons name={icon} size={56} color={colors.textTertiary} style={{ opacity: 0.4 }} />
    <Text style={{ ...typography.bodyStrong, color: colors.textSecondary, marginTop: 12 }}>
      {title}
    </Text>
    {subtitle && (
      <Text style={{ ...typography.caption, color: colors.textTertiary, marginTop: 4, textAlign: 'center' }}>
        {subtitle}
      </Text>
    )}
  </View>
);
