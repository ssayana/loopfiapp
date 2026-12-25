import { useState } from 'react';
import { ScrollView, View, Text, TextInput, Pressable, StyleSheet, Switch, Alert } from 'react-native';
import { router } from 'expo-router';
import * as LocalAuthentication from 'expo-local-authentication';
import { evaluatePasswordStrength, isBusinessEmail } from '@loopfi/sdui-schema';

const PROFESSION_OPTIONS = ['Angel Investor', 'Physician / Surgeon', 'Private Equity Partner', 'Tech Executive'];

const LOCAL_ZIP_MAP: Record<string, string> = {
  '30301': 'Atlanta, GA (US)',
  '10001': 'New York, NY (US)',
  '94105': 'San Francisco, CA (US)',
  '500081': 'Hyderabad, TS (IN)'
};

/**
 * Phase 1 Account Setup & Bio (KYC intentionally skipped — ENABLE_KYC=false).
 * Supports password strength meter, business email check, zip lookup,
 * multi-profession tags, editable DOB (YYYY-MM-DD), visibility consent, and Face ID / Biometrics.
 */
export default function SetupScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [bizEmail, setBizEmail] = useState('');
  const [dob, setDob] = useState('1988-05-14');
  const [postalCode, setPostalCode] = useState('30301');
  const [cityState, setCityState] = useState('Atlanta, GA (US)');
  const [professions, setProfessions] = useState<string[]>(['Angel Investor']);
  const [fullProfileVisible, setFullProfileVisible] = useState(true);
  const [biometricsEnabled, setBiometricsEnabled] = useState(false);

  const strength = evaluatePasswordStrength(password);
  const bizValid = !bizEmail || isBusinessEmail(bizEmail);

  const toggleProfession = (name: string) => {
    setProfessions((prev) =>
      prev.includes(name) ? prev.filter((p) => p !== name) : [...prev, name]
    );
  };

  const handlePostalChange = (code: string) => {
    setPostalCode(code);
    if (LOCAL_ZIP_MAP[code]) {
      setCityState(LOCAL_ZIP_MAP[code]);
    }
  };

  const handleBiometricToggle = async (value: boolean) => {
    if (!value) {
      setBiometricsEnabled(false);
      return;
    }
    const compatible = await LocalAuthentication.hasHardwareAsync();
    const enrolled = await LocalAuthentication.isEnrolledAsync();
    if (!compatible || !enrolled) {
      Alert.alert('Biometrics Unavailable', 'Device biometrics are not enrolled. You can use a 4-digit PIN instead.');
      return;
    }
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Enable LoopFI Quick Login'
    });
    setBiometricsEnabled(result.success);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.kicker}>Step 2 • KYC Skipped</Text>
      <Text style={styles.title}>Account Setup & Bio</Text>

      <TextInput
        style={styles.input}
        placeholder="Choose unique username"
        placeholderTextColor="#71717a"
        autoCapitalize="none"
        value={username}
        onChangeText={setUsername}
      />

      <TextInput
        style={styles.input}
        placeholder="Password (upper, number, symbol)"
        placeholderTextColor="#71717a"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <Text
        style={[
          styles.helper,
          { color: strength.level === 'HIGH' ? '#4ade80' : strength.level === 'MEDIUM' ? '#fbbf24' : '#f87171' }
        ]}
      >
        Password strength: {strength.level}
      </Text>

      <TextInput
        style={[styles.input, !bizValid && styles.inputError]}
        placeholder="Business email (no Gmail/Yahoo)"
        placeholderTextColor="#71717a"
        keyboardType="email-address"
        autoCapitalize="none"
        value={bizEmail}
        onChangeText={setBizEmail}
      />
      {!bizValid && (
        <Text style={[styles.helper, { color: '#f87171' }]}>
          Business email only — free email providers are not accepted.
        </Text>
      )}

      <TextInput
        style={styles.input}
        placeholder="Date of Birth (YYYY-MM-DD)"
        placeholderTextColor="#71717a"
        value={dob}
        onChangeText={setDob}
      />

      <View style={styles.row}>
        <TextInput
          style={[styles.input, { width: 120 }]}
          placeholder="Zip / Pin"
          placeholderTextColor="#71717a"
          value={postalCode}
          onChangeText={handlePostalChange}
        />
        <Text style={styles.lookupText}>{cityState}</Text>
      </View>

      <Text style={styles.label}>Professions (multi-select)</Text>
      <View style={styles.chipWrap}>
        {PROFESSION_OPTIONS.map((p) => {
          const active = professions.includes(p);
          return (
            <Pressable
              key={p}
              onPress={() => toggleProfession(p)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{p}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.toggleRow}>
        <Text style={styles.toggleLabel}>Show full profile in deal rosters</Text>
        <Switch value={fullProfileVisible} onValueChange={setFullProfileVisible} />
      </View>

      <View style={styles.toggleRow}>
        <Text style={styles.toggleLabel}>Enable Face ID / Biometric quick login</Text>
        <Switch value={biometricsEnabled} onValueChange={handleBiometricToggle} />
      </View>

      <Pressable
        style={styles.primaryBtn}
        onPress={() => router.replace('/(tabs)/deals')}
      >
        <Text style={styles.primaryText}>Save Bio & Go to Deals →</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#09090b' },
  content: { padding: 20, gap: 12, paddingTop: 52 },
  kicker: { color: '#a1a1aa', fontSize: 12 },
  title: { color: '#fafafa', fontSize: 24, fontWeight: '700', marginBottom: 4 },
  label: { color: '#d4d4d8', fontSize: 13, fontWeight: '600', marginTop: 4 },
  input: { backgroundColor: '#18181b', borderColor: '#3f3f46', borderWidth: 1, borderRadius: 10, padding: 12, color: '#fafafa', fontSize: 14 },
  inputError: { borderColor: '#ef4444' },
  helper: { fontSize: 12, marginTop: -6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  lookupText: { color: '#a1a1aa', fontSize: 13, flex: 1 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: '#3f3f46' },
  chipActive: { backgroundColor: '#fafafa', borderColor: '#fafafa' },
  chipText: { color: '#a1a1aa', fontSize: 12, fontWeight: '600' },
  chipTextActive: { color: '#09090b' },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 },
  toggleLabel: { color: '#e4e4e7', fontSize: 13, flex: 1, paddingRight: 10 },
  primaryBtn: { backgroundColor: '#fafafa', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  primaryText: { color: '#09090b', fontWeight: '700', fontSize: 15 }
});
