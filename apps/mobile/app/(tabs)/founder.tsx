import { useState } from 'react';
import { ScrollView, View, Text, TextInput, Pressable, StyleSheet } from 'react-native';

const INVESTORS = [
  { id: 'disc-1', name: 'Sekhar Medisetti', meta: 'Atlanta • Private Equity • HealthTech, AI' },
  { id: 'disc-2', name: 'Dr. Nina Shah', meta: 'Boston • Surgeon • HealthTech, ClimateTech' },
  { id: 'disc-3', name: 'David Chen', meta: 'San Francisco • Tech Executive • Enterprise SaaS' }
];

export default function FounderScreen() {
  const [query, setQuery] = useState('');
  const [targets, setTargets] = useState<string[]>(['disc-1']);

  const filtered = INVESTORS.filter((inv) =>
    `${inv.name} ${inv.meta}`.toLowerCase().includes(query.trim().toLowerCase())
  );

  const toggle = (id: string) =>
    setTargets((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Fundraising Progress — 50% Raised</Text>
        <Text style={styles.body}>Goal: $1.0M • Attended: 64 • Liked: 31 • Committed: 20</Text>
      </View>

      <Text style={styles.sectionTitle}>Investor Discovery (PII Masked)</Text>
      <TextInput
        style={styles.input}
        placeholder="Search city, industry, profession..."
        placeholderTextColor="#71717a"
        value={query}
        onChangeText={setQuery}
      />

      {filtered.map((inv) => {
        const saved = targets.includes(inv.id);
        return (
          <View key={inv.id} style={styles.invCard}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>{inv.name}</Text>
              <Text style={styles.body}>{inv.meta}</Text>
              <Text style={styles.muted}>Address / Email / Phone hidden</Text>
            </View>
            <Pressable
              onPress={() => toggle(inv.id)}
              style={[styles.saveBtn, saved && styles.saveBtnActive]}
            >
              <Text style={[styles.saveText, saved && styles.saveTextActive]}>
                {saved ? '★ Target' : '☆ Save'}
              </Text>
            </Pressable>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#09090b' },
  content: { padding: 16, gap: 12 },
  card: { backgroundColor: '#18181b', borderWidth: 1, borderColor: '#27272a', borderRadius: 14, padding: 16, gap: 6 },
  sectionTitle: { color: '#fafafa', fontSize: 15, fontWeight: '700', marginTop: 4 },
  input: { backgroundColor: '#18181b', borderColor: '#3f3f46', borderWidth: 1, borderRadius: 10, padding: 12, color: '#fafafa', fontSize: 14 },
  invCard: { backgroundColor: '#18181b', borderWidth: 1, borderColor: '#27272a', borderRadius: 14, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 10 },
  cardTitle: { color: '#fafafa', fontSize: 15, fontWeight: '700' },
  body: { color: '#d4d4d8', fontSize: 12 },
  muted: { color: '#71717a', fontSize: 11, marginTop: 2 },
  saveBtn: { borderColor: '#3f3f46', borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  saveBtnActive: { backgroundColor: '#fafafa', borderColor: '#fafafa' },
  saveText: { color: '#d4d4d8', fontSize: 12, fontWeight: '600' },
  saveTextActive: { color: '#09090b' }
});
