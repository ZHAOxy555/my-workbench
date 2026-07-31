/**
 * 五维雷达图 — 使用 react-native-svg 绘制
 * 展示五大行测学科的正确率对比
 */
import React from 'react';
import { View, Text } from 'react-native';
import Svg, { Polygon, Line, Circle, Text as SvgText } from 'react-native-svg';
import { SUBJECTS, getAccuracyColor } from '../utils/constants';
import { calculateAccuracy } from '../utils/helpers';

export const RadarChart = ({
  size = 300,
  data = {},          // { verbal: { totalQuestions, totalCorrect }, ... }
  colors,
  typography,
}) => {
  const center = size / 2;
  const maxRadius = size / 2 - 50;  // 留出标签空间
  const angleStep = (2 * Math.PI) / 5;
  const startAngle = -Math.PI / 2;  // 从正上方开始
  const rings = [0.25, 0.5, 0.75, 1.0];

  // 计算每个学科的数据点
  const points = SUBJECTS.map((subject, i) => {
    const angle = startAngle + i * angleStep;
    const stats = data[subject.key] || { totalQuestions: 0, totalCorrect: 0 };
    const accuracy = calculateAccuracy(stats.totalCorrect, stats.totalQuestions);
    const r = (accuracy / 100) * maxRadius;
    return {
      x: center + r * Math.cos(angle),
      y: center + r * Math.sin(angle),
      labelX: center + (maxRadius + 25) * Math.cos(angle),
      labelY: center + (maxRadius + 25) * Math.sin(angle),
      label: subject.short,
      accuracy,
      color: subject.color,
      angle,
    };
  });

  // 数据多边形顶点
  const dataPolygon = points.map(p => `${p.x},${p.y}`).join(' ');

  // 网格多边形
  const gridPolygons = rings.map(ring => {
    return SUBJECTS.map((_, i) => {
      const angle = startAngle + i * angleStep;
      const r = ring * maxRadius;
      return `${center + r * Math.cos(angle)},${center + r * Math.sin(angle)}`;
    }).join(' ');
  });

  // 轴线端点
  const axisEnds = SUBJECTS.map((_, i) => {
    const angle = startAngle + i * angleStep;
    return {
      x: center + maxRadius * Math.cos(angle),
      y: center + maxRadius * Math.sin(angle),
    };
  });

  return (
    <View style={{ alignItems: 'center' }}>
      <Svg width={size} height={size}>
        {/* 网格环 */}
        {gridPolygons.map((pts, i) => (
          <Polygon
            key={`grid-${i}`}
            points={pts}
            fill="none"
            stroke={colors.chartGrid}
            strokeWidth={1}
          />
        ))}

        {/* 轴线 */}
        {axisEnds.map((end, i) => (
          <Line
            key={`axis-${i}`}
            x1={center}
            y1={center}
            x2={end.x}
            y2={end.y}
            stroke={colors.chartAxis}
            strokeWidth={1}
          />
        ))}

        {/* 数据多边形 */}
        <Polygon
          points={dataPolygon}
          fill={colors.accent + '20'}
          stroke={colors.accent}
          strokeWidth={2}
        />

        {/* 数据点 */}
        {points.map((p, i) => (
          <Circle key={`point-${i}`} cx={p.x} cy={p.y} r={4} fill={p.color} />
        ))}

        {/* 学科标签 + 正确率 */}
        {points.map((p, i) => (
          <SvgText
            key={`label-${i}`}
            x={p.labelX}
            y={p.labelY}
            fontSize={11}
            fontWeight="600"
            fill={p.color}
            textAnchor="middle"
            alignmentBaseline="middle"
          >
            {p.label}
          </SvgText>
        ))}
        {points.map((p, i) => (
          <SvgText
            key={`value-${i}`}
            x={p.labelX}
            y={p.labelY + 14}
            fontSize={10}
            fill={getAccuracyColor(p.accuracy)}
            textAnchor="middle"
            alignmentBaseline="middle"
          >
            {p.accuracy}%
          </SvgText>
        ))}
      </Svg>
    </View>
  );
};
