/**
 * 趋势折线图 — 使用 react-native-svg 绘制
 * 展示近 30 天正确率/做题量趋势
 */
import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Svg, { Path, Line, Circle, Text as SvgText, G } from 'react-native-svg';
import { formatShortDate } from '../utils/helpers';

export const TrendChart = ({
  width = 320,
  height = 200,
  data = [],          // [{ date, totalQuestions, totalCorrect, accuracy }]
  mode = 'accuracy',  // 'accuracy' | 'volume'
  colors,
  typography,
  onModeChange,
}) => {
  const padding = { top: 20, right: 16, bottom: 28, left: 36 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  // 根据模式确定 Y 轴范围
  const maxValue = mode === 'accuracy'
    ? 100
    : Math.max(...data.map(d => d.totalQuestions), 10) * 1.2;

  // 计算坐标点
  const points = data.map((d, i) => {
    const value = mode === 'accuracy' ? d.accuracy : d.totalQuestions;
    const x = padding.left + (data.length > 1 ? (i / (data.length - 1)) * chartWidth : chartWidth / 2);
    const y = padding.top + (1 - value / maxValue) * chartHeight;
    return { x, y, value, date: d.date, data: d };
  });

  // 折线路径
  const linePath = points.length > 0
    ? points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
    : '';

  // 面积路径
  const areaPath = points.length > 0
    ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${padding.top + chartHeight} L ${points[0].x.toFixed(1)} ${padding.top + chartHeight} Z`
    : '';

  // Y 轴刻度
  const yTicks = mode === 'accuracy'
    ? [0, 25, 50, 75, 100]
    : [0, Math.round(maxValue / 4), Math.round(maxValue / 2), Math.round(maxValue * 3 / 4), Math.round(maxValue)];

  // X 轴标签（每 7 天一个）
  const xLabelInterval = Math.ceil(data.length / 5);

  const lineColor = mode === 'accuracy' ? colors.accent : colors.success;

  return (
    <View>
      {/* 模式切换 */}
      {onModeChange && (
        <View style={styles.modeSwitch}>
          <ModeButton label="正确率" active={mode === 'accuracy'} onPress={() => onModeChange('accuracy')} colors={colors} />
          <ModeButton label="做题量" active={mode === 'volume'} onPress={() => onModeChange('volume')} colors={colors} />
        </View>
      )}

      <Svg width={width} height={height}>
        {/* Y 轴网格线 + 刻度 */}
        {yTicks.map((tick, i) => {
          const y = padding.top + (1 - tick / maxValue) * chartHeight;
          return (
            <G key={`y-${i}`}>
              <Line x1={padding.left} y1={y} x2={width - padding.right} y2={y} stroke={colors.chartGrid} strokeWidth={1} />
              <SvgText x={padding.left - 6} y={y + 3} fontSize={9} fill={colors.textTertiary} textAnchor="end">
                {tick}
              </SvgText>
            </G>
          );
        })}

        {/* 面积 */}
        {areaPath && <Path d={areaPath} fill={lineColor + '15'} />}

        {/* 折线 */}
        {linePath && <Path d={linePath} fill="none" stroke={lineColor} strokeWidth={2} strokeLinejoin="round" />}

        {/* 数据点 */}
        {points.map((p, i) => (
          <Circle key={`pt-${i}`} cx={p.x} cy={p.y} r={2.5} fill={lineColor} />
        ))}

        {/* X 轴标签 */}
        {points.map((p, i) => {
          if (i % xLabelInterval !== 0 && i !== points.length - 1) return null;
          return (
            <SvgText key={`x-${i}`} x={p.x} y={height - 8} fontSize={9} fill={colors.textTertiary} textAnchor="middle">
              {formatShortDate(p.date)}
            </SvgText>
          );
        })}
      </Svg>
    </View>
  );
};

const ModeButton = ({ label, active, onPress, colors }) => (
  <Pressable
    onPress={onPress}
    style={[styles.modeBtn, { backgroundColor: active ? colors.accent : 'transparent', borderColor: active ? colors.accent : colors.border }]}
  >
    <Text style={[styles.modeBtnText, { color: active ? '#fff' : colors.textSecondary }]}>{label}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  modeSwitch: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  modeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  modeBtnText: {
    fontSize: 12,
    fontWeight: '500',
  },
});
