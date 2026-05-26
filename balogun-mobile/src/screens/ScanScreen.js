import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { scanAPI } from '../api/client';
import { C, severityColor } from '../theme';

const SCAN_TYPES = [
  { key: 'url', label: 'URL', placeholder: 'https://suspicious-domain.com' },
  { key: 'ip', label: 'IP ADDRESS', placeholder: '192.168.1.1' },
  { key: 'file', label: 'FILE HASH (SHA-256)', placeholder: '64-character hex hash' }
];

export default function ScanScreen() {
  const [activeType, setActiveType] = useState('url');
  const [value, setValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleScan = async () => {
    if (!value.trim()) return;
    setLoading(true); setError(''); setResult(null);
    try {
      let res;
      if (activeType === 'url') res = await scanAPI.url(value.trim());
      else if (activeType === 'ip') res = await scanAPI.ip(value.trim());
      else res = await scanAPI.file(value.trim());
      setResult(res);
    } catch (err) {
      setError(err.error || 'Scan failed — check API key configuration');
    } finally {
      setLoading(false);
    }
  };

  const typeConfig = SCAN_TYPES.find(t => t.key === activeType);
  const resultColor = result ? (
    result.threatLevel === 'malicious' ? C.danger :
    result.threatLevel === 'suspicious' ? '#ff6400' :
    result.threatLevel === 'low-risk' ? C.warning : C.accent
  ) : C.textMuted;

  return (
    <ScrollView style={styles.root} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Text style={styles.pageTitle}>SCAN CENTER</Text>
        <Text style={styles.pageSubtitle}>REPUTATION LOOKUP VIA VIRUSTOTAL</Text>
      </View>

      <View style={styles.typeTabs}>
        {SCAN_TYPES.map(t => (
          <TouchableOpacity key={t.key} style={[styles.typeTab, activeType === t.key && styles.typeTabActive]}
            onPress={() => { setActiveType(t.key); setValue(''); setResult(null); setError(''); }}>
            <Text style={[styles.typeTabText, activeType === t.key && styles.typeTabTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.inputCard}>
        <Text style={styles.inputLabel}>ENTER {typeConfig.label}</Text>
        <TextInput
          style={styles.input} value={value} onChangeText={setValue}
          placeholder={typeConfig.placeholder} placeholderTextColor={C.textMuted}
          autoCapitalize="none" autoCorrect={false}
          returnKeyType="search" onSubmitEditing={handleScan}
        />
        <TouchableOpacity style={[styles.scanBtn, (!value.trim() || loading) && { opacity: 0.5 }]}
          onPress={handleScan} disabled={!value.trim() || loading}>
          {loading ? <ActivityIndicator color="#0a0d0f" /> : <Text style={styles.scanBtnText}>INITIATE SCAN</Text>}
        </TouchableOpacity>
      </View>

      {!!error && (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {result && (
        <View style={[styles.resultCard, { borderColor: resultColor + '66' }]}>
          <View style={[styles.resultBadge, { borderColor: resultColor }]}>
            <Text style={[styles.resultBadgeText, { color: resultColor }]}>
              {(result.threatLevel || 'UNKNOWN').toUpperCase()}
            </Text>
          </View>
          <ResultRow label="MALICIOUS" value={result.malicious} valueColor={result.malicious > 0 ? C.danger : C.accent} />
          <ResultRow label="SUSPICIOUS" value={result.suspicious} valueColor={result.suspicious > 0 ? C.warning : C.textSecondary} />
          <ResultRow label="TOTAL ENGINES" value={result.total} />
          {result.country && <ResultRow label="COUNTRY" value={result.country} />}
          {result.asOwner && <ResultRow label="ASN OWNER" value={result.asOwner} />}
          {result.reputation !== undefined && <ResultRow label="REPUTATION" value={result.reputation} />}
          {result.name && <ResultRow label="FILE NAME" value={result.name} />}
          {result.type && <ResultRow label="FILE TYPE" value={result.type} />}
        </View>
      )}
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

function ResultRow({ label, value, valueColor }) {
  return (
    <View style={styles.resultRow}>
      <Text style={styles.resultLabel}>{label}</Text>
      <Text style={[styles.resultValue, valueColor ? { color: valueColor } : {}]}>{String(value)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bgBase },
  header: { padding: 16, paddingBottom: 4 },
  pageTitle: { fontFamily: 'monospace', fontSize: 20, fontWeight: '700', color: C.accent, letterSpacing: 2 },
  pageSubtitle: { fontFamily: 'monospace', fontSize: 10, color: C.textMuted, letterSpacing: 2, marginTop: 4 },
  typeTabs: { flexDirection: 'row', marginHorizontal: 16, marginVertical: 16, borderWidth: 1, borderColor: C.border, borderRadius: 6, overflow: 'hidden' },
  typeTab: { flex: 1, paddingVertical: 9, alignItems: 'center' },
  typeTabActive: { backgroundColor: C.accentDim },
  typeTabText: { fontFamily: 'monospace', fontSize: 9, color: C.textMuted, letterSpacing: 1 },
  typeTabTextActive: { color: C.accent, fontWeight: '700' },
  inputCard: { marginHorizontal: 16, backgroundColor: C.bgCard, borderWidth: 1, borderColor: C.border, borderRadius: 10, padding: 18, gap: 12 },
  inputLabel: { fontFamily: 'monospace', fontSize: 10, color: C.textMuted, letterSpacing: 2 },
  input: { backgroundColor: C.bgElevated, borderWidth: 1, borderColor: C.border, borderRadius: 6, padding: 12, color: C.textPrimary, fontFamily: 'monospace', fontSize: 12 },
  scanBtn: { backgroundColor: C.accent, borderRadius: 6, paddingVertical: 13, alignItems: 'center' },
  scanBtnText: { color: '#0a0d0f', fontFamily: 'monospace', fontWeight: '700', fontSize: 12, letterSpacing: 2 },
  errorCard: { margin: 16, backgroundColor: C.dangerDim, borderWidth: 1, borderColor: C.danger, borderRadius: 8, padding: 14 },
  errorText: { color: C.danger, fontFamily: 'monospace', fontSize: 12 },
  resultCard: { margin: 16, backgroundColor: C.bgCard, borderWidth: 1, borderRadius: 10, padding: 18, gap: 10 },
  resultBadge: { borderWidth: 1, borderRadius: 4, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, marginBottom: 4 },
  resultBadgeText: { fontFamily: 'monospace', fontSize: 12, fontWeight: '700', letterSpacing: 1.5 },
  resultRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: 'rgba(0,255,136,0.05)' },
  resultLabel: { fontFamily: 'monospace', fontSize: 11, color: C.textMuted },
  resultValue: { fontFamily: 'monospace', fontSize: 11, color: C.textSecondary, flex: 1, textAlign: 'right', flexWrap: 'wrap' }
});
