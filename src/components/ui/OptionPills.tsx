import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import {
  Radius,
  Spacing,
  ThemeColors,
  TouchTarget,
  useTheme,
} from '../../constants/theme';
import { GardenSprouts } from '../GardenDecor';

export interface OptionPillItem<T extends string | number> {
  id: T;
  label: string;
}

interface OptionPillsProps<T extends string | number> {
  options: OptionPillItem<T>[];
  value: T;
  onChange: (value: T) => void;
  showSprouts?: boolean;
}

export function OptionPills<T extends string | number>({
  options,
  value,
  onChange,
  showSprouts = false,
}: OptionPillsProps<T>) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.row}>
      {options.map((opt, index) => {
        const active = value === opt.id;
        return (
          <Pressable
            key={String(opt.id)}
            style={({ pressed }) => [
              styles.pill,
              active && styles.pillActive,
              pressed && { opacity: 0.85 },
            ]}
            onPress={() => onChange(opt.id)}
          >
            {showSprouts && active && (
              <GardenSprouts
                variant="chip"
                align={index === 0 ? 'left' : 'right'}
              />
            )}
            <Text style={[styles.pillText, active && styles.pillTextActive]}>
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      gap: Spacing.sm,
    },
    pill: {
      position: 'relative',
      overflow: 'visible',
      flex: 1,
      minHeight: TouchTarget.minSize - 4,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.surfaceSecondary,
      borderRadius: Radius.md,
      borderWidth: 1,
      borderColor: colors.border,
    },
    pillActive: {
      backgroundColor: colors.primarySoft,
      borderColor: colors.primary,
    },
    pillText: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: '600',
    },
    pillTextActive: {
      color: colors.primary,
      fontWeight: '700',
    },
  });
