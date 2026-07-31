/**
 * 数据看板 — 五维雷达图 + 趋势折线图 + 历史记录列表
 */
import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, ScrollView, StyleSheet, RefreshControl, Dimensions } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme/ThemeContext';
import { RadarChart } from '../components/RadarChart';
import { TrendChart } from '../components/TrendChart';
import { EmptyState } from '../components/EmptyState';
import { studyRepository } from '../storage/studyRepository';
import { SUBJECTS, getSubjectShort, getSubjectColor, getAccuracyColor } from '../utils/constants';
import { calculateAccuracy, formatDate, formatDuration } from '../utils/helpers';

const SCREEN_WIDTH = Dimensions.get('window').width;

export const DataDashboardScreen = ({ route }) => {
  const { colors, typography, spacing, radius } = useTheme();
  const [allStats, setAllStats] = useState({});
  const [trendData, setTrendData] = useState([]);
  const [records, setRecords] = useState([]);
  const [trendMode, setTrendMode] = useState('accuracy');  // 'accuracy' | 'volume'
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [all, trend, recs] = await Promise.all([
        studyRepository.getAllSubjectsStats(),
        studyRepository.getTrendData(30),
        studyRepository.getAllRecords(200, 0),
      ]);
      setAllStats(all);
      setTrendData(trend);
      setRecords(recs);
    } catch (e) {
      console.warn('DataDashboard loadData error:', e);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    loadData();
  }, [loadData]));

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const hasData = records.length > 0;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingVertical: spacing.md, paddingBottom: 100 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.accent} />}
    >
      {/* ====== 五维雷达图 ====== */}
      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: radius.lg }]}>
        <Text style={{ ...typography.title, color: colors.text, marginBottom: spacing.md }}>
          五维正确率
        </Text>
        {hasData ? (
          <RadarChart
            size={Math.min(SCREEN_WIDTH - 64, 300)}
            data={allStats}
            colors={colors}
            typography={typography}
          />
        ) : (
          <EmptyState icon="analytics-outline" title="暂无数据" subtitle="开始记录练习后查看分析" colors={colors} typography={typography} spacing={spacing} />
        )}
      </View>

      {/* ====== 趋势折线图 ====== */}
      {hasData && (
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: radius.lg }]}>
          <Text style={{ ...typography.title, color: colors.text, marginBottom: spacing.sm }}>
            近 30 天趋势
          </Text>
          <TrendChart
            width={SCREEN_WIDTH - 64}
            height={200}
            data={trendData}
            mode={trendMode}
            colors={colors}
            typography={typography}
            onModeChange={setTrendMode}
          />
        </View>
      )}

      {/* ====== 历史记录列表 ====== */}
      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border, borderRadius: radius.lg }]}>
        <Text style={{ ...typography.title, color: colors.text, marginBottom: spacing.md }}>
          历史记录
        </Text>
        {hasData ? (
          <FlatList
            data={records}
            keyExtractor={item => item.id.toString()}
            scrollEnabled={false}
            renderItem={({ item }) => {
              const accuracy = calculateAccuracy(item.correct_count, item.question_count);
              const accColor = getAccuracyColor(accuracy);
              const subjectObj = SUBJECTS.find(s => s.key === item.subject);
              const subjectColor = subjectObj?.color || colors.accent;

              return (
                <View style={[styles.recordItem, { borderBottomColor: colors.divider }]}>
                  <View style={styles.recordHeader}>
                    <View style={styles.recordDateWrap}>
                      <View style={[styles.subjectDot, { backgroundColor: subjectColor }]} />
                      <Text style={{ ...typography.bodyStrong, color: colors.text }}>
                        {subjectObj?.short || item.subject}
                      </Text>
                      {item.knowledge_tag && (
                        <View style={[styles.tagChip, { backgroundColor: subjectColor + '15' }]}>
                          <Text style={{ ...typography.micro, color: subjectColor }}>{item.knowledge_tag}</Text>
                        </View>
                      )}
                    </View>
                    <Text style={{ ...typography.caption, color: colors.textTertiary }}>
                      {formatDate(item.record_date)}
                    </Text>
                  </View>
                  <View style={styles.recordStats}>
                    <View style={styles.recordStatItem}>
                      <Text style={{ ...typography.caption, color: colors.textTertiary }}>做题</Text>
                      <Text style={{ ...typography.bodyStrong, color: colors.text }}>{item.question_count}</Text>
                    </View>
                    <View style={styles.recordStatItem}>
                      <Text style={{ ...typography.caption, color: colors.textTertiary }}>正确</Text>
                      <Text style={{ ...typography.bodyStrong, color: colors.text }}>{item.correct_count}</Text>
                    </View>
                    <View style={styles.recordStatItem}>
                      <Text style={{ ...typography.caption, color: colors.textTertiary }}>正确率</Text>
                      <Text style={{ ...typography.bodyStrong, color: accColor }}>{accuracy}%</Text>
                    </View>
                    <View style={styles.recordStatItem}>
                      <Text style={{ ...typography.caption, color: colors.textTertiary }}>用时</Text>
                      <Text style={{ ...typography.bodyStrong, color: colors.text }}>{formatDuration(item.duration_minutes)}</Text>
                    </View>
                  </View>
                </View>
              );
            }}
          />
        ) : (
          <EmptyState icon="documents-outline" title="暂无记录" subtitle="开始练习后这里会显示历史记录" colors={colors} typography={typography} spacing={spacing} />
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  section: {
    borderWidth: 1,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  recordItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  recordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  recordDateWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  subjectDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  tagChip: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 4,
  },
  recordStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingLeft: 14,
  },
  recordStatItem: {
    alignItems: 'center',
  },
});
