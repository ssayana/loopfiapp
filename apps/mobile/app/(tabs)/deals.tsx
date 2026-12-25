import { useState } from 'react';
import { ScrollView, View, Text, Pressable, StyleSheet } from 'react-native';

const SECTORS = ['All', 'Enterprise SaaS', 'HealthTech', 'ClimateTech'] as const;

const DEALS = [
  { id: 'aura-health', name: 'AuraHealth AI', sector: 'HealthTech', ask: '$500k', funded: '75%', memo: '94% clinical pilot retention.' },
  { id: 'finpulse-labs', name: 'FinPulse Labs', sector: 'Enterprise SaaS', ask: '$750k', funded: '56%', memo: 'Strong B2B SMB MRR growth.' },
  { id: 'voltgrid-climate', name: 'VoltGrid Climate', sector: 'ClimateTech', ask: '$600k', funded: '52%', memo: '28% peak microgrid savings.' }
];

export default function DealsScreen() {
  const [sector, setSector] = useState<(typeof SECTORS)[number]>('All');
  const visible = sector === 'All' ? DEALS : DEALS.filter((d) => d.sector === sector);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {SECTORS.map((s) => (
          <Pressable
            key={s}
            onPress={() => setSector(s)}
            style={[styles.chip, sector === s && styles.chipActive]}
          >
            <Text style={[styles.chipText, sector === s && styles.chipTextActive]}>{s}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {visible.map((d) => (
        <View key={d.id} style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.name}>{d.name}</Text>
            <Text style={styles.ask}>{d.ask}</Text>
          </View>
          <Text style={styles.meta}>{d.sector} • {d.funded} committed</Text>
          <Text style={styles.memo}>Lead Memo: “{d.memo}”</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#09090b' },
  content: { padding: 16, gap: 12 },
  chips: { gap: 8, paddingBottom: 4 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: '#3f3f46' },
  chipActive: { backgroundColor: '#fafafa', borderColor: '#fafafa' },
  chipText: { color: '#a1a1aa', fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: '#09090b' },
  card: { backgroundColor: '#18181b', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#27272a', gap: 6 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  name: { color: '#fafafa', fontSize: 16, fontWeight: '700' },
  ask: { color: '#fafafa', fontSize: 15, fontWeight: '600' },
  meta: { color: '#a1a1aa', fontSize: 13 },
  memo: { color: '#d4d4d8', fontSize: 13, marginTop: 4 }
});
