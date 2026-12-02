import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Svg, { G, Path, Circle, Text as SvgText } from 'react-native-svg';
import { formatCurrency } from '../utils/formatters';
import { useTheme, ThemeColors, Spacing } from '../constants/theme';

export interface PieSliceItem {
  categoryId: string;
  categoryName: string;
  total: number;
  percentage: number;
  color: string;
  count: number;
}

interface PieChartSvgProps {
  data: PieSliceItem[];
  totalAmount: number;
  centerLabel: string;
  layout?: 'vertical' | 'horizontal';
  onPressSlice?: (categoryId: string) => void;
}

function formatCompactAmount(amount: number): string {
  const abs = Math.abs(amount);
  if (abs >= 1_000_000_000) {
    return `${(abs / 1_000_000_000).toFixed(2).replace(/\.?0+$/, '')}B`;
  }
  if (abs >= 1_000_000) {
    return `${(abs / 1_000_000).toFixed(2).replace(/\.?0+$/, '')}M`;
  }
  if (abs >= 10_000) {
    return `${Math.round(abs / 1_000)}K`;
  }
  return new Intl.NumberFormat('vi-VN').format(abs);
}

function polarToCartesian(cx: number, cy: number, r: number, angleInDegrees: number) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
  return {
    x: cx + r * Math.cos(angleInRadians),
    y: cy + r * Math.sin(angleInRadians),
  };
}

function createPieSlicePath(
  cx: number,
  cy: number,
  innerRadius: number,
  outerRadius: number,
  startAngle: number,
  endAngle: number
): string {
  const effectiveEnd = endAngle - startAngle >= 359.9 ? startAngle + 359.89 : endAngle;

  const startOuter = polarToCartesian(cx, cy, outerRadius, effectiveEnd);
  const endOuter = polarToCartesian(cx, cy, outerRadius, startAngle);
  const startInner = polarToCartesian(cx, cy, innerRadius, effectiveEnd);
  const endInner = polarToCartesian(cx, cy, innerRadius, startAngle);

  const largeArcFlag = effectiveEnd - startAngle <= 180 ? '0' : '1';

  return [
    'M',
    startOuter.x,
    startOuter.y,
    'A',
    outerRadius,
    outerRadius,
    0,
    largeArcFlag,
    0,
    endOuter.x,
    endOuter.y,
    'L',
    endInner.x,
    endInner.y,
    'A',
    innerRadius,
    innerRadius,
    0,
    largeArcFlag,
    1,
    startInner.x,
    startInner.y,
    'Z',
  ].join(' ');
}

