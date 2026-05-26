import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { C } from '../theme';

export default function LoginScreen() {
  const [mode, setMode] = useState('login');
  const [apiUrl, setApiUrl] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();

  const handleSubmit = async () => {
    if (!apiUrl.trim() || !email.trim() || !password.trim()) {
      setError('All fields required');
      return;
    }
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') await login(apiUrl.trim(), email.trim(), password);
      else await register(apiUrl.trim(), email.trim(), password);
    } catch (err) {
      setError(err.error || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.logoArea}>
          <Text style={styles.logoIcon}>⬡</Text>
          <Text style={styles.title}>BALOGUN</Text>
          <Text style={styles.subtitle}>THREAT INTELLIGENCE SUITE</Text>
        </View>

        <View style={styles.tabs}>
          <TouchableOpacity style={[styles.tab, mode === 'login' && styles.tabActive]} onPress={() => setMode('login')}>
            <Text style={[styles.tabText, mode === 'login' && styles.tabTextActive]}>LOGIN</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.tab, mode === 'register' && styles.tabActive]} onPress={() => setMode('register')}>
            <Text style={[styles.tabText, mode === 'register' && styles.tabTextActive]}>REGISTER</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.form}>
          <Field label="BACKEND API URL" value={apiUrl} onChangeText={setApiUrl} placeholder="https://your-backend.vercel.app" autoCapitalize="none" keyboardType="url" />
          <Field label="EMAIL" value={email} onChangeText={setEmail} placeholder="operator@domain.com" autoCapitalize="none" keyboardType="email-address" />
          <Field label="PASSWORD" value={password} onChangeText={setPassword} placeholder="••••••••" secureTextEntry />

          {!!error && <View style={styles.errorBox}><Text style={styles.errorText}>{error}</Text></View>}

          <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={loading}>
            {loading ? <ActivityIndicator color="#0a0d0f" /> : (
              <Text style={styles.submitText}>{mode === 'login' ? 'ENTER COMMAND CENTER' : 'CREATE OPERATOR ACCOUNT'}</Text>
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.footer}>BALOGUN v1.0 — Integrated with Jahda OS</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, ...props }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput style={styles.input} placeholderTextColor={C.textMuted} {...props} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bgBase },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 28 },
  logoArea: { alignItems: 'center', marginBottom: 36 },
  logoIcon: { fontSize: 52, color: C.accent },
  title: { fontFamily: 'monospace', fontSize: 28, fontWeight: '700', color: C.accent, letterSpacing: 4, marginTop: 4 },
  subtitle: { fontFamily: 'monospace', fontSize: 10, color: C.textMuted, letterSpacing: 3, marginTop: 4 },
  tabs: { flexDirection: 'row', borderWidth: 1, borderColor: C.border, borderRadius: 6, overflow: 'hidden', marginBottom: 24 },
  tab: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  tabActive: { backgroundColor: C.accentDim },
  tabText: { fontFamily: 'monospace', fontSize: 12, fontWeight: '700', color: C.textMuted, letterSpacing: 2 },
  tabTextActive: { color: C.accent },
  form: { marginBottom: 24 },
  fieldLabel: { fontFamily: 'monospace', fontSize: 10, color: C.textMuted, letterSpacing: 2, marginBottom: 6 },
  input: { backgroundColor: C.bgElevated, borderWidth: 1, borderColor: C.border, borderRadius: 6, paddingHorizontal: 14, paddingVertical: 11, color: C.textPrimary, fontFamily: 'monospace', fontSize: 13 },
  errorBox: { backgroundColor: C.dangerDim, borderWidth: 1, borderColor: C.danger, borderRadius: 5, padding: 10, marginBottom: 14 },
  errorText: { color: C.danger, fontFamily: 'monospace', fontSize: 12 },
  submitBtn: { backgroundColor: C.accent, borderRadius: 6, paddingVertical: 13, alignItems: 'center', marginTop: 6 },
  submitText: { color: '#0a0d0f', fontFamily: 'monospace', fontWeight: '700', fontSize: 12, letterSpacing: 2 },
  footer: { textAlign: 'center', color: C.textMuted, fontFamily: 'monospace', fontSize: 11 }
});
