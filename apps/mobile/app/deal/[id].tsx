import { useState } from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet, Alert } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';

/**
 * Native Startup Deal Detail screen (Phase 2).
 * Displays carry defaults (2% Lead / 12% Exit Profit, Admin-configurable),
 * tier-gated documents, and Documenso SAFE review/sign action.
 */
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
        <Pressable
          style={[styles.tab, tier === 'BASIC' && styles.tabActive]}
          onPress={() => setTier('BASIC')}
        >
          <Text style={[styles.tabText, tier === 'BASIC' && styles.tabTextActive]}>Basic (Free)</Text>
        </Pressable>
        <Pressable
          style={[styles.tab, tier === 'PREMIUM' && styles.tabActive]}
          onPress={() => setTier('PREMIUM')}
        >
          <Text style={[styles.tabText, tier === 'PREMIUM' && styles.tabTextActive]}>
            Premium ($19.99/mo)
          </Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Round Terms (Admin Configurable)</Text>
        <Text style={styles.body}>Instrument: SAFE • Lead Carry: 2% • Exit Profit Carry: 12%</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Documents & Due Diligence</Text>
        <Text style={styles.body}>✓ View Pitch Deck — Unlocked (Basic Free)</Text>
        <Text style={styles.body}>
          {isPremium ? '✓' : '🔒'} Download Deck & Pitch Videos —{' '}
          {isPremium ? 'Unlocked' : 'Premium'}
        </Text>
        <Text style={styles.body}>
          {isPremium ? '✓' : '🔒'} Due Diligence & Risk Score —{' '}
          {isPremium ? 'A- (Unlocked)' : 'Premium'}
        </Text>
      </View>

      <Pressable
        style={styles.primaryBtn}
        onPress={() =>
          Alert.alert(
            'Documenso SAFE Signing',
            'Calls POST /api/deals/' + params.id + '/sign to launch the near-$0 Documenso signing flow.'
          )
        }
      >
        <Text style={styles.primaryText}>Review & Sign SAFE (Documenso)</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#09090b' },
  content: { padding: 20, gap: 14, paddingTop: 52 },
  back: { color: '#a1a1aa', fontSize: 13 },
  title: { color: '#fafafa', fontSize: 26, fontWeight: '700' },
  muted: { color: '#a1a1aa', fontSize: 13 },
  row: { flexDirection: 'row', gap: 8 },
  tab: { flex: 1, paddingVertical: 9, borderRadius: 10, borderWidth: 1, borderColor: '#3f3f46', alignItems: 'center' },
  tabActive: { backgroundColor: '#fafafa', borderColor: '#fafafa' },
  tabText: { color: '#a1a1aa', fontSize: 12, fontWeight: '600' },
  tabTextActive: { color: '#09090b' },
  card: { backgroundColor: '#18181b', borderWidth: 1, borderColor: '#27272a', borderRadius: 14, padding: 16, gap: 6 },
  cardTitle: { color: '#fafafa', fontWeight: '700', fontSize: 15 },
  body: { color: '#d4d4d8', fontSize: 13 },
  primaryBtn: { backgroundColor: '#fafafa', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 6 },
  primaryText: { color: '#09090b', fontWeight: '700', fontSize: 15 }
});
