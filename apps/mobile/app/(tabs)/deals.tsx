import { useState } from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { LOOPFI_THEME } from '../../src/theme';

const SECTORS = ['All', 'Enterprise SaaS', 'HealthTech', 'ClimateTech'] as const;

type MobileDeal = {
  id: string;
  name: string;
  sector: string;
  ask: string;
  funded: string;
  memo: string;
  status: 'LIVE' | 'CLOSED';
  committed: number;
  interested: number;
};

const INITIAL_DEALS: MobileDeal[] = [
  { id: 'aura-health', name: 'AuraHealth AI', sector: 'HealthTech', ask: '$500k', funded: '75%', memo: '94% clinical pilot retention.', status: 'LIVE', committed: 14, interested: 45 },
  { id: 'finpulse-labs', name: 'FinPulse Labs', sector: 'Enterprise SaaS', ask: '$750k', funded: '56%', memo: 'Strong B2B SMB MRR growth.', status: 'LIVE', committed: 11, interested: 38 },
  { id: 'voltgrid-climate', name: 'VoltGrid Climate', sector: 'ClimateTech', ask: '$600k', funded: '52%', memo: '28% peak microgrid savings.', status: 'LIVE', committed: 9, interested: 29 },
  { id: 'medgrid-bio', name: 'MedGrid Bio', sector: 'HealthTech', ask: '$300k', funded: '100%', memo: 'Oversubscribed seed round closed Jan 2026.', status: 'CLOSED', committed: 18, interested: 62 }
];

export default function DealsScreen() {
  const [statusTab, setStatusTab] = useState<'LIVE' | 'CLOSED'>('LIVE');
  const [sector, setSector] = useState<(typeof SECTORS)[number]>('All');
  const [engaged, setEngaged] = useState<Record<string, 'INTERESTED' | 'COMMITTED'>>({});

  const visible = INITIAL_DEALS.filter((d) => d.status === statusTab).filter((d) =>
    sector === 'All' ? true : d.sector === sector
  );

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.tabs}>
        {(['LIVE', 'CLOSED'] as const).map((tab) => (
          <Pressable key={tab} onPress={() => setStatusTab(tab)} style={[styles.tabBtn, statusTab === tab && styles.tabBtnActive]}>
            <Text style={[styles.tabText, statusTab === tab && styles.tabTextActive]}>
              {tab === 'LIVE' ? 'Live Deals' : 'Closed Deals'}
            </Text>
          </Pressable>
        ))}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {SECTORS.map((s) => (
          <Pressable key={s} onPress={() => setSector(s)} style={[styles.chip, sector === s && styles.chipActive]}>
            <Text style={[styles.chipText, sector === s && styles.chipTextActive]}>{s}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {visible.map((d) => {
        const myStatus = engaged[d.id];
        return (
          <Pressable
            key={d.id}
            style={styles.card}
            onPress={() => router.push({ pathname: '/deal/[id]', params: { id: d.id, name: d.name, sector: d.sector, ask: d.ask, funded: d.funded } })}
          >
            <View style={styles.cardHeader}>
              <Text style={styles.name}>{d.name}</Text>
              <Text style={styles.ask}>{d.ask}</Text>
            </View>
            <Text style={styles.meta}>{d.sector} • {d.funded} committed</Text>
            <Text style={styles.memo}>Lead Memo: “{d.memo}”</Text>
            <Text style={styles.counts}>
              Committed: {d.committed + (myStatus === 'COMMITTED' ? 1 : 0)} • Interested:{' '}
              {d.interested + (myStatus === 'INTERESTED' ? 1 : 0)}
            </Text>
            {d.status === 'LIVE' && (
              <View style={styles.actions}>
                <Pressable style={[styles.actionBtn, myStatus === 'INTERESTED' && styles.actionOutlineActive]} onPress={() => setEngaged((prev) => ({ ...prev, [d.id]: 'INTERESTED' }))}>
                  <Text style={styles.actionOutlineText}>{myStatus === 'INTERESTED' ? '✓ Interested' : 'Interested'}</Text>
                </Pressable>
                <Pressable style={[styles.actionBtn, styles.actionPrimary, myStatus === 'COMMITTED' && { backgroundColor: LOOPFI_THEME.success, borderColor: LOOPFI_THEME.success }]} onPress={() => setEngaged((prev) => ({ ...prev, [d.id]: 'COMMITTED' }))}>
                  <Text style={styles.actionPrimaryText}>{myStatus === 'COMMITTED' ? '✓ Committed' : 'Commit'}</Text>
                </Pressable>
              </View>
            )}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: LOOPFI_THEME.ice },
  content: { padding: 16, gap: 12 },
  tabs: { flexDirection: 'row', gap: 8 },
  tabBtn: { flex: 1, paddingVertical: 9, borderRadius: 999, borderWidth: 1, borderColor: LOOPFI_THEME.border, backgroundColor: LOOPFI_THEME.white, alignItems: 'center' },
  tabBtnActive: { backgroundColor: LOOPFI_THEME.blue, borderColor: LOOPFI_THEME.blue },
  tabText: { color: LOOPFI_THEME.muted, fontSize: 13, fontWeight: '600' },
  tabTextActive: { color: LOOPFI_THEME.white },
  chips: { gap: 8, paddingBottom: 4 },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999, borderWidth: 1, borderColor: LOOPFI_THEME.border, backgroundColor: LOOPFI_THEME.white },
  chipActive: { backgroundColor: LOOPFI_THEME.navy, borderColor: LOOPFI_THEME.navy },
  chipText: { color: LOOPFI_THEME.muted, fontSize: 12, fontWeight: '600' },
  chipTextActive: { color: LOOPFI_THEME.white },
  card: { backgroundColor: LOOPFI_THEME.white, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: LOOPFI_THEME.border, gap: 6 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  name: { color: LOOPFI_THEME.ink, fontSize: 16, fontWeight: '700' },
  ask: { color: LOOPFI_THEME.navy, fontSize: 15, fontWeight: '700' },
  meta: { color: LOOPFI_THEME.subtle, fontSize: 13 },
  memo: { color: LOOPFI_THEME.muted, fontSize: 13, marginTop: 2 },
  counts: { color: LOOPFI_THEME.blue, fontSize: 12, fontWeight: '600', marginTop: 2 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  actionBtn: { flex: 1, paddingVertical: 9, borderRadius: 999, borderWidth: 1, borderColor: LOOPFI_THEME.border, backgroundColor: LOOPFI_THEME.ice, alignItems: 'center' },
  actionOutlineActive: { borderColor: LOOPFI_THEME.blue },
  actionOutlineText: { color: LOOPFI_THEME.deep, fontSize: 13, fontWeight: '600' },
  actionPrimary: { backgroundColor: LOOPFI_THEME.blue, borderColor: LOOPFI_THEME.blue },
  actionPrimaryText: { color: LOOPFI_THEME.white, fontSize: 13, fontWeight: '700' }
});
