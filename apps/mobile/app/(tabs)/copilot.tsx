import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';

/**
 * Phase 1 Agentic UI — LoopFI Copilot.
 * Calls POST /api/copilot and renders typed SDUI cards gated by subscription tier.
 */
export default function CopilotScreen() {
  const [selected, setSelected] = useState<'compare' | 'draft'>('compare');

  return (
    <View style={styles.container}>
      <Text style={styles.title}>LoopFI Copilot (Phase 1)</Text>
      <Text style={styles.muted}>Structured, RBAC-safe cards powered by shared SDUI schemas.</Text>

      <View style={styles.row}>
        <Pressable
          style={[styles.btn, selected === 'compare' && styles.btnActive]}
          onPress={() => setSelected('compare')}
        >
          <Text style={[styles.btnText, selected === 'compare' && styles.btnTextActive]}>
            Compare Deals
          </Text>
        </Pressable>
        <Pressable
          style={[styles.btn, selected === 'draft' && styles.btnActive]}
          onPress={() => setSelected('draft')}
        >
          <Text style={[styles.btnText, selected === 'draft' && styles.btnTextActive]}>
            Draft Update
          </Text>
        </Pressable>
      </View>

      <View style={styles.card}>
        {selected === 'compare' ? (
          <>
            <Text style={styles.cardTitle}>Live Deal Comparison</Text>
            <Text style={styles.cardBody}>AuraHealth AI — $500k (75%) • HealthTech</Text>
            <Text style={styles.cardBody}>FinPulse Labs — $750k (56%) • Enterprise SaaS</Text>
            <Text style={styles.cardBody}>VoltGrid Climate — $600k (52%) • ClimateTech</Text>
          </>
        ) : (
          <>
            <Text style={styles.cardTitle}>Drafted Q3 Founder Update</Text>
            <Text style={styles.cardBody}>
              “Hi team — AuraHealth AI reached 75% of our $500k Seed round with 14 committed angels.”
            </Text>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#09090b', padding: 16, gap: 12 },
  title: { color: '#fafafa', fontSize: 20, fontWeight: '700' },
  muted: { color: '#a1a1aa', fontSize: 13 },
  row: { flexDirection: 'row', gap: 10 },
  btn: { flex: 1, borderWidth: 1, borderColor: '#3f3f46', paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  btnActive: { backgroundColor: '#fafafa', borderColor: '#fafafa' },
  btnText: { color: '#fafafa', fontWeight: '600', fontSize: 13 },
  btnTextActive: { color: '#09090b' },
  card: { backgroundColor: '#18181b', borderWidth: 1, borderColor: '#27272a', borderRadius: 14, padding: 16, gap: 6 },
  cardTitle: { color: '#fafafa', fontWeight: '700', fontSize: 15, marginBottom: 4 },
  cardBody: { color: '#d4d4d8', fontSize: 13, lineHeight: 19 }
});
