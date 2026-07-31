/**
 * 快捷操作栏 — 悬浮式底部按钮组
 * 三个入口：记录练习 / 查看全部数据 / 专注计时
 */
import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

export const QuickActionBar = ({ colors, typography, spacing, radius, onRecord, onData, onPomodoro }) => {
  const actions = [
    { icon: 'create-outline',  label: '记录练习',   color: colors.accent,  onPress: onRecord },
    { icon: 'stats-chart',     label: '全部数据',   color: colors.success, onPress: onData },
    { icon: 'timer-outline',   label: '专注计时',   color: colors.warning, onPress: onPomodoro },
  ];

  const handlePress = (onPress) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {actions.map((action, i) => (
        <Pressable
          key={i}
          style={styles.actionBtn}
          onPress={() => handlePress(action.onPress)}
        >
          <View style={[styles.iconWrap, { backgroundColor: action.color + '18' }]}>
            <Ionicons name={action.icon} size={22} color={action.color} />
          </View>
          <Text style={{ ...typography.caption, color: colors.textSecondary, marginTop: 4 }}>
            {action.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginHorizontal: 16,
  },
  actionBtn: {
    alignItems: 'center',
    flex: 1,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
