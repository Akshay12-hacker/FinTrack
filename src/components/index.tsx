// src/components/index.tsx
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Radius, Fonts, Spacing } from '../theme';

// ─── GradientButton ────────────────────────────────────────────────────────────
interface GradientButtonProps {
  label: string;
  onPress: () => void;
  loading?: boolean;
  style?: ViewStyle;
  disabled?: boolean;
}
export const GradientButton: React.FC<GradientButtonProps> = ({
  label,
  onPress,
  loading,
  style,
  disabled,
}) => (
  <TouchableOpacity
    onPress={onPress}
    disabled={disabled || loading}
    activeOpacity={0.85}
    style={[{ borderRadius: Radius.lg, overflow: 'hidden' }, style]}
  >
    <LinearGradient
      colors={['#a78bfa', '#f472b6']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={styles.gradBtn}
    >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text style={styles.gradBtnText}>{label}</Text>
      )}
    </LinearGradient>
  </TouchableOpacity>
);

// ─── Pill ──────────────────────────────────────────────────────────────────────
interface PillProps {
  label: string;
  active?: boolean;
  onPress?: () => void;
  activeColor?: string;
  style?: ViewStyle;
  emoji?: string;
}
export const Pill: React.FC<PillProps> = ({
  label,
  active,
  onPress,
  activeColor = Colors.accent,
  style,
  emoji,
}) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.7}
    style={[
      styles.pill,
      active && {
        backgroundColor: activeColor + '22',
        borderColor: activeColor,
      },
      style,
    ]}
  >
    {emoji && <Text style={{ fontSize: 13, marginRight: 4 }}>{emoji}</Text>}
    <Text
      style={[
        styles.pillText,
        active ? { color: activeColor } : { color: Colors.muted },
      ]}
    >
      {label}
    </Text>
  </TouchableOpacity>
);

// ─── SectionLabel ─────────────────────────────────────────────────────────────
export const SectionLabel: React.FC<{ children: string; style?: TextStyle }> = ({
  children,
  style,
}) => (
  <Text style={[styles.sectionLabel, style]}>{children.toUpperCase()}</Text>
);

// ─── Card ─────────────────────────────────────────────────────────────────────
interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
}
export const Card: React.FC<CardProps> = ({ children, style, onPress }) => {
  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.8}
        style={[styles.card, style]}
      >
        {children}
      </TouchableOpacity>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
};

// ─── BackHeader ───────────────────────────────────────────────────────────────
interface BackHeaderProps {
  title: string;
  onBack?: () => void;
  right?: React.ReactNode;
}
export const BackHeader: React.FC<BackHeaderProps> = ({
  title,
  onBack,
  right,
}) => (
  <View style={styles.backHeader}>
    {onBack && (
      <TouchableOpacity onPress={onBack} style={styles.backBtn} activeOpacity={0.7}>
        <Text style={styles.backArrow}>←</Text>
      </TouchableOpacity>
    )}
    <Text style={styles.backTitle}>{title}</Text>
    {right ?? <View style={{ width: 36 }} />}
  </View>
);

// ─── AmountDisplay ────────────────────────────────────────────────────────────
interface AmountDisplayProps {
  value: string;
  onPress?: () => void;
}
export const AmountDisplay: React.FC<AmountDisplayProps> = ({
  value,
  onPress,
}) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.8}
    style={styles.amountBox}
  >
    <Text style={styles.amountPrefix}>₹</Text>
    <Text style={styles.amountNum}>{value || '0'}</Text>
    <Text style={styles.amountCursor}>|</Text>
  </TouchableOpacity>
);

// ─── Tag Badge ────────────────────────────────────────────────────────────────
interface TagBadgeProps {
  label: string;
  color?: string;
}
export const TagBadge: React.FC<TagBadgeProps> = ({
  label,
  color = Colors.accent,
}) => (
  <View style={[styles.tagBadge, { backgroundColor: color + '22', borderColor: color + '55' }]}>
    <Text style={[styles.tagBadgeText, { color }]}>{label}</Text>
  </View>
);

// ─── Divider ──────────────────────────────────────────────────────────────────
export const Divider = () => (
  <View style={{ height: 1, backgroundColor: Colors.border, marginVertical: Spacing.md }} />
);

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  gradBtn: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
  },
  gradBtnText: {
    color: '#fff',
    fontSize: 16,
    ...Fonts.semibold,
    letterSpacing: 0.3,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface2,
    borderWidth: 1,
    borderColor: Colors.border,
    marginRight: 8,
    marginBottom: 8,
  },
  pillText: {
    fontSize: 12,
    ...Fonts.semibold,
  },
  sectionLabel: {
    fontSize: 11,
    ...Fonts.semibold,
    color: Colors.muted,
    letterSpacing: 0.9,
    marginBottom: Spacing.sm,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
  },
  backHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.surface,
    gap: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backArrow: {
    color: Colors.muted,
    fontSize: 18,
  },
  backTitle: {
    flex: 1,
    fontSize: 17,
    ...Fonts.bold,
    color: Colors.text,
  },
  amountBox: {
    backgroundColor: Colors.surface2,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 96,
  },
  amountPrefix: {
    fontSize: 24,
    color: Colors.muted,
    ...Fonts.medium,
    marginBottom: 4,
  },
  amountNum: {
    fontSize: 44,
    ...Fonts.extrabold,
    color: Colors.text,
    letterSpacing: -1,
    marginHorizontal: 4,
  },
  amountCursor: {
    fontSize: 36,
    color: Colors.accent,
    ...Fonts.bold,
    marginBottom: 2,
    opacity: 0.8,
  },
  tagBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.sm,
    borderWidth: 1,
  },
  tagBadgeText: {
    fontSize: 10,
    ...Fonts.bold,
  },
});
