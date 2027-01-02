import { useState } from 'react';
import { ScrollView, View, Text, TextInput, Pressable, StyleSheet, Switch, Alert } from 'react-native';
import { router } from 'expo-router';
import * as LocalAuthentication from 'expo-local-authentication';
import { evaluatePasswordStrength, isBusinessEmail } from '@loopfi/sdui-schema';
import { LOOPFI_THEME } from '../src/theme';

const PROFESSION_OPTIONS = ['Angel Investor', 'Physician / Surgeon', 'Private Equity Partner', 'Tech Executive'];

const LOCAL_ZIP_MAP: Record<string, string> = {
  '30301': 'Atlanta, GA (US)',
  '10001': 'New York, NY (US)',
  '94105': 'San Francisco, CA (US)',
  '500081': 'Hyderabad, TS (IN)'
};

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
      <Text style={styles.kicker}>STEP 2 • ACCOUNT &amp; BIO</Text>
      <Text style={styles.title}>Account Setup &amp; Bio</Text>

      <View style={styles.card}>
        <TextInput style={styles.input} placeholder="Choose unique username" placeholderTextColor={LOOPFI_THEME.subtle} autoCapitalize="none" value={username} onChangeText={setUsername} />
        <TextInput style={styles.input} placeholder="Password (upper, number, symbol)" placeholderTextColor={LOOPFI_THEME.subtle} secureTextEntry value={password} onChangeText={setPassword} />
        <Text style={[styles.helper, { color: strength.level === 'HIGH' ? LOOPFI_THEME.success : strength.level === 'MEDIUM' ? LOOPFI_THEME.warning : LOOPFI_THEME.danger }]}>
          Password strength: {strength.level}
        </Text>
        <TextInput style={[styles.input, !bizValid && styles.inputError]} placeholder="Business email (no Gmail/Yahoo)" placeholderTextColor={LOOPFI_THEME.subtle} keyboardType="email-address" autoCapitalize="none" value={bizEmail} onChangeText={setBizEmail} />
        {!bizValid && (
          <Text style={[styles.helper, { color: LOOPFI_THEME.danger }]}>
            Business email only — free email providers are not accepted.
          </Text>
        )}
        <TextInput style={styles.input} placeholder="Date of Birth (YYYY-MM-DD)" placeholderTextColor={LOOPFI_THEME.subtle} value={dob} onChangeText={setDob} />
        <View style={styles.row}>
          <TextInput style={[styles.input, { width: 120 }]} placeholder="Zip / Pin" placeholderTextColor={LOOPFI_THEME.subtle} value={postalCode} onChangeText={handlePostalChange} />
          <Text style={styles.lookupText}>{cityState}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Professions (multi-select)</Text>
        <View style={styles.chipWrap}>
          {PROFESSION_OPTIONS.map((p) => {
            const active = professions.includes(p);
            return (
              <Pressable key={p} onPress={() => toggleProfession(p)} style={[styles.chip, active && styles.chipActive]}>
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{p}</Text>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>Show full profile in deal rosters</Text>
          <Switch value={fullProfileVisible} onValueChange={setFullProfileVisible} trackColor={{ true: LOOPFI_THEME.blue }} />
        </View>
        <View style={styles.toggleRow}>
          <Text style={styles.toggleLabel}>Enable Face ID / Biometric quick login</Text>
          <Switch value={biometricsEnabled} onValueChange={handleBiometricToggle} trackColor={{ true: LOOPFI_THEME.blue }} />
        </View>
      </View>

      <Pressable style={styles.primaryBtn} onPress={() => router.replace('/(tabs)/deals')}>
        <Text style={styles.primaryText}>Save Bio &amp; Go to Deals →</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: LOOPFI_THEME.ice },
  content: { padding: 20, gap: 12, paddingTop: 52, paddingBottom: 32 },
  kicker: { color: LOOPFI_THEME.blue, fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  title: { color: LOOPFI_THEME.ink, fontSize: 24, fontWeight: '700', marginBottom: 4 },
  card: { backgroundColor: LOOPFI_THEME.white, borderColor: LOOPFI_THEME.border, borderWidth: 1, borderRadius: 16, padding: 16, gap: 10 },
  label: { color: LOOPFI_THEME.ink, fontSize: 13, fontWeight: '700' },
  input: { backgroundColor: LOOPFI_THEME.ice, borderColor: LOOPFI_THEME.border, borderWidth: 1, borderRadius: 10, padding: 12, color: LOOPFI_THEME.ink, fontSize: 14 },
  inputError: { borderColor: LOOPFI_THEME.danger },
  helper: { fontSize: 12, fontWeight: '600', marginTop: -4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  lookupText: { color: LOOPFI_THEME.muted, fontSize: 13, flex: 1 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: LOOPFI_THEME.border, backgroundColor: LOOPFI_THEME.ice },
  chipActive: { backgroundColor: LOOPFI_THEME.blue, borderColor: LOOPFI_THEME.blue },
  chipText: { color: LOOPFI_THEME.muted, fontSize: 12, fontWeight: '600' },
  chipTextActive: { color: LOOPFI_THEME.white },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
  toggleLabel: { color: LOOPFI_THEME.ink, fontSize: 13, flex: 1, paddingRight: 10 },
  primaryBtn: { backgroundColor: LOOPFI_THEME.blue, paddingVertical: 14, borderRadius: 999, alignItems: 'center', marginTop: 4 },
  primaryText: { color: LOOPFI_THEME.white, fontWeight: '700', fontSize: 15 }
});
