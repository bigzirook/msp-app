import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { LucideIcon } from 'lucide-react-native';
import { useTheme } from './theme';

// --- Button ------------------------------------------------------------------
type ButtonVariant = 'primary' | 'success' | 'danger' | 'secondary' | 'ghost';
type ButtonSize = 'md' | 'lg';

export function Button({
  title,
  onPress,
  loading,
  disabled,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  style,
}: {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: LucideIcon;
  style?: ViewStyle;
}) {
  const { colors, spacing, radius, typography } = useTheme();
  const off = disabled || loading;

  // Solid vs tinted/ghost surfaces.
  const solid = { primary: colors.primary, success: colors.success, danger: colors.danger };
  const bg =
    variant === 'secondary'
      ? colors.primaryTint
      : variant === 'ghost'
        ? 'transparent'
        : solid[variant as 'primary' | 'success' | 'danger'];
  const fg =
    variant === 'secondary' ? colors.primary : variant === 'ghost' ? colors.textMuted : colors.onPrimary;

  const vpad = size === 'lg' ? spacing(1.9) : spacing(1.5);

  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      style={({ pressed }) => [
        styles.btn,
        {
          backgroundColor: bg,
          borderRadius: radius.md,
          paddingVertical: vpad,
          opacity: off ? 0.55 : pressed ? 0.85 : 1,
          borderWidth: variant === 'ghost' ? 1 : 0,
          borderColor: colors.border,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <View style={styles.btnInner}>
          {Icon ? <Icon size={18} color={fg} strokeWidth={2.2} /> : null}
          <Text style={[typography.label, { color: fg, fontSize: 16, fontWeight: '600' }]}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

// --- Field -------------------------------------------------------------------
export function Field({ label, error, ...props }: TextInputProps & { label: string; error?: string }) {
  const { colors, spacing, radius, typography } = useTheme();
  const [focused, setFocused] = useState(false);
  const borderColor = error ? colors.danger : focused ? colors.primary : colors.border;

  return (
    <View style={{ marginBottom: spacing(2) }}>
      <Text style={[typography.label, { color: colors.textMuted, marginBottom: spacing(0.75) }]}>{label}</Text>
      <TextInput
        style={[
          styles.input,
          typography.body,
          {
            borderColor,
            borderRadius: radius.md,
            color: colors.text,
            backgroundColor: colors.card,
            paddingHorizontal: spacing(1.75),
            paddingVertical: spacing(1.25),
          },
          props.multiline ? { minHeight: spacing(11), textAlignVertical: 'top' } : null,
        ]}
        placeholderTextColor={colors.textSubtle}
        onFocus={(e) => {
          setFocused(true);
          props.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          props.onBlur?.(e);
        }}
        {...props}
      />
      {error ? (
        <Text style={[typography.caption, { color: colors.danger, marginTop: spacing(0.5) }]}>{error}</Text>
      ) : null}
    </View>
  );
}

// --- Card --------------------------------------------------------------------
export function Card({
  children,
  title,
  icon: Icon,
  style,
}: {
  children: React.ReactNode;
  title?: string;
  icon?: LucideIcon;
  style?: ViewStyle;
}) {
  const { colors, spacing, radius, typography, elevation } = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: colors.card,
          borderRadius: radius.lg,
          padding: spacing(2),
          borderWidth: 1,
          borderColor: colors.borderSubtle,
          marginBottom: spacing(2),
        },
        elevation.sm,
        style,
      ]}
    >
      {title ? (
        <View style={[styles.cardHeader, { marginBottom: spacing(1.5) }]}>
          {Icon ? <Icon size={18} color={colors.primary} strokeWidth={2.2} /> : null}
          <Text style={[typography.heading, { color: colors.text }]}>{title}</Text>
        </View>
      ) : null}
      {children}
    </View>
  );
}

// --- Banner ------------------------------------------------------------------
type BannerKind = 'danger' | 'success' | 'muted' | 'warning' | 'info';

