import { useQuery } from '@tanstack/react-query';
import { MapPin, Navigation } from 'lucide-react-native';
import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { routeHistory } from '../api/endpoints';
import type { LocationPing } from '../api/types';
import { useAuth } from '../auth/AuthContext';
import { Banner, Card, EmptyState, ScreenHeader, StatusPill } from '../ui/components';
import { monoFont, useTheme } from '../ui/theme';

export default function RouteScreen() {
  const { user } = useAuth();
  const { colors, spacing, typography } = useTheme();
  const employee = user?.employee ?? null;

  const historyQuery = useQuery({
    queryKey: ['route', employee?.id],
    queryFn: () => routeHistory(employee!.id),
    enabled: !!employee,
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
      data={historyQuery.data ?? []}
      keyExtractor={(p) => String(p.id)}
      refreshing={historyQuery.isFetching}
      onRefresh={() => historyQuery.refetch()}
      ListHeaderComponent={<ScreenHeader title="Route History" subtitle="Your recent shared locations" />}
      ListEmptyComponent={
        historyQuery.isLoading ? null : (
          <EmptyState
            icon={Navigation}
            title="No location points yet"
            message="Use “Share My Location” on the Home tab to start recording your route."
          />
        )
      }
      renderItem={({ item }: { item: LocationPing }) => (
        <Card>
          <View style={styles.head}>
            <MapPin size={16} color={colors.primary} strokeWidth={2.2} />
            <Text style={[styles.coords, { color: colors.text }]}>
              {Number(item.lat).toFixed(5)}, {Number(item.lng).toFixed(5)}
            </Text>
            {item.accuracy != null ? (
              <StatusPill label={`±${Number(item.accuracy).toFixed(0)} m`} kind="muted" />
            ) : null}
          </View>
          <Text style={[typography.caption, { color: colors.textSubtle, marginTop: spacing(1) }]}>
            {item.recorded_at ? new Date(item.recorded_at).toLocaleString() : '—'}
          </Text>
        </Card>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1 },
  center: { flex: 1, justifyContent: 'center' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  coords: { flex: 1, fontSize: 15, fontWeight: '600', fontFamily: monoFont },
});