export const PieChartSvg: React.FC<PieChartSvgProps> = ({
  data,
  totalAmount,
  centerLabel,
  layout = 'vertical',
  onPressSlice,
}) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const isHorizontal = layout === 'horizontal';

  const size = isHorizontal ? 124 : 196;
  const cx = size / 2;
  const cy = size / 2;
  const outerRadius = isHorizontal ? 56 : 86;
  const innerRadius = isHorizontal ? 33 : 52;
  const labelRadius = (outerRadius + innerRadius) / 2;

  const slices = data.map((item, idx) => {
    const startAngle = data
      .slice(0, idx)
      .reduce((acc, prev) => acc + (prev.percentage / 100) * 360, 0);
    const sliceAngle = (item.percentage / 100) * 360;
    const endAngle = startAngle + sliceAngle;
    const midAngle = startAngle + sliceAngle / 2;

    const path = createPieSlicePath(cx, cy, innerRadius, outerRadius, startAngle, endAngle);
    const labelPos = polarToCartesian(cx, cy, labelRadius, midAngle);

    return {
      ...item,
      path,
      labelPos,
    };
  });

  const displayLegend = isHorizontal ? data.slice(0, 4) : data;

  return (
    <View style={[styles.container, isHorizontal && styles.containerHorizontal]}>
      <View style={[styles.chartWrapper, { width: size, height: size }]}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <G>
            {slices.length === 1 ? (
              <>
                <Circle cx={cx} cy={cy} r={outerRadius} fill={slices[0].color} />
                <Circle cx={cx} cy={cy} r={innerRadius} fill={colors.surface} />
                {!isHorizontal && (
                  <SvgText
                    x={cx}
                    y={cy - outerRadius + 20}
                    fill="#FFFFFF"
                    fontSize="11"
                    fontWeight="bold"
                    textAnchor="middle"
                  >
                    100%
                  </SvgText>
                )}
              </>
            ) : (
              slices.map((s) => (
                <G key={s.categoryId}>
                  <Path
                    d={s.path}
                    fill={s.color}
                    stroke={colors.surface}
                    strokeWidth={1.8}
                    onPress={() => onPressSlice?.(s.categoryId)}
                  />
                  {!isHorizontal && s.percentage >= 10 && (
                    <SvgText
                      x={s.labelPos.x}
                      y={s.labelPos.y + 4}
                      fill="#FFFFFF"
                      fontSize="10"
                      fontWeight="bold"
                      textAnchor="middle"
                    >
                      {`${Math.round(s.percentage)}%`}
                    </SvgText>
                  )}
                </G>
              ))
            )}
          </G>
        </Svg>

        {/* Center Donut Info */}
        <View
          style={[styles.centerBox, { width: innerRadius * 1.75 }]}
          pointerEvents="none"
        >
          <Text
            style={[styles.centerAmount, isHorizontal && styles.centerAmountCompact]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {formatCompactAmount(totalAmount)}
          </Text>
          <Text style={styles.centerTitle} numberOfLines={1}>
            {isHorizontal ? 'VND' : centerLabel}
          </Text>
        </View>
      </View>

      {/* Clean Aligned Legend */}
      <View style={[styles.legendContainer, isHorizontal && styles.legendHorizontal]}>
        {displayLegend.map((item, idx) => (
          <Pressable
            key={item.categoryId}
            style={({ pressed }) => [
              styles.legendItem,
              isHorizontal && styles.legendItemCompact,
              idx === displayLegend.length - 1 && styles.legendItemLast,
              pressed && { opacity: 0.72 },
            ]}
            onPress={() => onPressSlice?.(item.categoryId)}
            accessibilityRole="button"
          >
            <View style={[styles.legendDot, { backgroundColor: item.color }]} />
            <Text style={styles.legendName} numberOfLines={1}>
              {item.categoryName}
            </Text>
            <Text style={styles.legendPercent}>{Math.round(item.percentage)}%</Text>
            <Text style={styles.legendAmount} numberOfLines={1}>
              {formatCurrency(item.total)}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
};

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      width: '100%',
      alignItems: 'center',
      gap: Spacing.base,
    },
    containerHorizontal: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.md,
    },
    chartWrapper: {
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'center',
    },
    centerBox: {
      position: 'absolute',
      alignItems: 'center',
      justifyContent: 'center',
    },
    centerAmount: {
      color: colors.text,
      fontSize: 17,
      fontWeight: '800',
      fontVariant: ['tabular-nums'],
    },
    centerAmountCompact: {
      fontSize: 14,
    },
    centerTitle: {
      color: colors.textMuted,
      fontSize: 10,
      fontWeight: '600',
      marginTop: 1,
    },
    legendContainer: {
      width: '100%',
    },
    legendHorizontal: {
      flex: 1,
    },
    legendItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: Spacing.sm + 1,
      borderBottomWidth: 1,
      borderBottomColor: colors.divider,
      gap: Spacing.xs + 2,
    },
    legendItemCompact: {
      paddingVertical: 5,
      borderBottomWidth: 0,
    },
    legendItemLast: {
      borderBottomWidth: 0,
    },
    legendDot: {
      width: 9,
      height: 9,
      borderRadius: 5,
    },
    legendName: {
      color: colors.text,
      fontSize: 12.5,
      fontWeight: '600',
      flex: 1,
    },
    legendPercent: {
      color: colors.textMuted,
      fontSize: 11.5,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      minWidth: 30,
      textAlign: 'right',
    },
    legendAmount: {
      color: colors.text,
      fontSize: 12,
      fontWeight: '700',
      fontVariant: ['tabular-nums'],
      minWidth: 78,
      textAlign: 'right',
    },
  });
