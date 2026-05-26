import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { alertsAPI } from '../api/client';
import { useFocusEffect } from '@react-navigation/native';
import { C, severityColor } from '../theme';

export default function AlertsScreen({ navigation }) {
  const [alerts, setAlerts] = useState([]);
  const [unread, setUnread] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAlerts = useCallback(async () => {
    try {
      const res = await alertsAPI.list();
      setAlerts(res.alerts);
      setUnread(res.unread);
    } catch {}
    setRefreshing(false);
  }, []);

  useFocusEffect(useCallback(() => { fetchAlerts(); }, [fetchAlerts]));

  const handleMarkAllRead = async () => {
    await alertsAPI.markAllRead().catch(() => {});
    fetchAlerts();
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={[styles.row, { opacity: item.read ? 0.45 : 1 }]}
      onPress={() => navigation.navigate('AlertDetail', { alert: item })}>
      <View style={[styles.dot, { backgroundColor: severityColor(item.severity) }]} />
      <View style={{ flex: 1 }}>
        <Text style={styles.rowTitle} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.rowMeta}>{new Date(item.timestamp).toLocaleString()}</Text>
      </View>
      <Text style={{ color: C.textMuted, fontSize: 20 }}>›</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.root}>
      <View style={styles.topBar}>
        <Text style={styles.unreadText}>{unread} UNREAD</Text>
        {unread > 0 && (
          <TouchableOpacity onPress={handleMarkAllRead}>
            <Text style={styles.markAllBtn}>MARK ALL READ</Text>
          </TouchableOpacity>
        )}
      </View>
      <FlatList
        data={alerts}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchAlerts(); }} tintColor={C.accent} />}
        ListEmptyComponent={<Text style={styles.empty}>NO ALERTS — ALL CLEAR</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bgBase },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: C.border },
  unreadText: { fontFamily: 'monospace', fontSize: 12, color: C.textMuted, letterSpacing: 1 },
  markAllBtn: { fontFamily: 'monospace', fontSize: 11, color: C.accent },
  row: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.bgCard, marginHorizontal: 16, marginTop: 8, borderRadius: 8, padding: 14, borderWidth: 1, borderColor: C.border, gap: 12 },
  dot: { width: 8, height: 8, borderRadius: 4, flexShrink: 0 },
  rowTitle: { color: C.textPrimary, fontWeight: '600', fontSize: 13 },
  rowMeta: { color: C.textMuted, fontFamily: 'monospace', fontSize: 10, marginTop: 3 },
  empty: { textAlign: 'center', color: C.textMuted, fontFamily: 'monospace', fontSize: 12, marginTop: 60 }
});
