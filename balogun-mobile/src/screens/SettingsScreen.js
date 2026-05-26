import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { C } from '../theme';

export default function SettingsScreen() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert('LOGOUT', 'Disconnect from BALOGUN and clear credentials?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'LOGOUT', style: 'destructive', onPress: logout }
    ]);
  };

  return (
    <View style={styles.root}>
      <View style={styles.card}>
        <Row label="OPERATOR" value={user?.email || '—'} />
        <Row label="USER ID" value={user?.id?.slice(0, 8) + '...' || '—'} />
        <Row label="REGISTERED" value={user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'} />
      </View>

      <View style={styles.card}>
        <Row label="PLATFORM" value="iOS / Android" />
        <Row label="PUSH NOTIFICATIONS" value="Enabled" valueColor={C.accent} />
        <Row label="JAHDA OS INTEGRATION" value="Active" valueColor={C.accent} />
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>DISCONNECT & LOGOUT</Text>
      </TouchableOpacity>

      <Text style={styles.version}>BALOGUN v1.0.0 — Threat Intelligence Suite</Text>
    </View>
  );
}

function Row({ label, value, valueColor }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, valueColor ? { color: valueColor } : {}]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bgBase, padding: 16 },
  card: { backgroundColor: C.bgCard, borderWidth: 1, borderColor: C.border, borderRadius: 10, marginBottom: 16, overflow: 'hidden' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14, borderBottomWidth: 1, borderBottomColor: 'rgba(0,255,136,0.06)' },
  rowLabel: { fontFamily: 'monospace', fontSize: 11, color: C.textMuted, letterSpacing: 1 },
  rowValue: { fontFamily: 'monospace', fontSize: 12, color: C.textSecondary, flex: 1, textAlign: 'right' },
  logoutBtn: { backgroundColor: C.dangerDim, borderWidth: 1, borderColor: C.danger, borderRadius: 8, paddingVertical: 14, alignItems: 'center', marginTop: 8 },
  logoutText: { color: C.danger, fontFamily: 'monospace', fontWeight: '700', fontSize: 12, letterSpacing: 2 },
  version: { textAlign: 'center', color: C.textMuted, fontFamily: 'monospace', fontSize: 11, marginTop: 24 }
});
