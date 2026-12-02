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
import LottieView from 'lottie-react-native';
import { Ionicons } from '@expo/vector-icons';
import { Radius, Shadows, Spacing, TouchTarget, useTheme } from '../constants/theme';
import { SpringPressable } from './Motion';

const SPROUT_TOP_SOURCE = require('../../assets/lottie/json/sprout_top.json');
const GRASS_LEFT_SOURCE = require('../../assets/lottie/json/grass-left.json');
const GRASS_RIGHT_SOURCE = require('../../assets/lottie/json/grass-right.json');

export type GardenVariant = 'input' | 'card' | 'modal' | 'minimal' | 'chip';

interface GardenSproutsProps {
  /** Preset layout for grass/sprout clusters on borders */
  variant?: GardenVariant;
  /** Optional placement for compact 'chip' variant (default 'right') */
  align?: 'left' | 'right' | 'both';
}

/**
 * Nature UI animated Lottie grass & daisy tufts peeking out along borders.
 * Always pointerEvents="none" and relies on parent having overflow: 'visible'.
 */
export const GardenSprouts: React.FC<GardenSproutsProps> = ({
  variant = 'card',
  align = 'right',
}) => {
  const { isDark } = useTheme();
  const lottieOpacity = isDark ? 0.88 : 1;

  if (variant === 'chip') {
    return (
      <View style={[StyleSheet.absoluteFill, styles.layer, { opacity: lottieOpacity }]} pointerEvents="none">
        {(align === 'left' || align === 'both') && (
          <View style={styles.chipTopLeft}>
            <LottieView
              source={SPROUT_TOP_SOURCE}
              autoPlay
              loop
              speed={0.9}
              style={styles.chipSproutSize}
            />
          </View>
        )}
        {(align === 'right' || align === 'both') && (
          <View style={styles.chipTopRight}>
            <LottieView
              source={align === 'both' ? GRASS_RIGHT_SOURCE : SPROUT_TOP_SOURCE}
              autoPlay
              loop
              speed={0.85}
              style={align === 'both' ? styles.chipRightGrassSize : styles.chipSproutSize}
            />
          </View>
        )}
      </View>
    );
  }

  if (variant === 'modal') {
    return (
      <View style={[StyleSheet.absoluteFill, styles.layer, { opacity: lottieOpacity }]} pointerEvents="none">
        {/* Top-left large grass + white daisy */}
        <View style={styles.modalTopLeftGrass}>
          <LottieView
            source={GRASS_LEFT_SOURCE}
            autoPlay
            loop
            speed={0.85}
            style={styles.grassLeftSize}
          />
        </View>

        {/* Top-center small sprout */}
        <View style={styles.modalTopCenterSprout}>
          <LottieView
            source={SPROUT_TOP_SOURCE}
            autoPlay
            loop
            speed={0.95}
            style={styles.sproutTopSize}
          />
        </View>

        {/* Top-right small grass + white daisy */}
        <View style={styles.modalTopRightGrass}>
          <LottieView
            source={GRASS_RIGHT_SOURCE}
            autoPlay
            loop
            speed={0.9}
            style={styles.grassRightSize}
          />
        </View>
      </View>
    );
  }

  if (variant === 'minimal') {
    return (
      <View style={[StyleSheet.absoluteFill, styles.layer, { opacity: lottieOpacity }]} pointerEvents="none">
        <View style={styles.inputTopLeftSprout}>
          <LottieView
            source={SPROUT_TOP_SOURCE}
            autoPlay
            loop
            speed={0.9}
            style={styles.sproutTopSmallSize}
          />
        </View>
        <View style={styles.topRightGrass}>
          <LottieView
            source={GRASS_RIGHT_SOURCE}
            autoPlay
            loop
            speed={0.85}
            style={styles.grassRightSmallSize}
          />
        </View>
      </View>
    );
  }

  // 'card' and 'input' variants: top sprout + bottom-left big grass + right grass/daisy
  return (
    <View style={[StyleSheet.absoluteFill, styles.layer, { opacity: lottieOpacity }]} pointerEvents="none">
      {/* Top border sprout */}
      <View style={variant === 'input' ? styles.inputTopLeftSprout : styles.topLeftSprout}>
        <LottieView
          source={SPROUT_TOP_SOURCE}
          autoPlay
          loop
          speed={0.95}
          style={variant === 'input' ? styles.sproutTopSmallSize : styles.sproutTopSize}
        />
      </View>

      {/* Top-right grass tuft on cards so cards always have grass on top too */}
      {variant === 'card' && (
        <View style={styles.topRightGrass}>
          <LottieView
            source={GRASS_RIGHT_SOURCE}
            autoPlay
            loop
            speed={0.88}
            style={styles.grassRightSmallSize}
          />
        </View>
      )}

      {/* Bottom-left large grass + white daisy */}
      <View style={styles.bottomLeftGrass}>
        <LottieView
          source={GRASS_LEFT_SOURCE}
          autoPlay
          loop
          speed={0.85}
          style={variant === 'input' ? styles.grassLeftSmallSize : styles.grassLeftSize}
        />
      </View>

      {/* Bottom-right small grass + white daisy */}
      <View style={styles.bottomRightGrass}>
        <LottieView
          source={GRASS_RIGHT_SOURCE}
          autoPlay
          loop
          speed={0.92}
          style={variant === 'input' ? styles.grassRightSmallSize : styles.grassRightSize}
        />
      </View>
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
 * Minimalist Nature UI container: cream/surface fill, leaf-green border,
 * soft shadow, and animated Lottie grass/sprout clusters on the border.
 */
export const GardenBox: React.FC<GardenBoxProps> = ({
  children,
  variant = 'card',
  align,
  tone = 'hero',
  style,
  contentStyle,
}) => {
  const { colors, isDark } = useTheme();
  const useSurface = variant === 'input' || tone !== 'hero';

  return (
    <View style={[styles.outerWrap, style]}>
      <View
        style={[
          styles.box,
          {
            backgroundColor: useSurface ? colors.surface : colors.heroBackground,
            borderColor:
              tone === 'hero' ? (isDark ? colors.heroBorder : '#A8CC83') : colors.border,
            borderWidth: tone === 'hero' ? 1.5 : 1,
            borderRadius: variant === 'input' ? Radius.xxl : Radius.xl,
            overflow: tone === 'grouped' ? 'hidden' : 'visible',
          },
          Shadows.card,
          contentStyle,
        ]}
      >
        {children}
      </View>
      <GardenSprouts variant={variant} align={align} />
    </View>
  );
};

export const GardenCard: React.FC<Omit<GardenBoxProps, 'tone'> & { tone?: 'hero' | 'surface' | 'grouped' }> = ({
  variant = 'minimal',
  tone = 'surface',
  ...props
}) => <GardenBox variant={variant} tone={tone} {...props} />;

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
 * Shared Nature UI button with SpringPressable motion and aligned top-border Lottie sprout.
 */
export const GardenButton: React.FC<GardenButtonProps> = ({
  variant = 'primary',
  sproutAlign = 'right',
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
        style,
      ]}
      {...rest}
    >
      {sproutAlign !== 'none' && <GardenSprouts variant="chip" align={sproutAlign} />}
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
 * Shared modal/bottom-sheet container with consistent top-border Lottie sprouts.
 */
export const GardenModalCard: React.FC<GardenModalCardProps> = ({ children, style }) => {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.modalCard,
        { backgroundColor: colors.surface, borderColor: colors.border },
        style,
      ]}
    >
      <GardenSprouts variant="modal" />
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  outerWrap: {
    position: 'relative',
    overflow: 'visible',
  },
  box: {
    borderWidth: 1.5,
  },
  layer: {
    overflow: 'visible',
    zIndex: 10,
  },
  // Lottie intrinsic aspect ratios:
  // sprout_top: 120x70 (1.71), grass-left: 160x140 (1.14), grass-right: 150x80 (1.875)
  sproutTopSize: {
    width: 44,
    height: 26,
  },
  sproutTopSmallSize: {
    width: 36,
    height: 21,
  },
  grassLeftSize: {
    width: 46,
    height: 40,
  },
  grassLeftSmallSize: {
    width: 38,
    height: 33,
  },
  grassRightSize: {
    width: 48,
    height: 26,
  },
  grassRightSmallSize: {
    width: 40,
    height: 21,
  },
  chipSproutSize: {
    width: 26,
    height: 15,
  },
  chipRightGrassSize: {
    width: 30,
    height: 16,
  },

  modalCard: {
    position: 'relative',
    overflow: 'visible',
    borderWidth: 1,
  },
  buttonBase: {
    position: 'relative',
    overflow: 'visible',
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
  // Positions — anchored flush on the border so stems never float above it
  topLeftSprout: {
    position: 'absolute',
    top: -21,
    left: 18,
  },
  inputTopLeftSprout: {
    position: 'absolute',
    top: -17,
    left: 20,
  },
  topRightGrass: {
    position: 'absolute',
    top: -17,
    right: 16,
  },
  bottomLeftGrass: {
    position: 'absolute',
    bottom: -4,
    left: -8,
  },
  bottomRightGrass: {
    position: 'absolute',
    bottom: -3,
    right: 14,
  },

  // Modal / Bottom-sheet top-border lush arrangement
  modalTopLeftGrass: {
    position: 'absolute',
    top: -34,
    left: 14,
  },
  modalTopCenterSprout: {
    position: 'absolute',
    top: -21,
    left: '44%',
  },
  modalTopRightGrass: {
    position: 'absolute',
    top: -20,
    right: 14,
  },

  // Compact chip / filter / button top-border sprouts (inset past corner radius)
  chipTopLeft: {
    position: 'absolute',
    top: -12,
    left: 16,
  },
  chipTopRight: {
    position: 'absolute',
    top: -12,
    right: 16,
  },
});
