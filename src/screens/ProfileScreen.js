/**
 * 我的页面 — 主题设置 / 每日目标 / 补录数据 / 导入导出 / 关于
 */
import React, { useState, useCallback } from 'react';
import { View, Text, ScrollView, Pressable, TextInput, Alert, StyleSheet, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../theme/ThemeContext';
import { settingsRepository } from '../storage/settingsRepository';
import { exportData, importData, clearAllData } from '../utils/backup';
import { SUBJECTS, DEFAULT_DAILY_GOALS } from '../utils/constants';

export const ProfileScreen = ({ navigation }) => {
  const { colors, typography, spacing, radius, mode, setMode } = useTheme();
  const [goals, setGoals] = useState(DEFAULT_DAILY_GOALS);
  const [goalsChanged, setGoalsChanged] = useState(false);

  // 加载每日目标
  React.useEffect(() => {
    (async () => {
      const saved = await settingsRepository.getDailyGoals();
      setGoals(saved);
    })();
  }, []);

  // 主题选项
  const themeOptions = [
    { key: 'dark',   label: '深色',   icon: 'moon' },
    { key: 'light',  label: '浅色',   icon: 'sunny' },
    { key: 'system', label: '跟随系统', icon: 'phone-portrait-outline' },
  ];

  const handleGoalChange = (subjectKey, value) => {
    const num = parseInt(value) || 0;
    setGoals(prev => ({ ...prev, [subjectKey]: num }));
    setGoalsChanged(true);
  };

  const handleSaveGoals = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await settingsRepository.setDailyGoals(goals);
    setGoalsChanged(false);
    Alert.alert('提示', '每日目标已保存');
  }, [goals]);

  const handleExport = useCallback(async () => {
    try {
      const result = await exportData();
      Alert.alert('导出成功', `已导出 ${result.count} 条学习记录`);
    } catch (e) {
      Alert.alert('导出失败', e.message);
    }
  }, []);

  const handleImport = useCallback(async () => {
    Alert.alert(
      '导入数据',
      '导入将追加数据，不会覆盖现有记录。是否继续？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '继续',
          onPress: async () => {
            try {
              const result = await importData();
              if (result.success) {
                Alert.alert('导入成功', `已导入 ${result.imported.studyRecords} 条学习记录`);
              } else if (result.reason !== 'cancelled') {
                Alert.alert('导入失败', '文件格式不正确');
              }
            } catch (e) {
              Alert.alert('导入失败', e.message);
            }
          },
        },
      ]
    );
  }, []);

  const handleClearData = useCallback(() => {
    Alert.alert(
      '⚠️ 清空数据',
      '此操作将删除所有学习记录和番茄钟日志，且不可恢复！是否继续？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确认清空',
          style: 'destructive',
          onPress: async () => {
            await clearAllData();
            Alert.alert('提示', '数据已清空');
          },
        },
      ]
    );
  }, []);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingVertical: spacing.lg, paddingBottom: 100 }}
    >
      {/* ====== 主题设置 ====== */}
      <Section title="外观" colors={colors} typography={typography} spacing={spacing} radius={radius}>
        <View style={styles.themeRow}>
          {themeOptions.map(opt => {
            const isActive = mode === opt.key;
            return (
              <Pressable
                key={opt.key}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setMode(opt.key);
                }}
                style={[
                  styles.themeBtn,
                  {
                    backgroundColor: isActive ? colors.accent + '18' : 'transparent',
                    borderColor: isActive ? colors.accent : colors.border,
                    borderRadius: radius.md,
                  },
                ]}
              >
                <Ionicons name={opt.icon} size={20} color={isActive ? colors.accent : colors.textSecondary} />
                <Text style={{
                  ...typography.caption,
                  color: isActive ? colors.accent : colors.textSecondary,
                  marginTop: 4,
                  fontWeight: isActive ? '600' : '400',
                }}>
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Section>

      {/* ====== 每日目标 ====== */}
      <Section title="每日目标（题量）" colors={colors} typography={typography} spacing={spacing} radius={radius}>
        {SUBJECTS.map(subject => (
          <View key={subject.key} style={styles.goalRow}>
            <View style={styles.goalLabel}>
              <View style={[styles.subjectDot, { backgroundColor: subject.color }]} />
              <Text style={{ ...typography.body, color: colors.text }}>{subject.name}</Text>
            </View>
            <View style={[styles.goalInputWrap, { borderColor: colors.border, borderRadius: radius.sm, backgroundColor: colors.background }]}>
              <TextInput
                value={String(goals[subject.key] || 0)}
                onChangeText={(v) => handleGoalChange(subject.key, v)}
                keyboardType="numeric"
                style={{ ...typography.body, color: colors.text, textAlign: 'center', minWidth: 40, paddingVertical: 6 }}
              />
              <Text style={{ ...typography.caption, color: colors.textTertiary }}>题</Text>
            </View>
          </View>
        ))}
        <Pressable
          onPress={handleSaveGoals}
          disabled={!goalsChanged}
          style={[styles.saveBtn, {
            backgroundColor: goalsChanged ? colors.accent : colors.surfaceElevated,
            borderRadius: radius.md,
            opacity: goalsChanged ? 1 : 0.5,
          }]}
        >
          <Text style={{ ...typography.button, color: goalsChanged ? '#fff' : colors.textTertiary }}>
            保存目标
          </Text>
        </Pressable>
      </Section>

      {/* ====== 数据管理 ====== */}
      <Section title="数据管理" colors={colors} typography={typography} spacing={spacing} radius={radius}>
        <MenuItem icon="calendar-outline"   label="补录历史数据"   color={colors.accent}  onPress={() => navigation.navigate('BatchEntry')} colors={colors} typography={typography} />
        <MenuItem icon="download-outline"   label="导出数据"       color={colors.success} onPress={handleExport} colors={colors} typography={typography} />
        <MenuItem icon="cloud-upload-outline" label="导入数据"     color={colors.info}    onPress={handleImport} colors={colors} typography={typography} />
        <MenuItem icon="trash-outline"      label="清空数据"       color={colors.danger}  onPress={handleClearData} colors={colors} typography={typography} />
      </Section>

      {/* ====== 关于 ====== */}
      <Section title="关于" colors={colors} typography={typography} spacing={spacing} radius={radius}>
        <View style={styles.aboutRow}>
          <Text style={{ ...typography.caption, color: colors.textSecondary }}>应用名称</Text>
          <Text style={{ ...typography.body, color: colors.text }}>我的工作台 · 行测版</Text>
        </View>
        <View style={styles.aboutRow}>
          <Text style={{ ...typography.caption, color: colors.textSecondary }}>版本</Text>
          <Text style={{ ...typography.body, color: colors.text }}>2.0.0</Text>
        </View>
        <View style={styles.aboutRow}>
          <Text style={{ ...typography.caption, color: colors.textSecondary }}>技术栈</Text>
          <Text style={{ ...typography.body, color: colors.text }}>React Native + Expo</Text>
        </View>
        <View style={styles.aboutRow}>
          <Text style={{ ...typography.caption, color: colors.textSecondary }}>数据存储</Text>
          <Text style={{ ...typography.body, color: colors.text }}>本地 SQLite</Text>
        </View>
      </Section>
    </ScrollView>
  );
};

// ====== 子组件 ======

const Section = ({ title, children, colors, typography, spacing, radius }) => (
  <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: radius.lg }]}>
    <Text style={{ ...typography.title, color: colors.text, marginBottom: spacing.md }}>{title}</Text>
    {children}
  </View>
);

const MenuItem = ({ icon, label, color, onPress, colors, typography }) => (
  <Pressable
    onPress={() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onPress();
    }}
    style={({ pressed }) => [styles.menuItem, { opacity: pressed ? 0.6 : 1 }]}
  >
    <View style={[styles.menuIcon, { backgroundColor: color + '18' }]}>
      <Ionicons name={icon} size={18} color={color} />
    </View>
    <Text style={{ ...typography.body, color: colors.text, flex: 1 }}>{label}</Text>
    <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
  </Pressable>
);

const styles = StyleSheet.create({
  section: {
    borderWidth: 1,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  themeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  themeBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderWidth: 1,
  },
  goalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  goalLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  subjectDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  goalInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 1,
    gap: 4,
  },
  saveBtn: {
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 12,
  },
  menuIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aboutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
});
