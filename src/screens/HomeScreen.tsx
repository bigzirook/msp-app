import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Clock, LogIn, LogOut, MapPin, Navigation, Timer } from 'lucide-react-native';
import React, { useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ApiError } from '../api/client';
import { checkIn, checkOut, sendPing, todaysAttendance } from '../api/endpoints';
import { useAuth } from '../auth/AuthContext';
import { getCoords, LocationError, tryGetCoords } from '../lib/location';
import { Avatar, Banner, Button, Card, ScreenHeader, StatusPill } from '../ui/components';
import { useTheme } from '../ui/theme';

function time(iso: string | null): string {
  return iso ? new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—';
}

export default function HomeScreen() {
  const { user, signOut } = useAuth();
  const { colors, spacing, typography } = useTheme();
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
      <View style={[styles.center, { backgroundColor: colors.bg, padding: spacing(3) }]}>
        <Banner
          message="Your account isn't linked to an employee record, so attendance and visits are unavailable. Ask an administrator to link your login."
          kind="warning"
        />
        <Button title="Sign Out" onPress={signOut} variant="ghost" icon={LogOut} />
      </View>
    );
  }

  const fullName = `${employee.first_name}${employee.last_name ? ' ' + employee.last_name : ''}`;
  const status = isClosed
    ? { label: 'Completed', kind: 'success' as const, icon: CheckCircle2 }
    : isOpen
      ? { label: 'Checked in', kind: 'primary' as const, icon: Clock }
      : { label: 'Not started', kind: 'muted' as const, icon: Timer };

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { padding: spacing(2), backgroundColor: colors.bg }]}
      refreshControl={
        <RefreshControl
          refreshing={attendanceQuery.isFetching}
          onRefresh={() => attendanceQuery.refetch()}
          tintColor={colors.primary}
        />
      }
    >
      <ScreenHeader
        title={`Hi, ${employee.first_name}`}
        subtitle={`${employee.designation?.name ?? 'Employee'}${
          employee.department?.name ? ` · ${employee.department.name}` : ''
        }`}
        right={<Avatar name={fullName} />}
      />

      {banner ? <Banner message={banner} kind="danger" /> : null}

      <Card title="Today" icon={Clock}>
        <View style={[styles.pillRow, { marginBottom: spacing(1.5) }]}>
          <StatusPill label={status.label} kind={status.kind} icon={status.icon} />
        </View>

        <Row label="Checked in" value={time(today?.check_in_at ?? null)} colors={colors} spacing={spacing} typography={typography} />
        <Row label="Checked out" value={time(today?.check_out_at ?? null)} colors={colors} spacing={spacing} typography={typography} />
        {today?.work_hours != null ? (
          <Row label="Work hours" value={String(today.work_hours)} colors={colors} spacing={spacing} typography={typography} />
        ) : null}

        <View style={{ marginTop: spacing(1.5) }}>
          {isClosed ? (
            <Banner message="You've completed today's attendance." kind="success" icon={CheckCircle2} />
          ) : isOpen ? (
            <Button
              title="Check Out"
              variant="danger"
              icon={LogOut}
              onPress={() => checkOutMut.mutate()}
              loading={checkOutMut.isPending}
            />
          ) : (
            <Button
              title="Check In"
              variant="success"
              icon={LogIn}
              onPress={() => checkInMut.mutate()}
              loading={checkInMut.isPending}
            />
          )}
        </View>
      </Card>

      <Card title="Location" icon={MapPin}>
        <Text style={[typography.body, { color: colors.textMuted, fontSize: 14, marginBottom: spacing(1.5) }]}>
          Share your current position with the office.
        </Text>
        <Button
          title="Share My Location"
          variant="secondary"
          icon={Navigation}
          onPress={() => pingMut.mutate()}
          loading={pingMut.isPending}
        />
      </Card>

      <Button title="Sign Out" onPress={signOut} variant="ghost" icon={LogOut} style={{ marginTop: spacing(1) }} />
    </ScrollView>
  );
}

function Row({
  label,
  value,
  colors,
  spacing,
  typography,
}: {
  label: string;
  value: string;
  colors: ReturnType<typeof useTheme>['colors'];
  spacing: ReturnType<typeof useTheme>['spacing'];
  typography: ReturnType<typeof useTheme>['typography'];
}) {
  return (
    <View style={[styles.row, { paddingVertical: spacing(0.75) }]}>
      <Text style={[typography.body, { color: colors.textMuted, fontSize: 14 }]}>{label}</Text>
      <Text style={[typography.body, { color: colors.text, fontWeight: '600', fontSize: 15 }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1 },
  center: { flex: 1, justifyContent: 'center' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pillRow: { flexDirection: 'row' },
});
