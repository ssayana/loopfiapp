import { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';

type Step = 'role' | 'gate' | 'non_accredited' | 'consent';

/**
 * Phase 1 Onboarding (KYC excluded):
 * - Role Select (Investor / Founder) + Google & LinkedIn OAuth
 * - Accredited Investor Self-Attestation Gate with (?) SEC criteria dialog
 * - Consent checkbox enabled only after SEC link/dialog is viewed (12/02 feedback)
 * - Non-Accredited blocks progression with empathetic SEC notice
 */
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
        <Text style={styles.title}>Investor Qualification</Text>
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
    );
  }

  if (step === 'non_accredited') {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Access Restricted</Text>
        <Text style={styles.muted}>
          Sorry, according to SEC guidelines, investing in startups is risky and only accredited
          investors are allowed to invest in startups on LoopFI.
        </Text>
        <Pressable style={styles.secondaryBtn} onPress={() => setStep('role')}>
          <Text style={styles.secondaryText}>Return to Start</Text>
        </Pressable>
      </View>
    );
  }

  if (step === 'consent') {
    return (
      <View style={styles.container}>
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
            {consented ? '☑ ' : '☐ '}I agree to Privacy Policy, Terms & e-delivery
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
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to LoopFI</Text>
      <Text style={styles.muted}>Enterprise SaaS • HealthTech • ClimateTech</Text>
      <Pressable style={styles.primaryBtn} onPress={() => setStep('gate')}>
        <Text style={styles.primaryText}>I am an Investor</Text>
      </Pressable>
      <Pressable style={styles.secondaryBtn} onPress={() => router.replace('/setup')}>
        <Text style={styles.secondaryText}>I am a Founder</Text>
      </Pressable>
      <View style={styles.row}>
        <Pressable
          style={[styles.secondaryBtn, { flex: 1 }]}
          onPress={() => Alert.alert('Google OAuth', 'Connect GOOGLE_CLIENT_ID in .env.local to launch native Google sign-in.')}
        >
          <Text style={styles.secondaryText}>Google OAuth</Text>
        </Pressable>
        <Pressable
          style={[styles.secondaryBtn, { flex: 1 }]}
          onPress={() => Alert.alert('LinkedIn OAuth', 'Connect LINKEDIN_CLIENT_ID in .env.local to launch LinkedIn sign-in.')}
        >
          <Text style={styles.secondaryText}>LinkedIn OAuth</Text>
        </Pressable>
      </View>
      <Text style={styles.note}>Referral note: Please refer only Accredited Investors.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#09090b', padding: 24, justifyContent: 'center', gap: 14 },
  title: { color: '#fafafa', fontSize: 24, fontWeight: '700' },
  muted: { color: '#a1a1aa', fontSize: 14, lineHeight: 20 },
  row: { flexDirection: 'row', gap: 10 },
  primaryBtn: { backgroundColor: '#fafafa', paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  primaryText: { color: '#09090b', fontWeight: '700', fontSize: 15 },
  secondaryBtn: { borderColor: '#3f3f46', borderWidth: 1, paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  secondaryText: { color: '#fafafa', fontWeight: '600', fontSize: 14 },
  iconBtn: { width: 50, borderColor: '#3f3f46', borderWidth: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  link: { color: '#60a5fa', textDecorationLine: 'underline', fontSize: 14 },
  note: { color: '#71717a', fontSize: 12, textAlign: 'center', marginTop: 8 }
});
