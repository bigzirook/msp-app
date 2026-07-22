import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ClipboardList, MapPin, Plus } from 'lucide-react-native';
import React, { useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { ApiError } from '../api/client';
import { createVisit, listVisits } from '../api/endpoints';
import type { VisitLog } from '../api/types';
import { useAuth } from '../auth/AuthContext';
import { tryGetCoords } from '../lib/location';
import { Banner, Button, Card, EmptyState, Field, StatusPill } from '../ui/components';
import { useTheme } from '../ui/theme';

export default function VisitsScreen() {
  const { user } = useAuth();
  const { colors, spacing, typography } = useTheme();
  const employee = user?.employee ?? null;
  const qc = useQueryClient();

  const [place, setPlace] = useState('');
  const [purpose, setPurpose] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const visitsQuery = useQuery({ queryKey: ['visits'], queryFn: listVisits, enabled: !!employee });

  const createMut = useMutation({
    mutationFn: async () => {
      const coords = await tryGetCoords();
      return createVisit(employee!.id, {
        place_label: place.trim(),
        purpose: purpose.trim(),
        notes: notes.trim(),
        coords,
      });
    },
    onSuccess: () => {
      setPlace('');
      setPurpose('');
      setNotes('');
      setError(null);
      qc.invalidateQueries({ queryKey: ['visits'] });
    },
    onError: (e) =>
      setError(e instanceof ApiError ? (e.firstError('place_label') ?? e.message) : 'Could not log visit.'),
  });

  if (!employee) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg, padding: spacing(3) }]}>
        <Banner message="No employee record is linked to your account." kind="warning" />
      </View>
    );
  }

  return (
    <FlatList
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={[styles.container, { padding: spacing(2) }]}
      data={visitsQuery.data ?? []}
      keyExtractor={(v) => String(v.id)}
      refreshing={visitsQuery.isFetching}
      onRefresh={() => visitsQuery.refetch()}
      ListHeaderComponent={
        <Card title="Log a Visit" icon={ClipboardList}>
          {error ? <Banner message={error} kind="danger" /> : null}
          <Field label="Place" value={place} onChangeText={setPlace} placeholder="e.g. Acme HQ, Sector 5" />
          <Field label="Purpose" value={purpose} onChangeText={setPurpose} placeholder="e.g. Demo, delivery" />
          <Field label="Notes" value={notes} onChangeText={setNotes} placeholder="Optional" multiline />
          <Button
            title="Save Visit"
            icon={Plus}
            onPress={() => createMut.mutate()}
            loading={createMut.isPending}
            disabled={!place.trim()}
          />
        </Card>
      }
      ListEmptyComponent={
        visitsQuery.isLoading ? null : (
          <EmptyState
            icon={MapPin}
            title="No visits yet"
            message="Log your first visit using the form above."
          />
        )
      }
      renderItem={({ item }: { item: VisitLog }) => (
        <Card>
          <View style={styles.visitHead}>
            <MapPin size={16} color={colors.primary} strokeWidth={2.2} style={{ marginTop: 2 }} />
            <Text style={[typography.heading, { color: colors.text, flex: 1, fontSize: 16 }]}>
              {item.place_label}
            </Text>
            {item.purpose ? <StatusPill label={item.purpose} kind="primary" /> : null}
          </View>
          {item.notes ? (
            <Text style={[typography.body, { color: colors.textMuted, fontSize: 14, marginTop: spacing(1) }]}>
              {item.notes}
            </Text>
          ) : null}
          <Text style={[typography.caption, { color: colors.textSubtle, marginTop: spacing(1.25) }]}>
            {item.checked_in_at ? new Date(item.checked_in_at).toLocaleString() : ''}
          </Text>
        </Card>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1 },
  center: { flex: 1, justifyContent: 'center' },
  visitHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
