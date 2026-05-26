import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl, ActivityIndicator } from 'react-native';
import { threatsAPI, alertsAPI } from '../api/client';
import { sendLocalNotification } from '../hooks/useNotifications';
import { useAuth } from '../hooks/useAuth';
import { C, severityColor } from '../theme';

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const [data, setData] = useState({ score: 100, threats: [], alerts: [], unread: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const prevUnread = React.useRef(0);

  const fetchData = useCallback(async () => {
    try {
      const [threatRes, alertRes] = await Promise.all([
        threatsAPI.list({ limit: 20 }),
        alertsAPI.list()
      ]);
      setData({
        score: threatRes.score,
        threats: threatRes.threats,
        alerts: alertRes.alerts,
        unread: alertRes.unread
      });
      // Fire local notification if new unread alerts appeared
      if (alertRes.unread > prevUnread.current && prevUnread.current >= 0) {
        const newest = alertRes.alerts.find(a => !a.read);
        if (newest) sendLocalNotification(newest.title, newest.message || '', newest.severity);
      }
      prevUnread.current = alertRes.unread;
    } catch (err) {
      console.error('[BALOGUN] Fetch error:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const id = setInterval(fetchData, 30000);
    return () => clearInterval(id);
  }, [fetchData]);

  const onRefresh = () => { setRefreshing(true); fetchData(); };

  const scoreColor = data.score >= 80 ? C.accent : data.score >= 50 ? C.warning : C.danger;

  if (loading) {
    return <View style={styles.loading}><ActivityIndicator color={C.accent} size="large" /></View>;
  }

  return (
    <ScrollView style={styles.root} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.accent} />}>
      {/* Security Score Card */}
      <View style={styles.scoreCard}>
        <Text style={styles.scoreLabel}>SECURITY SCORE</Text>
        <Text style={[styles.scoreValue, { color: scoreColor }]}>{data.score}</Text>
        <Text style={[styles.scoreStatus, { color: scoreColor }]}>
          {data.score >= 80 ? '● SECURE' : data.score >= 50 ? '● THREATS DETECTED' : '● CRITICAL — ACTION REQUIRED'}
        </Text>
      </View>

      {/* Stats row */}
      <View style={styles.statsRow}>
        <StatBox label="CRITICAL" value={data.threats.filter(t => t.severity === 'CRITICAL').length} color={C.danger} />
        <StatBox label="HIGH" value={data.threats.filter(t => t.severity === 'HIGH').length} color="#ff6400" />
        <StatBox label="UNREAD" value={data.unread} color={data.unread > 0 ? C.danger : C.accent} />
      </View>

      {/* Recent alerts */}
      <SectionHeader title="RECENT ALERTS" onMore={() => navigation.navigate('Alerts')} />
      {data.alerts.length === 0 ? (
        <EmptyState text="NO ACTIVE ALERTS — SYSTEM CLEAR" />
      ) : data.alerts.slice(0, 5).map(alert => (
        <TouchableOpacity key={alert.id} style={[styles.alertRow, { opacity: alert.read ? 0.45 : 1 }]} onPress={() => navigation.navigate('AlertDetail', { alert })}>
          <View style={[styles.severityDot, { backgroundColor: severityColor(alert.severity) }]} />
          <View style={{ flex: 1 }}>
            <Text style={styles.alertTitle} numberOfLines={1}>{alert.title}</Text>
            <Text style={styles.alertMeta}>{new Date(alert.timestamp).toLocaleString()}</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>
      ))}

      {/* Recent threats */}
      <SectionHeader title="THREAT FEED" onMore={() => navigation.navigate('Incidents')} />
      {data.threats.length === 0 ? (
        <EmptyState text="NO THREATS DETECTED" />
      ) : data.threats.slice(0, 8).map(t => (
        <View key={t.id} style={styles.threatRow}>
          <Text style={[styles.severityBadge, { color: severityColor(t.severity), borderColor: severityColor(t.severity) }]}>{t.severity}</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.threatTitle} numberOfLines={1}>{t.title}</Text>
            <Text style={styles.threatMeta}>{t.type} • {t.platform} • {new Date(t.timestamp).toLocaleTimeString()}</Text>
          </View>
        </View>
      ))}

      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

function StatBox({ label, value, color }) {
  return (
    <View style={styles.statBox}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function SectionHeader({ title, onMore }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <TouchableOpacity onPress={onMore}><Text style={styles.seeAll}>SEE ALL ›</Text></TouchableOpacity>
    </View>
  );
}

function EmptyState({ text }) {
  return <Text style={styles.emptyText}>{text}</Text>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bgBase },
  loading: { flex: 1, backgroundColor: C.bgBase, alignItems: 'center', justifyContent: 'center' },
  scoreCard: {
    margin: 16, backgroundColor: C.bgCard, borderWidth: 1, borderColor: C.border,
    borderRadius: 12, padding: 24, alignItems: 'center'
  },
  scoreLabel: { fontFamily: 'monospace', fontSize: 10, color: C.textMuted, letterSpacing: 2, marginBottom: 8 },
  scoreValue: { fontFamily: 'monospace', fontSize: 56, fontWeight: '700' },
  scoreStatus: { fontFamily: 'monospace', fontSize: 12, marginTop: 6, letterSpacing: 1 },
  statsRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 10, marginBottom: 4 },
  statBox: { flex: 1, backgroundColor: C.bgCard, borderWidth: 1, borderColor: C.border, borderRadius: 10, padding: 14, alignItems: 'center' },
  statValue: { fontFamily: 'monospace', fontSize: 28, fontWeight: '700' },
  statLabel: { fontFamily: 'monospace', fontSize: 9, color: C.textMuted, letterSpacing: 1.5, marginTop: 4 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14 },
  sectionTitle: { fontFamily: 'monospace', fontSize: 11, fontWeight: '700', color: C.accent, letterSpacing: 2 },
  seeAll: { fontFamily: 'monospace', fontSize: 11, color: C.textMuted },
  alertRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.bgCard, marginHorizontal: 16, marginBottom: 6, borderRadius: 8, padding: 14, borderWidth: 1, borderColor: C.border },
  severityDot: { width: 8, height: 8, borderRadius: 4, marginRight: 12 },
  alertTitle: { color: C.textPrimary, fontWeight: '600', fontSize: 14 },
  alertMeta: { color: C.textMuted, fontFamily: 'monospace', fontSize: 11, marginTop: 2 },
  chevron: { color: C.textMuted, fontSize: 20 },
  threatRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: 'rgba(0,255,136,0.05)', gap: 12 },
  severityBadge: { fontFamily: 'monospace', fontSize: 10, fontWeight: '700', borderWidth: 1, borderRadius: 3, paddingHorizontal: 6, paddingVertical: 2 },
  threatTitle: { color: C.textPrimary, fontSize: 13, fontWeight: '600' },
  threatMeta: { color: C.textMuted, fontFamily: 'monospace', fontSize: 10, marginTop: 2 },
  emptyText: { textAlign: 'center', color: C.textMuted, fontFamily: 'monospace', fontSize: 12, padding: 24 }
});
