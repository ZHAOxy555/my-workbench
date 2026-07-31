/**
 * 补录历史数据 — 选择日期 + 学科 + 录入数据
 */
import React, { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, Pressable, TextInput, Alert, StyleSheet, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../theme/ThemeContext';
import { studyRepository } from '../storage/studyRepository';
import { SUBJECTS, PRESET_TAGS, getSubjectName, getSubjectColor } from '../utils/constants';
import { getTodayStr, getLastNDays } from '../utils/helpers';

export const BatchEntryScreen = ({ navigation }) => {
  const { colors, typography, spacing, radius } = useTheme();
  const [selectedDate, setSelectedDate] = useState(getTodayStr());
  const [selectedSubject, setSelectedSubject] = useState(SUBJECTS[0].key);
  const [questionCount, setQuestionCount] = useState('');
  const [correctCount, setCorrectCount] = useState('');
  const [duration, setDuration] = useState('');
  const [selectedTag, setSelectedTag] = useState(null);

  // 快捷日期选择
  const quickDates = getLastNDays(7).reverse();

  const handleSubmit = useCallback(() => {
    const q = parseInt(questionCount) || 0;
    const c = parseInt(correctCount) || 0;
    const d = parseInt(duration) || 0;

    if (!selectedDate) {
      Alert.alert('提示', '请选择日期');
      return;
    }
    if (q <= 0) {
      Alert.alert('提示', '请输入做题数量');
      return;
    }
    if (c > q) {
      Alert.alert('提示', '正确数量不能大于做题数量');
      return;
    }
    if (d <= 0) {
      Alert.alert('提示', '请输入用时（分钟）');
      return;
    }

    Alert.alert(
      '确认补录',
      `日期：${selectedDate}\n学科：${getSubjectName(selectedSubject)}\n做题：${q}题  正确：${c}题  用时：${d}分钟`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确认',
          onPress: async () => {
            try {
              await studyRepository.addRecord({
                subject: selectedSubject,
                questionCount: q,
                correctCount: c,
                durationMinutes: d,
                knowledgeTag: selectedTag,
                recordDate: selectedDate,
              });
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              Alert.alert('成功', '数据已补录', [
                { text: '好的', onPress: () => navigation.goBack() },
              ]);
            } catch (e) {
              Alert.alert('失败', e.message);
            }
          },
        },
      ]
    );
  }, [selectedDate, selectedSubject, questionCount, correctCount, duration, selectedTag, navigation]);

  const subjectColor = getSubjectColor(selectedSubject);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {/* 标题 */}
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()} hitSlop={12}>
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </Pressable>
          <Text style={{ ...typography.h3, color: colors.text, marginLeft: 8 }}>补录历史数据</Text>
        </View>

        {/* 日期选择 */}
        <Text style={{ ...typography.caption, color: colors.textSecondary, marginBottom: spacing.sm, marginTop: spacing.lg }}>
          选择日期
        </Text>
        <View style={styles.dateScroll}>
          {quickDates.map(date => {
            const isActive = date === selectedDate;
            return (
              <Pressable
                key={date}
                onPress={() => setSelectedDate(date)}
                style={[
                  styles.dateChip,
                  {
                    backgroundColor: isActive ? colors.accent : colors.card,
                    borderColor: isActive ? colors.accent : colors.border,
                    borderRadius: radius.sm,
                  },
                ]}
              >
                <Text style={{
                  ...typography.caption,
                  color: isActive ? '#fff' : colors.textSecondary,
                  fontWeight: isActive ? '600' : '400',
                }}>
                  {date.slice(5)}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {/* 自定义日期输入 */}
        <TextInput
          value={selectedDate}
          onChangeText={setSelectedDate}
          placeholder="YYYY-MM-DD"
          style={[styles.dateInput, {
            color: colors.text,
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderRadius: radius.md,
          }]}
        />

        {/* 学科选择 */}
        <Text style={{ ...typography.caption, color: colors.textSecondary, marginBottom: spacing.sm, marginTop: spacing.lg }}>
          选择学科
        </Text>
        <View style={styles.subjectRow}>
          {SUBJECTS.map(subject => {
            const isActive = selectedSubject === subject.key;
            return (
              <Pressable
                key={subject.key}
                onPress={() => {
                  setSelectedSubject(subject.key);
                  setSelectedTag(null);
                }}
                style={[
                  styles.subjectChip,
                  {
                    backgroundColor: isActive ? subject.color + '18' : colors.card,
                    borderColor: isActive ? subject.color : colors.border,
                    borderRadius: radius.sm,
                  },
                ]}
              >
                <Text style={{
                  ...typography.caption,
                  color: isActive ? subject.color : colors.textSecondary,
                  fontWeight: isActive ? '600' : '400',
                }}>
                  {subject.short}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* 做题数量 */}
        <FormInput label="做题数量" value={questionCount} onChangeText={setQuestionCount} placeholder="如 20" keyboardType="numeric" colors={colors} typography={typography} spacing={spacing} radius={radius} />
        <FormInput label="正确数量" value={correctCount} onChangeText={setCorrectCount} placeholder={`0 ~ ${questionCount || '?'}`} keyboardType="numeric" colors={colors} typography={typography} spacing={spacing} radius={radius} />
        <FormInput label="用时（分钟）" value={duration} onChangeText={setDuration} placeholder="如 15" keyboardType="numeric" colors={colors} typography={typography} spacing={spacing} radius={radius} />

        {/* 知识点标签 */}
        <Text style={{ ...typography.caption, color: colors.textSecondary, marginBottom: spacing.sm, marginTop: spacing.md }}>
          知识点标签（可选）
        </Text>
        <View style={styles.tagWrap}>
          {(PRESET_TAGS[selectedSubject] || []).map(tag => {
            const isActive = selectedTag === tag;
            return (
              <Pressable
                key={tag}
                onPress={() => setSelectedTag(isActive ? null : tag)}
                style={[
                  styles.tag,
                  {
                    backgroundColor: isActive ? subjectColor : colors.card,
                    borderColor: isActive ? subjectColor : colors.border,
                    borderRadius: radius.sm,
                  },
                ]}
              >
                <Text style={{
                  ...typography.caption,
                  color: isActive ? '#fff' : colors.textSecondary,
                  fontWeight: isActive ? '600' : '400',
                }}>
                  {tag}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* 提交按钮 */}
        <Pressable
          onPress={handleSubmit}
          style={[styles.submitBtn, { backgroundColor: colors.accent, borderRadius: radius.md }]}
        >
          <Ionicons name="checkmark-circle" size={20} color="#fff" />
          <Text style={{ ...typography.button, color: '#fff', marginLeft: 6 }}>确认补录</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const FormInput = ({ label, value, onChangeText, placeholder, keyboardType, colors, typography, spacing, radius }) => (
  <View style={{ marginBottom: spacing.md, marginTop: spacing.sm }}>
    <Text style={{ ...typography.caption, color: colors.textSecondary, marginBottom: spacing.sm }}>
      {label}
    </Text>
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={colors.textTertiary}
      keyboardType={keyboardType}
      style={{
        ...typography.body,
        color: colors.text,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.md,
        paddingHorizontal: 14,
        paddingVertical: 12,
      }}
    />
  </View>
);

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateScroll: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  dateChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
  },
  dateInput: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
  },
  subjectRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  subjectChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
  },
  tagWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
  },
});
