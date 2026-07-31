/**
 * 行测工作台 — 核心页面
 * 五学科 Tab 切换 + 学科看板 + 记录练习悬浮按钮
 */
import React, { useState, useCallback, useRef } from 'react';
import { View, ScrollView, Pressable, StyleSheet, Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../theme/ThemeContext';
import { SubjectTabBar } from '../components/SubjectTabBar';
import { SubjectBoard } from '../components/SubjectBoard';
import { RecordFormModal } from '../components/RecordFormModal';
import { studyRepository } from '../storage/studyRepository';
import { settingsRepository } from '../storage/settingsRepository';
import { SUBJECTS } from '../utils/constants';

export const StudyWorkbenchScreen = ({ route, navigation }) => {
  const { colors, typography, spacing, radius } = useTheme();

  // 从路由参数获取初始学科
  const initialSubject = route?.params?.subject || SUBJECTS[0].key;
  const [activeSubject, setActiveSubject] = useState(initialSubject);
  const [showForm, setShowForm] = useState(false);

  // 学科数据
  const [boardData, setBoardData] = useState({
    cumulative: { totalQuestions: 0, totalCorrect: 0, totalDuration: 0, recordCount: 0 },
    today: { totalQuestions: 0, totalCorrect: 0, totalDuration: 0 },
    yesterday: { totalQuestions: 0, totalCorrect: 0, totalDuration: 0 },
    maxConsecutive: 0,
    weakPoints: [],
    dailyGoal: 10,
  });

  const loadData = useCallback(async (subject) => {
    try {
      const [cumulative, today, yesterday, maxConsecutive, weakPoints, goals] = await Promise.all([
        studyRepository.getCumulativeStatsBySubject(subject),
        studyRepository.getTodayStatsBySubject(subject),
        studyRepository.getYesterdayStatsBySubject(subject),
        studyRepository.getMaxConsecutiveCorrect(subject),
        studyRepository.getWeakPointsBySubject(subject),
        settingsRepository.getDailyGoals(),
      ]);
      setBoardData({
        cumulative,
        today,
        yesterday,
        maxConsecutive,
        weakPoints,
        dailyGoal: goals[subject] || 10,
      });
    } catch (e) {
      console.warn('StudyWorkbench loadData error:', e);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    // 优先使用路由参数中的学科，否则使用当前选中
    const subject = route?.params?.subject || activeSubject;
    if (subject !== activeSubject) {
      setActiveSubject(subject);
    }
    loadData(subject);
  }, [activeSubject, loadData, route?.params?.subject]));

  const handleSubjectChange = useCallback((key) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveSubject(key);
    loadData(key);
  }, [loadData]);

  const handleSubmitRecord = useCallback(async (record) => {
    try {
      await studyRepository.addRecord(record);
      // 刷新数据
      await loadData(record.subject);
    } catch (e) {
      console.warn('提交记录失败:', e);
    }
  }, [loadData]);

  const handleWeakPointPress = useCallback((wp) => {
    // 导航到数据看板查看该知识点详情
    navigation.navigate('DataDashboard', { focusTag: wp.tag, subject: activeSubject });
  }, [navigation, activeSubject]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* 学科 Tab */}
      <View style={{ paddingTop: spacing.sm }}>
        <SubjectTabBar
          activeSubject={activeSubject}
          onSubjectChange={handleSubjectChange}
          colors={colors}
          typography={typography}
          spacing={spacing}
        />
      </View>

      {/* 学科看板 */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 100, paddingTop: spacing.sm }}
        showsVerticalScrollIndicator={false}
      >
        <SubjectBoard
          subject={activeSubject}
          cumulativeStats={boardData.cumulative}
          todayStats={boardData.today}
          yesterdayStats={boardData.yesterday}
          maxConsecutive={boardData.maxConsecutive}
          dailyGoal={boardData.dailyGoal}
          weakPoints={boardData.weakPoints}
          colors={colors}
          typography={typography}
          spacing={spacing}
          radius={radius}
          onWeakPointPress={handleWeakPointPress}
        />
      </ScrollView>

      {/* 悬浮「记录练习」按钮 */}
      <Pressable
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          setShowForm(true);
        }}
        style={({ pressed }) => [
          styles.fab,
          {
            backgroundColor: colors.accent,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <Ionicons name="add" size={28} color="#fff" />
        <Text style={{ ...typography.caption, color: '#fff', fontWeight: '600', marginLeft: 4 }}>
          记录练习
        </Text>
      </Pressable>

      {/* 记录表单弹窗 */}
      <RecordFormModal
        visible={showForm}
        subject={activeSubject}
        onClose={() => setShowForm(false)}
        onSubmit={handleSubmitRecord}
        colors={colors}
        typography={typography}
        spacing={spacing}
        radius={radius}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
