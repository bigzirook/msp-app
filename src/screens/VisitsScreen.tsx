import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import React, { useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { ApiError } from '../api/client';
import { createVisit, listVisits } from '../api/endpoints';
import type { VisitLog } from '../api/types';
import { useAuth } from '../auth/AuthContext';
import { tryGetCoords } from '../lib/location';
import { Banner, Button, Card, Field } from '../ui/components';
import { colors, spacing } from '../ui/theme';

export default function VisitsScreen() {
  const { user } = useAuth();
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
      <View style={styles.center}>
        <Banner message="No employee record is linked to your account." kind="danger" />
      </View>
    );
  }

  return (
    <FlatList
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={styles.container}
      data={visitsQuery.data ?? []}
      keyExtractor={(v) => String(v.id)}
      refreshing={visitsQuery.isFetching}
      onRefresh={() => visitsQuery.refetch()}
      ListHeaderComponent={
        <Card>
          <Text style={styles.cardTitle}>Log a Visit</Text>
          {error ? <Banner message={error} kind="danger" /> : null}
          <Field label="Place" value={place} onChangeText={setPlace} placeholder="e.g. Acme HQ, Sector 5" />
          <Field label="Purpose" value={purpose} onChangeText={setPurpose} placeholder="e.g. Demo, delivery" />
          <Field label="Notes" value={notes} onChangeText={setNotes} placeholder="Optional" multiline />
          <Button
            title="Save Visit"
            onPress={() => createMut.mutate()}
            loading={createMut.isPending}
            disabled={!place.trim()}
          />
        </Card>
      }
      ListEmptyComponent={visitsQuery.isLoading ? null : <Text style={styles.empty}>No visits logged yet.</Text>}
      renderItem={({ item }: { item: VisitLog }) => (
        <Card>
          <Text style={styles.place}>{item.place_label}</Text>
          {item.purpose ? <Text style={styles.muted}>{item.purpose}</Text> : null}
          {item.notes ? <Text style={styles.notes}>{item.notes}</Text> : null}
          <Text style={styles.when}>{item.checked_in_at ? new Date(item.checked_in_at).toLocaleString() : ''}</Text>
        </Card>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing(2), flexGrow: 1 },
  center: { flex: 1, justifyContent: 'center', padding: spacing(3), backgroundColor: colors.bg },
  cardTitle: { fontSize: 18, fontWeight: '600', color: colors.text, marginBottom: spacing(1.5) },
  place: { fontSize: 16, fontWeight: '600', color: colors.text },
  muted: { color: colors.muted, marginTop: spacing(0.5) },
  notes: { color: colors.text, marginTop: spacing(0.5) },
  when: { color: colors.muted, fontSize: 12, marginTop: spacing(1) },
  empty: { textAlign: 'center', color: colors.muted, marginTop: spacing(3) },
});
