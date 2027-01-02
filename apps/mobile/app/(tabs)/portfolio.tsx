import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { LOOPFI_THEME } from '../../src/theme';

export default function PortfolioScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.kicker}>INVESTING SINCE 2017</Text>
      <View style={styles.kpiRow}>
        <View style={styles.kpi}><Text style={styles.kpiVal}>9</Text><Text style={styles.kpiLbl}>Total</Text></View>
        <View style={styles.kpi}><Text style={[styles.kpiVal, { color: LOOPFI_THEME.success }]}>8</Text><Text style={styles.kpiLbl}>Active</Text></View>
        <View style={styles.kpi}><Text style={[styles.kpiVal, { color: LOOPFI_THEME.blue }]}>1</Text><Text style={styles.kpiLbl}>Exit</Text></View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>MedGrid Bio (2025)</Text>
        <Text style={styles.body}>Seed • $25,000 • 0.8% equity • Current: Series A</Text>
        <Text style={[styles.body, { color: LOOPFI_THEME.success, fontWeight: '600' }]}>IRR 28% • 2.4x • Q4 2026 Report</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Loyalty &amp; Referrals — Gold (4/5)</Text>
        <Text style={styles.body}>1 more accredited referral unlocks 5 free months. Refer only Accredited Investors.</Text>
      </View>

      <Text style={styles.muted}>Portfolio updates are strictly scoped to startups you invested in.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: LOOPFI_THEME.ice },
  content: { padding: 16, gap: 12 },
  kicker: { color: LOOPFI_THEME.blue, fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  muted: { color: LOOPFI_THEME.subtle, fontSize: 12 },
  kpiRow: { flexDirection: 'row', gap: 10 },
  kpi: { flex: 1, backgroundColor: LOOPFI_THEME.white, borderWidth: 1, borderColor: LOOPFI_THEME.border, borderRadius: 16, padding: 14, alignItems: 'center' },
  kpiVal: { color: LOOPFI_THEME.ink, fontSize: 22, fontWeight: '700' },
  kpiLbl: { color: LOOPFI_THEME.muted, fontSize: 12, marginTop: 2 },
  card: { backgroundColor: LOOPFI_THEME.white, borderWidth: 1, borderColor: LOOPFI_THEME.border, borderRadius: 16, padding: 16, gap: 6 },
  cardTitle: { color: LOOPFI_THEME.ink, fontSize: 15, fontWeight: '700' },
  body: { color: LOOPFI_THEME.muted, fontSize: 13 }
});
