import { useQuery } from '@tanstack/react-query';
import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { routeHistory } from '../api/endpoints';
import type { LocationPing } from '../api/types';
import { useAuth } from '../auth/AuthContext';
import { Banner, Card } from '../ui/components';
import { colors, spacing } from '../ui/theme';

export default function RouteScreen() {
  const { user } = useAuth();
  const employee = user?.employee ?? null;

  const historyQuery = useQuery({
    queryKey: ['route', employee?.id],
    queryFn: () => routeHistory(employee!.id),
    enabled: !!employee,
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
      data={historyQuery.data ?? []}
      keyExtractor={(p) => String(p.id)}
      refreshing={historyQuery.isFetching}
      onRefresh={() => historyQuery.refetch()}
      ListHeaderComponent={<Text style={styles.title}>My Route History</Text>}
      ListEmptyComponent={
        historyQuery.isLoading ? null : (
          <Text style={styles.empty}>No location points yet. Use “Share My Location” on the Home tab.</Text>
        )
      }
      renderItem={({ item }: { item: LocationPing }) => (
        <Card>
          <Text style={styles.coords}>
            {Number(item.lat).toFixed(5)}, {Number(item.lng).toFixed(5)}
          </Text>
          <View style={styles.row}>
            <Text style={styles.muted}>{item.recorded_at ? new Date(item.recorded_at).toLocaleString() : '—'}</Text>
            {item.accuracy != null ? <Text style={styles.muted}>±{Number(item.accuracy).toFixed(0)} m</Text> : null}
          </View>
        </Card>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing(2), flexGrow: 1 },
  center: { flex: 1, justifyContent: 'center', padding: spacing(3), backgroundColor: colors.bg },
  title: { fontSize: 20, fontWeight: '700', color: colors.text, marginBottom: spacing(1.5) },
  coords: { fontSize: 16, fontWeight: '600', color: colors.text },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing(0.5) },
  muted: { color: colors.muted, fontSize: 13 },
  empty: { textAlign: 'center', color: colors.muted, marginTop: spacing(3) },
});
