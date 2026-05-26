import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { alertsAPI } from '../api/client';
import { C, severityColor } from '../theme';

export default function AlertDetailScreen({ route, navigation }) {
  const { alert } = route.params;
  const color = severityColor(alert.severity);

  const handleMarkRead = async () => {
    await alertsAPI.markRead(alert.id).catch(() => {});
    navigation.goBack();
  };

  return (
    <ScrollView style={styles.root}>
      <View style={[styles.header, { borderLeftColor: color }]}>
        <View style={[styles.badge, { borderColor: color }]}>
          <Text style={[styles.badgeText, { color }]}>{alert.severity}</Text>
        </View>
        <Text style={styles.title}>{alert.title}</Text>
        <Text style={styles.timestamp}>{new Date(alert.timestamp).toLocaleString()}</Text>
      </View>

      <View style={styles.section}>
        <Label>THREAT DETAIL</Label>
        <Text style={styles.body}>{alert.message || 'No additional detail available.'}</Text>
      </View>

      <View style={styles.section}>
        <Label>RECOMMENDED ACTION</Label>
        <Text style={styles.body}>
          {alert.severity === 'CRITICAL'
            ? 'Immediately isolate the affected system from the network. Review active connections and terminate any suspicious processes. Rotate credentials if credential theft is suspected.'
            : alert.severity === 'HIGH'
            ? 'Investigate the flagged activity within 24 hours. Check active network connections and review recent process activity on the affected device.'
            : 'Monitor and log the activity. Review at next scheduled security audit.'}
        </Text>
      </View>

      <View style={styles.actions}>
        {!alert.read && (
          <TouchableOpacity style={styles.primaryBtn} onPress={handleMarkRead}>
            <Text style={styles.primaryBtnText}>MARK AS READ</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.secondaryBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.secondaryBtnText}>BACK</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

function Label({ children }) {
  return <Text style={{ fontFamily: 'monospace', fontSize: 10, color: '#4a5a50', letterSpacing: 2, marginBottom: 8 }}>{children}</Text>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bgBase },
  header: { margin: 16, backgroundColor: C.bgCard, borderRadius: 10, padding: 20, borderLeftWidth: 4, borderTopLeftRadius: 0, borderBottomLeftRadius: 0 },
  badge: { borderWidth: 1, borderRadius: 3, alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 3, marginBottom: 12 },
  badgeText: { fontFamily: 'monospace', fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  title: { color: C.textPrimary, fontSize: 17, fontWeight: '700', lineHeight: 24, marginBottom: 8 },
  timestamp: { color: C.textMuted, fontFamily: 'monospace', fontSize: 11 },
  section: { marginHorizontal: 16, marginBottom: 16, backgroundColor: C.bgCard, borderWidth: 1, borderColor: C.border, borderRadius: 10, padding: 18 },
  body: { color: C.textSecondary, fontFamily: 'monospace', fontSize: 13, lineHeight: 20 },
  actions: { padding: 16, gap: 10 },
  primaryBtn: { backgroundColor: C.accent, borderRadius: 8, paddingVertical: 14, alignItems: 'center' },
  primaryBtnText: { color: '#0a0d0f', fontFamily: 'monospace', fontWeight: '700', fontSize: 12, letterSpacing: 2 },
  secondaryBtn: { backgroundColor: C.bgCard, borderWidth: 1, borderColor: C.border, borderRadius: 8, paddingVertical: 14, alignItems: 'center' },
  secondaryBtnText: { color: C.textMuted, fontFamily: 'monospace', fontSize: 12, letterSpacing: 2 }
});
