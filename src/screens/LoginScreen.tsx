import { LogIn, MapPinned } from 'lucide-react-native';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ApiError } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { Banner, Button, Field } from '../ui/components';
import { useTheme } from '../ui/theme';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const { colors, spacing, radius, typography } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit() {
    setError(null);
    setSubmitting(true);
    try {
      await signIn(email.trim(), password);
      // On success the root navigator swaps to the tabs automatically.
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not sign in.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={[styles.container, { padding: spacing(3) }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.brand}>
          <View
            style={[styles.logo, { backgroundColor: colors.primary, borderRadius: radius.lg, marginBottom: spacing(2) }]}
          >
            <MapPinned size={34} color={colors.onPrimary} strokeWidth={2.2} />
          </View>
          <Text style={[typography.display, { color: colors.text }]}>MSP Field</Text>
          <Text
            style={[typography.body, { color: colors.textMuted, textAlign: 'center', marginTop: spacing(0.5) }]}
          >
            Sign in to your employee account
          </Text>
        </View>

        {error ? <Banner message={error} kind="danger" /> : null}

        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
          placeholder="you@company.com"
        />
        <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry placeholder="••••••••" />
        <Button
          title="Sign In"
          onPress={submit}
          loading={submitting}
          disabled={!email || !password}
          size="lg"
          icon={LogIn}
          style={{ marginTop: spacing(1) }}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flexGrow: 1, justifyContent: 'center' },
  brand: { alignItems: 'center', marginBottom: 32 },
  logo: { width: 72, height: 72, alignItems: 'center', justifyContent: 'center' },
});
