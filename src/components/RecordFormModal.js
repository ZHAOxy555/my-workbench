/**
 * 记录练习表单 — 半屏底部弹窗
 * 字段：学科（自动）、做题数、正确数、用时、知识点标签
 */
import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, TextInput, Pressable, Modal, ScrollView, StyleSheet, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { SUBJECTS, PRESET_TAGS, getSubjectName, getSubjectColor } from '../utils/constants';
import { tagRepository } from '../storage/tagRepository';

export const RecordFormModal = ({
  visible,
  subject,
  onClose,
  onSubmit,
  colors,
  typography,
  spacing,
  radius,
}) => {
  const [questionCount, setQuestionCount] = useState('');
  const [correctCount, setCorrectCount] = useState('');
  const [duration, setDuration] = useState('');
  const [selectedTag, setSelectedTag] = useState(null);
  const [customTags, setCustomTags] = useState([]);

  // 加载自定义标签
  useEffect(() => {
    if (visible && subject) {
      (async () => {
        try {
          const tags = await tagRepository.getTagsBySubject(subject);
          const presetSet = new Set(PRESET_TAGS[subject] || []);
          const custom = tags.filter(t => !presetSet.has(t.name));
          setCustomTags(custom.map(t => t.name));
        } catch (e) {
          console.warn('加载标签失败', e);
        }
      })();
    }
  }, [visible, subject]);

  // 重置表单
  useEffect(() => {
    if (visible) {
      setQuestionCount('');
      setCorrectCount('');
      setDuration('');
      setSelectedTag(null);
    }
  }, [visible]);

  const allTags = [...(PRESET_TAGS[subject] || []), ...customTags];

  const handleSubmit = useCallback(() => {
    const q = parseInt(questionCount) || 0;
    const c = parseInt(correctCount) || 0;
    const d = parseInt(duration) || 0;

    // 校验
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

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onSubmit({
      subject,
      questionCount: q,
      correctCount: c,
      durationMinutes: d,
      knowledgeTag: selectedTag,
    });
    onClose();
  }, [questionCount, correctCount, duration, selectedTag, subject, onSubmit, onClose]);

  const subjectColor = getSubjectColor(subject);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable
          style={[styles.sheet, { backgroundColor: colors.surface, borderTopLeftRadius: radius.xxl, borderTopRightRadius: radius.xxl }]}
          onPress={e => e.stopPropagation()}
        >
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 20 }}>
              {/* 拖拽指示器 */}
              <View style={styles.handle} />
              {/* 标题 */}
              <View style={styles.header}>
                <Text style={{ ...typography.h3, color: colors.text }}>记录练习</Text>
                <Pressable onPress={onClose} hitSlop={12}>
                  <Ionicons name="close" size={24} color={colors.textSecondary} />
                </Pressable>
              </View>

              {/* 学科显示 */}
              <View style={[styles.subjectChip, { backgroundColor: subjectColor + '18', borderColor: subjectColor + '40', borderRadius: radius.md }]}>
                <Ionicons name="book" size={16} color={subjectColor} />
                <Text style={{ ...typography.bodyStrong, color: subjectColor, marginLeft: 6 }}>
                  {getSubjectName(subject)}
                </Text>
              </View>

              {/* 做题数量 */}
              <InputField
                label="做题数量"
                value={questionCount}
                onChangeText={setQuestionCount}
                placeholder="如 20"
                keyboardType="numeric"
                colors={colors}
                typography={typography}
                spacing={spacing}
                radius={radius}
              />

              {/* 正确数量 */}
              <InputField
                label="正确数量"
                value={correctCount}
                onChangeText={setCorrectCount}
                placeholder={`0 ~ ${questionCount || '?'}`}
                keyboardType="numeric"
                colors={colors}
                typography={typography}
                spacing={spacing}
                radius={radius}
              />

              {/* 用时 */}
              <InputField
                label="用时（分钟）"
                value={duration}
                onChangeText={setDuration}
                placeholder="如 15"
                keyboardType="numeric"
                colors={colors}
                typography={typography}
                spacing={spacing}
                radius={radius}
              />

              {/* 知识点标签 */}
              <Text style={{ ...typography.caption, color: colors.textSecondary, marginBottom: spacing.sm, marginTop: spacing.sm }}>
                知识点标签（可选）
              </Text>
              <View style={styles.tagWrap}>
                {allTags.map(tag => {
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
                <Text style={{ ...typography.button, color: '#fff' }}>提交记录</Text>
              </Pressable>
            </ScrollView>
          </KeyboardAvoidingView>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const InputField = ({ label, value, onChangeText, placeholder, keyboardType, colors, typography, spacing, radius }) => (
  <View style={{ marginBottom: spacing.md }}>
    <Text style={{ ...typography.caption, color: colors.textSecondary, marginBottom: spacing.sm }}>
      {label}
    </Text>
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={colors.textTertiary}
      keyboardType={keyboardType || 'default'}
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
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '85%',
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(128,128,128,0.3)',
    alignSelf: 'center',
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  subjectChip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    marginBottom: 16,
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
    paddingVertical: 14,
    alignItems: 'center',
  },
});