export function Banner({
  message,
  kind = 'muted',
  icon: Icon,
}: {
  message: string;
  kind?: BannerKind;
  icon?: LucideIcon;
}) {
  const { colors, spacing, radius, typography } = useTheme();
  const map = {
    danger: { fg: colors.danger, bg: colors.dangerTint },
    success: { fg: colors.success, bg: colors.successTint },
    warning: { fg: colors.warning, bg: colors.warningTint },
    info: { fg: colors.info, bg: colors.infoTint },
    muted: { fg: colors.textMuted, bg: colors.borderSubtle },
  }[kind];

  return (
    <View
      style={[
        styles.banner,
        { backgroundColor: map.bg, borderRadius: radius.md, padding: spacing(1.5), marginBottom: spacing(2) },
      ]}
    >
      {Icon ? <Icon size={18} color={map.fg} strokeWidth={2.2} style={{ marginTop: 1 }} /> : null}
      <Text style={[typography.body, { color: map.fg, flex: 1, fontSize: 14 }]}>{message}</Text>
    </View>
  );
}

// --- StatusPill --------------------------------------------------------------
type PillKind = 'primary' | 'success' | 'danger' | 'warning' | 'muted';

export function StatusPill({ label, kind = 'muted', icon: Icon }: { label: string; kind?: PillKind; icon?: LucideIcon }) {
  const { colors, spacing, radius, typography } = useTheme();
  const map = {
    primary: { fg: colors.primary, bg: colors.primaryTint },
    success: { fg: colors.success, bg: colors.successTint },
    danger: { fg: colors.danger, bg: colors.dangerTint },
    warning: { fg: colors.warning, bg: colors.warningTint },
    muted: { fg: colors.textMuted, bg: colors.borderSubtle },
  }[kind];

  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: map.bg, borderRadius: radius.pill, paddingVertical: spacing(0.5), paddingHorizontal: spacing(1.25) },
      ]}
    >
      {Icon ? <Icon size={13} color={map.fg} strokeWidth={2.4} /> : null}
      <Text style={[typography.caption, { color: map.fg, fontWeight: '600' }]}>{label}</Text>
    </View>
  );
}

// --- ScreenHeader ------------------------------------------------------------
export function ScreenHeader({
  title,
  subtitle,
  right,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}) {
  const { colors, spacing, typography } = useTheme();
  return (
    <View style={[styles.screenHeader, { marginBottom: spacing(2) }]}>
      <View style={{ flex: 1 }}>
        <Text style={[typography.title, { color: colors.text }]}>{title}</Text>
        {subtitle ? (
          <Text style={[typography.body, { color: colors.textMuted, marginTop: spacing(0.25), fontSize: 14 }]}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}

// --- Avatar (initials circle) ------------------------------------------------
export function Avatar({ name, size = 48 }: { name: string; size?: number }) {
  const { colors, typography } = useTheme();
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');
  return (
    <View
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: colors.primaryTint },
      ]}
    >
      <Text style={[typography.heading, { color: colors.primary }]}>{initials || '?'}</Text>
    </View>
  );
}

// --- EmptyState --------------------------------------------------------------
export function EmptyState({
  title,
  message,
  icon: Icon,
}: {
  title: string;
  message?: string;
  icon?: LucideIcon;
}) {
  const { colors, spacing, radius, typography } = useTheme();
  return (
    <View style={[styles.empty, { paddingVertical: spacing(6) }]}>
      {Icon ? (
        <View
          style={[
            styles.emptyIcon,
            { backgroundColor: colors.primaryTint, borderRadius: radius.pill, marginBottom: spacing(2) },
          ]}
        >
          <Icon size={28} color={colors.primary} strokeWidth={1.8} />
        </View>
      ) : null}
      <Text style={[typography.heading, { color: colors.text, textAlign: 'center' }]}>{title}</Text>
      {message ? (
        <Text
          style={[
            typography.body,
            { color: colors.textMuted, textAlign: 'center', marginTop: spacing(0.75), fontSize: 14 },
          ]}
        >
          {message}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  btn: { alignItems: 'center', justifyContent: 'center' },
  btnInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: { borderWidth: 1 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  banner: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start' },
  screenHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { alignItems: 'center', justifyContent: 'center' },
  empty: { alignItems: 'center', paddingHorizontal: 24 },
  emptyIcon: { width: 64, height: 64, alignItems: 'center', justifyContent: 'center' },
});
