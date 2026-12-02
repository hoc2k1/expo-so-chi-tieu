import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Svg, { Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { formatCurrency } from '../utils/formatters';
import { ChibiStrawberry } from './ChibiStrawberry';
import { AnimatedCurrency, SpringPressable } from './Motion';
import {
  useTheme,
  ThemeColors,
  Spacing,
  Radius,
  Typography,
  TouchTarget,
  Shadows,
} from '../constants/theme';

interface HeroBalanceCardProps {
  currentMonthLabel: string;
  monthlyBalance: number;
  monthlyIncome: number;
  monthlyExpense: number;
  onOpenStatistics: () => void;
}

export const HeroBalanceCard: React.FC<HeroBalanceCardProps> = ({
  currentMonthLabel,
  monthlyBalance,
  monthlyIncome,
  monthlyExpense,
  onOpenStatistics,
}) => {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.outerWrap}>
      {/* Main Clipped Gradient & Meadow Surface */}
      <View style={styles.heroCard}>
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <Svg
            width="100%"
            height="100%"
            viewBox="0 0 340 190"
            preserveAspectRatio="none"
            style={StyleSheet.absoluteFill}
          >
            <Defs>
              <LinearGradient id="heroBg" x1="0" y1="0" x2="1" y2="1">
                <Stop offset="0" stopColor={colors.heroGradientStart} />
                <Stop offset="1" stopColor={colors.heroGradientEnd} />
              </LinearGradient>
            </Defs>
            <Rect width="340" height="190" fill="url(#heroBg)" />

            {/* Layered pastel hills on the right side behind the mascot */}
            <Path
              d="M170 190 Q235 88 340 120 L340 190 Z"
              fill={colors.heroHillBack}
              opacity={0.75}
            />
            <Path
              d="M210 190 Q278 106 340 142 L340 190 Z"
              fill={colors.heroHillFront}
              opacity={0.85}
            />
            {/* Tiny stylized botanical grass blade accents */}
            <Path
              d="M235 135 Q232 122 224 118 Q232 126 233 137 Z"
              fill={colors.heroHillFront}
            />
            <Path
              d="M322 128 Q327 115 334 113 Q328 122 325 131 Z"
              fill={colors.heroHillFront}
            />
          </Svg>
        </View>

        {/* Top Content Area — right padding reserves clean space for mascot */}
        <View style={styles.heroTopContent}>
          <View style={styles.labelRow}>
            <Text style={styles.heroLabel}>Số dư ròng tháng này</Text>
            <SpringPressable
              style={styles.monthPill}
              onPress={onOpenStatistics}
              hitSlop={TouchTarget.hitSlop}
              accessibilityLabel="Xem thống kê chi tiết"
            >
              <Text style={styles.heroMonthBadge}>{currentMonthLabel}</Text>
              <Ionicons name="bar-chart-outline" size={12} color={colors.heroText} />
            </SpringPressable>
          </View>

          <AnimatedCurrency
            value={monthlyBalance}
            format={formatCurrency}
            prefix={monthlyBalance < 0 ? '-' : ''}
            style={styles.heroAmount}
          />
        </View>

        {/* Full-width Frosted Income / Expense Summary Row */}
        <View style={styles.heroSplitRow}>
          <View style={styles.heroStatBox}>
            <View style={styles.heroStatHeader}>
              <View style={[styles.heroDot, { backgroundColor: colors.income }]} />
              <Text style={styles.heroStatLabel}>Tổng thu</Text>
            </View>
            <AnimatedCurrency
              value={monthlyIncome}
              format={formatCurrency}
              prefix="+"
              style={[styles.heroStatValue, { color: colors.income }]}
            />
          </View>

          <View style={styles.heroDivider} />

          <View style={styles.heroStatBox}>
            <View style={styles.heroStatHeader}>
              <View style={[styles.heroDot, { backgroundColor: colors.expense }]} />
              <Text style={styles.heroStatLabel}>Tổng chi</Text>
            </View>
            <AnimatedCurrency
              value={monthlyExpense}
              format={formatCurrency}
              prefix="-"
              style={[styles.heroStatValue, { color: colors.expense }]}
            />
          </View>
        </View>
      </View>

      {/* Pop-out Chibi Strawberry Mascot standing on the right meadow */}
      <View style={styles.mascotOverlay} pointerEvents="none">
        <ChibiStrawberry
          size={98}
          mood="happy"
          showGroundShadow={false}
          showSparkles
        />
      </View>
    </View>
  );
};

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    outerWrap: {
      position: 'relative',
      marginTop: Spacing.md + 4,
      marginBottom: Spacing.xs,
      overflow: 'visible',
    },
    heroCard: {
      borderRadius: Radius.xl,
      padding: Spacing.lg,
      paddingTop: Spacing.base + 2,
      borderWidth: 1,
      borderColor: colors.heroBorder,
      overflow: 'hidden',
      ...Shadows.hero,
    },
    heroTopContent: {
      paddingRight: 96,
      marginBottom: Spacing.md + 2,
    },
    labelRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: Spacing.sm,
    },
    heroLabel: {
      color: colors.heroTextMuted,
      fontSize: 13,
      fontWeight: '600',
    },
    monthPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.heroSurface,
      paddingHorizontal: Spacing.sm,
      paddingVertical: 3,
      borderRadius: Radius.pill,
    },
    heroMonthBadge: {
      color: colors.heroText,
      fontSize: 11,
      fontWeight: '700',
    },
    heroAmount: {
      ...Typography.heroAmount,
      fontSize: 28,
      lineHeight: 34,
      color: colors.heroText,
      marginTop: Spacing.xs + 2,
    },
    heroSplitRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.heroSurface,
      borderRadius: Radius.lg,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.sm + 2,
    },
    heroStatBox: {
      flex: 1,
      gap: 2,
    },
    heroStatHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    heroDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
    },
    heroStatLabel: {
      color: colors.heroTextMuted,
      fontSize: 11,
      fontWeight: '600',
    },
    heroStatValue: {
      ...Typography.amountMd,
      fontSize: 15,
    },
    heroDivider: {
      width: 1,
      height: 28,
      backgroundColor: colors.heroBorder,
      marginHorizontal: Spacing.md,
    },
    mascotOverlay: {
      position: 'absolute',
      top: -16,
      right: 4,
      zIndex: 5,
    },
  });
