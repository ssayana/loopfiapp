import { useState } from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet, Alert } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { LOOPFI_THEME } from '../../src/theme';

export default function DealDetailScreen() {
  const params = useLocalSearchParams<{
    id: string;
    name?: string;
    sector?: string;
    ask?: string;
    funded?: string;
  }>();
  const [tier, setTier] = useState<'BASIC' | 'PREMIUM'>('BASIC');
  const isPremium = tier === 'PREMIUM';

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Pressable onPress={() => router.back()}>
        <Text style={styles.back}>← Back to Deals</Text>
      </Pressable>

      <Text style={styles.title}>{params.name ?? 'Startup Deal'}</Text>
      <Text style={styles.muted}>
        {params.sector ?? 'HealthTech'} • Ask {params.ask ?? '$500k'} • {params.funded ?? '75%'} committed
      </Text>

      <View style={styles.row}>
        <Pressable style={[styles.tab, tier === 'BASIC' && styles.tabActive]} onPress={() => setTier('BASIC')}>
          <Text style={[styles.tabText, tier === 'BASIC' && styles.tabTextActive]}>Basic (Free)</Text>
        </Pressable>
        <Pressable style={[styles.tab, tier === 'PREMIUM' && styles.tabActive]} onPress={() => setTier('PREMIUM')}>
          <Text style={[styles.tabText, tier === 'PREMIUM' && styles.tabTextActive]}>Premium ($19.99/mo)</Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Round Terms</Text>
        <Text style={styles.body}>Instrument: SAFE • Lead Carry: 2% • Exit Profit Carry: 12%</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Documents &amp; Due Diligence</Text>
        <Text style={[styles.body, { color: LOOPFI_THEME.success }]}>✓ View Pitch Deck — Unlocked (Basic Free)</Text>
        <Text style={styles.body}>{isPremium ? '✓' : '🔒'} Download Deck &amp; Pitch Videos — {isPremium ? 'Unlocked' : 'Premium'}</Text>
        <Text style={styles.body}>{isPremium ? '✓' : '🔒'} Due Diligence &amp; Risk Score — {isPremium ? 'A- (Unlocked)' : 'Premium'}</Text>
      </View>

      <Pressable
        style={styles.primaryBtn}
        onPress={() => Alert.alert('SAFE E-Signing', 'Opens the signing session for this deal.')}
      >
        <Text style={styles.primaryText}>Review &amp; Sign SAFE</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: LOOPFI_THEME.ice },
  content: { padding: 20, gap: 14, paddingTop: 52 },
  back: { color: LOOPFI_THEME.blue, fontSize: 13, fontWeight: '600' },
  title: { color: LOOPFI_THEME.ink, fontSize: 26, fontWeight: '700' },
  muted: { color: LOOPFI_THEME.muted, fontSize: 13 },
  row: { flexDirection: 'row', gap: 8 },
  tab: { flex: 1, paddingVertical: 9, borderRadius: 999, borderWidth: 1, borderColor: LOOPFI_THEME.border, backgroundColor: LOOPFI_THEME.white, alignItems: 'center' },
  tabActive: { backgroundColor: LOOPFI_THEME.blue, borderColor: LOOPFI_THEME.blue },
  tabText: { color: LOOPFI_THEME.muted, fontSize: 12, fontWeight: '600' },
  tabTextActive: { color: LOOPFI_THEME.white },
  card: { backgroundColor: LOOPFI_THEME.white, borderWidth: 1, borderColor: LOOPFI_THEME.border, borderRadius: 16, padding: 16, gap: 6 },
  cardTitle: { color: LOOPFI_THEME.ink, fontWeight: '700', fontSize: 15 },
  body: { color: LOOPFI_THEME.muted, fontSize: 13 },
  primaryBtn: { backgroundColor: LOOPFI_THEME.blue, paddingVertical: 14, borderRadius: 999, alignItems: 'center', marginTop: 6 },
  primaryText: { color: LOOPFI_THEME.white, fontWeight: '700', fontSize: 15 }
});
