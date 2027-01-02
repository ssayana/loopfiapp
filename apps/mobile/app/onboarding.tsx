import { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { LOOPFI_THEME } from '../src/theme';

type Step = 'role' | 'gate' | 'non_accredited' | 'consent';

export default function OnboardingScreen() {
  const [step, setStep] = useState<Step>('role');
  const [secReviewed, setSecReviewed] = useState(false);
  const [consented, setConsented] = useState(false);

  const openSecCriteria = () => {
    setSecReviewed(true);
    Alert.alert(
      'Accredited Investor Criteria (SEC)',
      'Income > $200k ($300k joint) for last 2 years, Net Worth > $1M excl. primary residence, or Series 7/65/82 license in good standing.'
    );
  };

  if (step === 'gate') {
    return (
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.kicker}>INVESTOR QUALIFICATION</Text>
          <Text style={styles.title}>Accredited Status</Text>
          <Text style={styles.muted}>Self-attestation required. Tap ? to view SEC criteria.</Text>
          <View style={styles.row}>
            <Pressable style={[styles.primaryBtn, { flex: 1 }]} onPress={() => setStep('consent')}>
              <Text style={styles.primaryText}>Accredited Investor</Text>
            </Pressable>
            <Pressable style={styles.iconBtn} onPress={openSecCriteria}>
              <Text style={styles.secondaryText}>?</Text>
            </Pressable>
          </View>
          <Pressable style={styles.secondaryBtn} onPress={() => setStep('non_accredited')}>
            <Text style={styles.secondaryText}>Non-Accredited Investor</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  if (step === 'non_accredited') {
    return (
      <View style={styles.container}>
        <View style={[styles.card, { borderColor: '#FCD34D' }]}>
          <Text style={[styles.title, { color: LOOPFI_THEME.warning }]}>Access Restricted</Text>
          <Text style={styles.muted}>
            Sorry, according to SEC guidelines, investing in startups is risky and only accredited
            investors are allowed to invest in startups on LoopFI.
          </Text>
          <Pressable style={styles.secondaryBtn} onPress={() => setStep('role')}>
            <Text style={styles.secondaryText}>Return to Start</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  if (step === 'consent') {
    return (
      <View style={styles.container}>
        <View style={styles.card}>
          <Text style={styles.title}>Accredited Consent</Text>
          <Pressable onPress={openSecCriteria}>
            <Text style={styles.link}>1. Review SEC Accredited Criteria (required)</Text>
          </Pressable>
          <Pressable
            disabled={!secReviewed}
            style={[styles.secondaryBtn, !secReviewed && { opacity: 0.45 }]}
            onPress={() => setConsented((v) => !v)}
          >
            <Text style={styles.secondaryText}>
              {consented ? '☑ ' : '☐ '}I agree to Privacy Policy, Terms &amp; e-delivery
            </Text>
          </Pressable>
          <Pressable
            disabled={!consented}
            style={[styles.primaryBtn, !consented && { opacity: 0.45 }]}
            onPress={() => router.replace('/setup')}
          >
            <Text style={styles.primaryText}>Continue to Account Setup →</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.brand}>LoopFI</Text>
        <Text style={styles.title}>Welcome</Text>
        <Text style={styles.muted}>
          Connecting Visionary Founders with Strategic Investors to Build the Future.
        </Text>
        <Pressable style={styles.primaryBtn} onPress={() => setStep('gate')}>
          <Text style={styles.primaryText}>I am an Investor</Text>
        </Pressable>
        <Pressable style={styles.secondaryBtn} onPress={() => router.replace('/setup')}>
          <Text style={styles.secondaryText}>I am a Founder</Text>
        </Pressable>
        <View style={styles.row}>
          <Pressable
            style={[styles.oauthBtn, { flex: 1 }]}
            onPress={() => Alert.alert('Google OAuth', 'Connect GOOGLE_CLIENT_ID in .env.local to launch native Google sign-in.')}
          >
            <Text style={styles.oauthText}>Google</Text>
          </Pressable>
          <Pressable
            style={[styles.oauthBtn, { flex: 1 }]}
            onPress={() => Alert.alert('LinkedIn OAuth', 'Connect LINKEDIN_CLIENT_ID in .env.local to launch LinkedIn sign-in.')}
          >
            <Text style={styles.oauthText}>LinkedIn</Text>
          </Pressable>
        </View>
        <Text style={styles.note}>Referral note: Please refer only Accredited Investors.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: LOOPFI_THEME.ice, padding: 20, justifyContent: 'center' },
  card: { backgroundColor: LOOPFI_THEME.white, borderWidth: 1, borderColor: LOOPFI_THEME.border, borderRadius: 20, padding: 22, gap: 13 },
  brand: { color: LOOPFI_THEME.blue, fontSize: 22, fontWeight: '800' },
  kicker: { color: LOOPFI_THEME.blue, fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  title: { color: LOOPFI_THEME.ink, fontSize: 23, fontWeight: '700' },
  muted: { color: LOOPFI_THEME.muted, fontSize: 14, lineHeight: 20 },
  row: { flexDirection: 'row', gap: 10 },
  primaryBtn: { backgroundColor: LOOPFI_THEME.blue, paddingVertical: 14, borderRadius: 999, alignItems: 'center' },
  primaryText: { color: LOOPFI_THEME.white, fontWeight: '700', fontSize: 15 },
  secondaryBtn: { backgroundColor: LOOPFI_THEME.ice, borderColor: LOOPFI_THEME.border, borderWidth: 1, paddingVertical: 14, borderRadius: 999, alignItems: 'center' },
  secondaryText: { color: LOOPFI_THEME.navy, fontWeight: '600', fontSize: 14 },
  oauthBtn: { backgroundColor: LOOPFI_THEME.white, borderColor: LOOPFI_THEME.border, borderWidth: 1, paddingVertical: 12, borderRadius: 999, alignItems: 'center' },
  oauthText: { color: LOOPFI_THEME.ink, fontWeight: '600', fontSize: 13 },
  iconBtn: { width: 50, backgroundColor: LOOPFI_THEME.ice, borderColor: LOOPFI_THEME.border, borderWidth: 1, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  link: { color: LOOPFI_THEME.blue, textDecorationLine: 'underline', fontSize: 14, fontWeight: '500' },
  note: { color: LOOPFI_THEME.subtle, fontSize: 12, textAlign: 'center', marginTop: 4 }
});
