import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import React, { useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ApiError } from '../api/client';
import { checkIn, checkOut, sendPing, todaysAttendance } from '../api/endpoints';
import { useAuth } from '../auth/AuthContext';
import { getCoords, LocationError, tryGetCoords } from '../lib/location';
import { Banner, Button, Card } from '../ui/components';
import { colors, spacing } from '../ui/theme';

function time(iso: string | null): string {
  return iso ? new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—';
}

export default function HomeScreen() {
  const { user, signOut } = useAuth();
  const employee = user?.employee ?? null;
  const qc = useQueryClient();
  const [banner, setBanner] = useState<string | null>(null);

  const attendanceQuery = useQuery({
    queryKey: ['attendance', 'today'],
    queryFn: todaysAttendance,
    enabled: !!employee,
  });

  const today = attendanceQuery.data ?? null;
  const isOpen = !!today?.check_in_at && !today?.check_out_at;
  const isClosed = !!today?.check_in_at && !!today?.check_out_at;

  const checkInMut = useMutation({
    mutationFn: async () => checkIn(employee!.id, await tryGetCoords()),
    onSuccess: () => {
      setBanner(null);
      qc.invalidateQueries({ queryKey: ['attendance'] });
    },
    onError: (e) => setBanner(e instanceof ApiError ? e.message : 'Check-in failed.'),
  });

  const checkOutMut = useMutation({
    mutationFn: async () => checkOut(employee!.id, await tryGetCoords()),
    onSuccess: () => {
      setBanner(null);
      qc.invalidateQueries({ queryKey: ['attendance'] });
    },
    onError: (e) => setBanner(e instanceof ApiError ? e.message : 'Check-out failed.'),
  });

  const pingMut = useMutation({
    mutationFn: async () => sendPing(await getCoords()),
    onSuccess: () => Alert.alert('Location shared', 'Your current location was recorded.'),
    onError: (e) =>
      Alert.alert(
        'Could not share location',
        e instanceof LocationError || e instanceof ApiError ? e.message : 'Failed.',
      ),
  });

  if (!employee) {
    return (
      <View style={styles.center}>
        <Banner
          message="Your account isn't linked to an employee record, so attendance and visits are unavailable. Ask an administrator to link your login."
          kind="danger"
        />
        <Button title="Sign Out" onPress={signOut} variant="muted" />
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl refreshing={attendanceQuery.isFetching} onRefresh={() => attendanceQuery.refetch()} />
      }
    >
      <Text style={styles.hello}>Hi, {employee.first_name}</Text>
      <Text style={styles.role}>
        {employee.designation?.name ?? 'Employee'}
        {employee.department?.name ? ` — ${employee.department.name}` : ''}
      </Text>

      {banner ? <Banner message={banner} kind="danger" /> : null}

      <Card>
        <Text style={styles.cardTitle}>Today</Text>
        <View style={styles.row}>
          <Text style={styles.muted}>Checked in</Text>
          <Text style={styles.value}>{time(today?.check_in_at ?? null)}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.muted}>Checked out</Text>
          <Text style={styles.value}>{time(today?.check_out_at ?? null)}</Text>
        </View>
        {today?.work_hours != null ? (
          <View style={styles.row}>
            <Text style={styles.muted}>Work hours</Text>
            <Text style={styles.value}>{today.work_hours}</Text>
          </View>
        ) : null}

        <View style={{ marginTop: spacing(1.5) }}>
          {isClosed ? (
            <Banner message="You've completed today's attendance." kind="success" />
          ) : isOpen ? (
            <Button
              title="Check Out"
              variant="danger"
              onPress={() => checkOutMut.mutate()}
              loading={checkOutMut.isPending}
            />
          ) : (
            <Button
              title="Check In"
              variant="success"
              onPress={() => checkInMut.mutate()}
              loading={checkInMut.isPending}
            />
          )}
        </View>
      </Card>

      <Card>
        <Text style={styles.cardTitle}>Location</Text>
        <Button title="Share My Location" onPress={() => pingMut.mutate()} loading={pingMut.isPending} />
      </Card>

      <Button title="Sign Out" onPress={signOut} variant="muted" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing(2), backgroundColor: colors.bg, flexGrow: 1 },
  center: { flex: 1, justifyContent: 'center', padding: spacing(3), backgroundColor: colors.bg },
  hello: { fontSize: 26, fontWeight: '700', color: colors.text },
  role: { fontSize: 15, color: colors.muted, marginBottom: spacing(2) },
  cardTitle: { fontSize: 18, fontWeight: '600', color: colors.text, marginBottom: spacing(1.5) },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing(0.75) },
  muted: { color: colors.muted },
  value: { color: colors.text, fontWeight: '600' },
});
