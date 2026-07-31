/**
 * 学科 Tab 栏 — 可左右滑动的五学科切换
 */
import React from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SUBJECTS } from '../utils/constants';

export const SubjectTabBar = ({
  activeSubject,
  onSubjectChange,
  colors,
  typography,
  spacing,
}) => (
  <View style={{ marginBottom: spacing.md }}>
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ paddingHorizontal: spacing.lg, gap: spacing.sm }}
    >
      {SUBJECTS.map(subject => {
        const isActive = activeSubject === subject.key;
        return (
          <Pressable
            key={subject.key}
            onPress={() => onSubjectChange(subject.key)}
            style={[
              styles.tab,
              {
                backgroundColor: isActive ? subject.color + '18' : colors.card,
                borderColor: isActive ? subject.color : colors.border,
                borderRadius: 20,
              },
            ]}
          >
            <Ionicons
              name={subject.icon}
              size={16}
              color={isActive ? subject.color : colors.textTertiary}
            />
            <Text
              style={{
                ...typography.caption,
                color: isActive ? subject.color : colors.textSecondary,
                fontWeight: isActive ? '600' : '400',
                marginLeft: 4,
              }}
            >
              {subject.short}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  </View>
);

const styles = StyleSheet.create({
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
  },
});
