import React from 'react';
import {
  ActivityIndicator,
  PressableProps,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { Radius, Shadows, Spacing, TouchTarget, useTheme } from '../constants/theme';
import { SpringPressable } from './Motion';

export type GardenVariant = 'input' | 'card' | 'modal' | 'minimal' | 'chip';

interface GardenSproutsProps {
  variant?: GardenVariant;
  align?: 'left' | 'right' | 'both';
}

/**
 * Retired noisy Lottie border tufts in favor of clean BotanicalBackground & mascot accents.
 * Kept as a safe no-op export for callers not yet refactored.
 */
export const GardenSprouts: React.FC<GardenSproutsProps> = () => null;

/**
 * Subtle storybook botanical backdrop (soft hills & drifting leaves) rendered behind screen content.
 */
export const BotanicalBackground: React.FC = () => {
  const { colors, isDark } = useTheme();
  const leafOpacity = isDark ? 0.32 : 0.42;
  const hillOpacity = isDark ? 0.55 : 0.65;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 390 844"
        preserveAspectRatio="none"
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <LinearGradient id="bgGlow" x1="0" y1="0" x2="0.2" y2="1">
            <Stop offset="0" stopColor={colors.background} stopOpacity="1" />
            <Stop offset="1" stopColor={colors.background} stopOpacity="1" />
          </LinearGradient>
        </Defs>
        <Rect width="390" height="844" fill="url(#bgGlow)" />

        {/* Soft nocturnal clouds / morning mist */}
        <Path
          d="M-10 155 C35 130, 85 138, 120 155 C148 135, 195 142, 215 162 L215 215 L-10 215 Z"
          fill={colors.backdropHill}
          opacity={isDark ? 0.35 : 0.4}
        />
        <Path
          d="M240 120 C275 98, 325 104, 355 122 C372 114, 392 120, 405 135 L405 185 L240 185 Z"
          fill={colors.backdropHill}
          opacity={isDark ? 0.28 : 0.35}
        />

        {/* Delicate floating leaves & stars */}
        <Path
          d="M36 285 C50 278, 60 286, 54 300 C42 298, 34 292, 36 285 Z"
          fill={colors.backdropLeaf}
          opacity={leafOpacity}
        />
        <Path
          d="M342 245 C356 238, 364 248, 357 262 C345 258, 338 252, 342 245 Z"
          fill={colors.backdropLeaf}
          opacity={leafOpacity}
        />
        <Path
          d="M364 595 L366 600 L371 602 L366 604 L364 609 L362 604 L357 602 L362 600 Z"
          fill={colors.backdropSparkle}
          opacity={isDark ? 0.24 : 0.42}
        />
        <Circle cx="26" cy="542" r="2.5" fill={colors.backdropSparkle} opacity={isDark ? 0.22 : 0.36} />

        {/* Gentle rolling hills at bottom behind tab bar */}
        <Path
          d="M-20 755 Q95 705 205 745 T410 735 L410 860 L-20 860 Z"
          fill={colors.backdropHill}
          opacity={hillOpacity}
        />
        <Path
          d="M-20 790 Q135 748 275 785 T410 775 L410 860 L-20 860 Z"
          fill={colors.backdropLeaf}
          opacity={isDark ? 0.18 : 0.28}
        />
      </Svg>
    </View>
  );
};

interface GardenBoxProps {
  children: React.ReactNode;
  variant?: GardenVariant;
  align?: 'left' | 'right' | 'both';
  tone?: 'hero' | 'surface' | 'grouped';
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
}

/**
 * Clean Botanical Pastel container: crisp elevated surface, hairline border, soft shadow.
 */
export const GardenBox: React.FC<GardenBoxProps> = ({
  children,
  variant = 'card',
  tone = 'surface',
  style,
  contentStyle,
}) => {
  const { colors } = useTheme();
  const useHeroBg = tone === 'hero' && variant !== 'input';

  return (
    <View style={[styles.outerWrap, style]}>
      <View
        style={[
          styles.box,
          {
            backgroundColor: useHeroBg ? colors.heroBackground : colors.surface,
            borderColor: useHeroBg ? colors.heroBorder : colors.border,
            borderWidth: 1,
            borderRadius: variant === 'input' ? Radius.xl : Radius.xl,
            overflow: tone === 'grouped' ? 'hidden' : 'visible',
          },
          Shadows.card,
          contentStyle,
        ]}
      >
        {children}
      </View>
    </View>
  );
};

export const GardenCard: React.FC<
  Omit<GardenBoxProps, 'tone'> & { tone?: 'hero' | 'surface' | 'grouped' }
> = ({ variant = 'minimal', tone = 'surface', ...props }) => (
  <GardenBox variant={variant} tone={tone} {...props} />
);

interface GardenButtonProps extends Omit<PressableProps, 'style' | 'children'> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  sproutAlign?: 'left' | 'right' | 'both' | 'none';
  icon?: keyof typeof Ionicons.glyphMap;
  label?: string;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  children?: React.ReactNode;
}

/**
 * Clean tactile button with SpringPressable micro-interaction.
 */
export const GardenButton: React.FC<GardenButtonProps> = ({
  variant = 'primary',
  icon,
  label,
  loading = false,
  disabled,
  style,
  textStyle,
  children,
  ...rest
}) => {
  const { colors } = useTheme();

  const bgColor =
    variant === 'primary'
      ? colors.primary
      : variant === 'danger'
        ? colors.expense
        : variant === 'secondary'
          ? colors.primarySoft
          : colors.surface;

  const borderColor =
    variant === 'secondary'
      ? colors.primaryBorder
      : variant === 'outline'
        ? colors.border
        : 'transparent';

  const fgColor =
    variant === 'primary' || variant === 'danger'
      ? colors.onPrimary
      : variant === 'secondary'
        ? colors.primary
        : colors.text;

  return (
    <SpringPressable
      disabled={disabled || loading}
      accessibilityRole="button"
      style={[
        styles.buttonBase,
        {
          backgroundColor: bgColor,
          borderColor,
          borderWidth: variant === 'secondary' || variant === 'outline' ? 1 : 0,
          opacity: disabled ? 0.6 : 1,
        },
        variant === 'primary' ? Shadows.card : undefined,
        style,
      ]}
      {...rest}
    >
      {children ?? (
        <>
          {loading ? (
            <ActivityIndicator size="small" color={fgColor} />
          ) : (
            icon && <Ionicons name={icon} size={18} color={fgColor} />
          )}
          {label ? (
            <Text style={[styles.buttonText, { color: fgColor }, textStyle]} numberOfLines={1}>
              {label}
            </Text>
          ) : null}
        </>
      )}
    </SpringPressable>
  );
};

interface GardenModalCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * Clean modal/bottom-sheet container matching the Botanical Pastel surface language.
 */
export const GardenModalCard: React.FC<GardenModalCardProps> = ({ children, style }) => {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.modalCard,
        { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
        Shadows.hero,
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  outerWrap: {
    position: 'relative',
  },
  box: {
    borderWidth: 1,
  },
  modalCard: {
    position: 'relative',
    borderWidth: 1,
    borderRadius: Radius.xl,
  },
  buttonBase: {
    minHeight: TouchTarget.minSize,
    borderRadius: Radius.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.base,
    gap: Spacing.xs + 2,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '700',
  },
});
