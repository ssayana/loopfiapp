import { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { LOOPFI_THEME } from '../../src/theme';

export default function CopilotScreen() {
  const [selected, setSelected] = useState<'compare' | 'draft'>('draft');

  return (
    <View style={styles.container}>
      <Text style={styles.kicker}>LOOPFI COPILOT</Text>
      <Text style={styles.title}>Investor Updates</Text>
      <Text style={styles.muted}>Quarterly and on-demand updates for investors or groups.</Text>

      <View style={styles.row}>
        <Pressable style={[styles.btn, selected === 'draft' && styles.btnActive]} onPress={() => setSelected('draft')}>
          <Text style={[styles.btnText, selected === 'draft' && styles.btnTextActive]}>Draft Update</Text>
        </Pressable>
        <Pressable style={[styles.btn, selected === 'compare' && styles.btnActive]} onPress={() => setSelected('compare')}>
          <Text style={[styles.btnText, selected === 'compare' && styles.btnTextActive]}>Compare Deals</Text>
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
            <Text style={styles.cardTitle}>Drafted Quarterly Update</Text>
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
  container: { flex: 1, backgroundColor: LOOPFI_THEME.ice, padding: 16, gap: 12 },
  kicker: { color: LOOPFI_THEME.blue, fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  title: { color: LOOPFI_THEME.ink, fontSize: 22, fontWeight: '700' },
  muted: { color: LOOPFI_THEME.muted, fontSize: 13 },
  row: { flexDirection: 'row', gap: 10 },
  btn: { flex: 1, borderWidth: 1, borderColor: LOOPFI_THEME.border, backgroundColor: LOOPFI_THEME.white, paddingVertical: 10, borderRadius: 999, alignItems: 'center' },
  btnActive: { backgroundColor: LOOPFI_THEME.blue, borderColor: LOOPFI_THEME.blue },
  btnText: { color: LOOPFI_THEME.muted, fontWeight: '600', fontSize: 13 },
  btnTextActive: { color: LOOPFI_THEME.white },
  card: { backgroundColor: LOOPFI_THEME.white, borderWidth: 1, borderColor: LOOPFI_THEME.border, borderRadius: 16, padding: 16, gap: 6 },
  cardTitle: { color: LOOPFI_THEME.ink, fontWeight: '700', fontSize: 15, marginBottom: 4 },
  cardBody: { color: LOOPFI_THEME.muted, fontSize: 13, lineHeight: 19 }
});
