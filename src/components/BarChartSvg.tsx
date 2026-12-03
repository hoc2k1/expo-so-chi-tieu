import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, LayoutChangeEvent } from 'react-native';
import Svg, { G, Rect, Line, Text as SvgText } from 'react-native-svg';
import { formatCurrency } from '../utils/formatters';
import { useTheme, ThemeColors, Spacing, Radius, Typography } from '../constants/theme';

export interface BarChartItem {
  key: string;
  label: string;
  detailTitle: string;
  income: number;
  expense: number;
  net: number;
  count: number;
}

interface BarChartSvgProps {
  data: BarChartItem[];
  selectedKey: string | null;
  onSelect: (key: string) => void;
}

function formatAxisAmount(amount: number): string {
  if (amount <= 0) return '0';
  if (amount >= 1_000_000_000) {
    return `${(amount / 1_000_000_000).toFixed(1).replace(/\.0$/, '')}B`;
  }
  if (amount >= 1_000_000) {
    return `${(amount / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (amount >= 1_000) {
    return `${Math.round(amount / 1_000)}K`;
  }
  return String(Math.round(amount));
}

export const BarChartSvg: React.FC<BarChartSvgProps> = ({
  data,
  selectedKey,
  onSelect,
}) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [chartWidth, setChartWidth] = useState(320);

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0 && Math.abs(w - chartWidth) > 2) {
      setChartWidth(w);
    }
  };

  const selectedItem = useMemo(
    () => data.find((d) => d.key === selectedKey) ?? data[data.length - 1] ?? null,
    [data, selectedKey]
  );

  const maxVal = useMemo(() => {
    const rawMax = data.reduce(
      (max, item) => Math.max(max, item.income, item.expense),
      0
    );
    return rawMax > 0 ? rawMax * 1.15 : 1;
  }, [data]);

  const chartHeight = 190;
  const padLeft = 40;
  const padRight = 8;
  const padTop = 12;
  const padBottom = 26;
  const plotWidth = Math.max(chartWidth - padLeft - padRight, 60);
  const plotHeight = chartHeight - padTop - padBottom;
  const count = Math.max(data.length, 1);
  const groupWidth = plotWidth / count;

  // Bar sizing adapts to 12-month compact view vs fewer years
  const maxBarPairWidth = Math.min(groupWidth * 0.72, 34);
  const barGap = count >= 10 ? 2 : 4;
  const barWidth = Math.max((maxBarPairWidth - barGap) / 2, 3);

  const gridSteps = [0, 0.25, 0.5, 0.75, 1];

  return (
    <View style={styles.wrapper} onLayout={handleLayout}>
      {/* Legend + Selected Detail Box */}
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.income }]} />
          <Text style={styles.legendText}>Thu nhập</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.expense }]} />
          <Text style={styles.legendText}>Chi tiêu</Text>
        </View>
      </View>

      {selectedItem && (
        <View style={styles.detailBox}>
          <View style={styles.detailHeader}>
            <Text style={styles.detailTitle}>{selectedItem.detailTitle}</Text>
            <Text style={styles.detailCount}>{selectedItem.count} giao dịch</Text>
          </View>
          <View style={styles.detailMetrics}>
            <View style={styles.metricCol}>
              <Text style={styles.metricLabel}>Thu</Text>
              <Text style={[styles.metricValue, { color: colors.income }]} numberOfLines={1}>
                +{formatCurrency(selectedItem.income)}
              </Text>
            </View>
            <View style={styles.metricCol}>
              <Text style={styles.metricLabel}>Chi</Text>
              <Text style={[styles.metricValue, { color: colors.expense }]} numberOfLines={1}>
                -{formatCurrency(selectedItem.expense)}
              </Text>
            </View>
            <View style={styles.metricCol}>
              <Text style={styles.metricLabel}>Còn lại</Text>
              <Text
                style={[
                  styles.metricValue,
                  { color: selectedItem.net >= 0 ? colors.income : colors.expense },
                ]}
                numberOfLines={1}
              >
                {selectedItem.net >= 0 ? '+' : '-'}
                {formatCurrency(selectedItem.net)}
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* SVG Chart + Touch Overlays */}
      <View style={{ width: chartWidth, height: chartHeight, position: 'relative' }}>
        <Svg width={chartWidth} height={chartHeight}>
          {/* Horizontal grid lines & Y-axis labels */}
          {gridSteps.map((step) => {
            const y = padTop + plotHeight * (1 - step);
            const tickVal = maxVal * step;
            return (
              <G key={step}>
                <Line
                  x1={padLeft}
                  y1={y}
                  x2={chartWidth - padRight}
                  y2={y}
                  stroke={colors.divider}
                  strokeWidth={1}
                  strokeDasharray={step === 0 ? undefined : '3,3'}
                />
                <SvgText
                  x={padLeft - 6}
                  y={y + 3}
                  fill={colors.textMuted}
                  fontSize="10"
                  textAnchor="end"
                >
                  {formatAxisAmount(tickVal)}
                </SvgText>
              </G>
            );
          })}

          {/* Grouped Bars */}
          {data.map((item, idx) => {
            const groupX = padLeft + idx * groupWidth;
            const centerX = groupX + groupWidth / 2;
            const totalPairW = barWidth * 2 + barGap;
            const incomeX = centerX - totalPairW / 2;
            const expenseX = incomeX + barWidth + barGap;

            const incomeH = item.income > 0 ? Math.max((item.income / maxVal) * plotHeight, 3) : 0;
            const expenseH = item.expense > 0 ? Math.max((item.expense / maxVal) * plotHeight, 3) : 0;
            const baseY = padTop + plotHeight;
            const isSelected = selectedItem?.key === item.key;

            return (
              <G key={item.key}>
                {isSelected && (
                  <Rect
                    x={groupX + 1}
                    y={padTop}
                    width={Math.max(groupWidth - 2, 4)}
                    height={plotHeight}
                    rx={6}
                    fill={colors.primarySoft}
                  />
                )}
                {incomeH > 0 && (
                  <Rect
                    x={incomeX}
                    y={baseY - incomeH}
                    width={barWidth}
                    height={incomeH}
                    rx={Math.min(barWidth / 2, 4)}
                    fill={colors.income}
                    opacity={isSelected || !selectedItem ? 1 : 0.72}
                  />
                )}
                {expenseH > 0 && (
                  <Rect
                    x={expenseX}
                    y={baseY - expenseH}
                    width={barWidth}
                    height={expenseH}
                    rx={Math.min(barWidth / 2, 4)}
                    fill={colors.expense}
                    opacity={isSelected || !selectedItem ? 1 : 0.72}
                  />
                )}
                <SvgText
                  x={centerX}
                  y={chartHeight - 8}
                  fill={isSelected ? colors.primary : colors.textSecondary}
                  fontSize={count >= 10 ? '10' : '11'}
                  fontWeight={isSelected ? '700' : '500'}
                  textAnchor="middle"
                >
                  {item.label}
                </SvgText>
              </G>
            );
          })}
        </Svg>

        {/* Responsive touch columns */}
        <View style={[styles.touchLayer, { left: padLeft, width: plotWidth, height: chartHeight }]}>
          {data.map((item) => (
            <Pressable
              key={item.key}
              style={{ flex: 1, height: '100%' }}
              onPress={() => onSelect(item.key)}
              accessibilityRole="button"
              accessibilityLabel={item.detailTitle}
            />
          ))}
        </View>
      </View>
    </View>
  );
};

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    wrapper: {
      width: '100%',
      gap: Spacing.sm,
    },
    legendRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: Spacing.lg,
    },
    legendItem: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.xs,
    },
    legendDot: {
      width: 10,
      height: 10,
      borderRadius: 5,
    },
    legendText: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: '600',
    },
    detailBox: {
      backgroundColor: colors.surfaceSecondary,
      borderRadius: Radius.md,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.sm,
      borderWidth: 1,
      borderColor: colors.border,
      gap: Spacing.xs,
    },
    detailHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    detailTitle: {
      color: colors.text,
      fontSize: 13,
      fontWeight: '700',
    },
    detailCount: {
      color: colors.textMuted,
      fontSize: 11,
      fontWeight: '600',
    },
    detailMetrics: {
      flexDirection: 'row',
      gap: Spacing.sm,
    },
    metricCol: {
      flex: 1,
      gap: 2,
    },
    metricLabel: {
      color: colors.textSecondary,
      fontSize: 11,
      fontWeight: '500',
    },
    metricValue: {
      ...Typography.amountMd,
      fontSize: 12,
      fontWeight: '700',
    },
    touchLayer: {
      position: 'absolute',
      top: 0,
      flexDirection: 'row',
    },
  });
