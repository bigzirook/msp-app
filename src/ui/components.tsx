import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { colors, spacing } from './theme';

export function Button({
  title,
  onPress,
  loading,
  disabled,
  variant = 'primary',
}: {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: 'primary' | 'success' | 'danger' | 'muted';
}) {
  const bg = { primary: colors.primary, success: colors.success, danger: colors.danger, muted: colors.muted }[variant];
  const off = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      style={[styles.btn, { backgroundColor: bg, opacity: off ? 0.6 : 1 }]}
    >
      {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>{title}</Text>}
    </Pressable>
  );
}

export function Field({ label, error, ...props }: TextInputProps & { label: string; error?: string }) {
  return (
    <View style={{ marginBottom: spacing(2) }}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, error ? { borderColor: colors.danger } : null]}
        placeholderTextColor={colors.muted}
        {...props}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

export function Card({ children }: { children: React.ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

export function Banner({ message, kind = 'muted' }: { message: string; kind?: 'danger' | 'success' | 'muted' }) {
  const c = { danger: colors.danger, success: colors.success, muted: colors.muted }[kind];
  return (
    <View style={[styles.banner, { borderColor: c }]}>
      <Text style={{ color: c }}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  btn: { paddingVertical: spacing(1.75), borderRadius: 10, alignItems: 'center', marginBottom: spacing(1.5) },
  btnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  label: { color: colors.text, fontWeight: '500', marginBottom: spacing(0.75) },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: spacing(1.5),
    paddingVertical: spacing(1.25),
    color: colors.text,
    backgroundColor: colors.card,
    fontSize: 16,
  },
  error: { color: colors.danger, marginTop: spacing(0.5), fontSize: 13 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: spacing(2),
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing(2),
  },
  banner: { borderWidth: 1, borderRadius: 10, padding: spacing(1.5), marginBottom: spacing(2) },
});
