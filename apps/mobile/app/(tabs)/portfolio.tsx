import { ScrollView, View, Text, StyleSheet } from 'react-native';

export default function PortfolioScreen() {
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.muted}>Investing Since 2017</Text>
      <View style={styles.kpiRow}>
        <View style={styles.kpi}><Text style={styles.kpiVal}>9</Text><Text style={styles.kpiLbl}>Total</Text></View>
        <View style={styles.kpi}><Text style={[styles.kpiVal, { color: '#4ade80' }]}>8</Text><Text style={styles.kpiLbl}>Active</Text></View>
        <View style={styles.kpi}><Text style={[styles.kpiVal, { color: '#60a5fa' }]}>1</Text><Text style={styles.kpiLbl}>Exit</Text></View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>MedGrid Bio (2025)</Text>
        <Text style={styles.body}>Seed • $25,000 • 0.8% equity • Current: Series A</Text>
        <Text style={[styles.body, { color: '#4ade80' }]}>IRR 28% • 2.4x • Q4 2026 Report</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Loyalty & Referrals — Gold (4/5)</Text>
        <Text style={styles.body}>
          1 more accredited referral unlocks 5 free months. Refer only Accredited Investors.
        </Text>
      </View>

      <Text style={styles.muted}>
        Portfolio updates are strictly scoped to startups you invested in.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#09090b' },
  content: { padding: 16, gap: 12 },
  muted: { color: '#a1a1aa', fontSize: 12 },
  kpiRow: { flexDirection: 'row', gap: 10 },
  kpi: { flex: 1, backgroundColor: '#18181b', borderWidth: 1, borderColor: '#27272a', borderRadius: 14, padding: 14, alignItems: 'center' },
  kpiVal: { color: '#fafafa', fontSize: 22, fontWeight: '700' },
  kpiLbl: { color: '#a1a1aa', fontSize: 12, marginTop: 2 },
  card: { backgroundColor: '#18181b', borderWidth: 1, borderColor: '#27272a', borderRadius: 14, padding: 16, gap: 6 },
  cardTitle: { color: '#fafafa', fontSize: 15, fontWeight: '700' },
  body: { color: '#d4d4d8', fontSize: 13 }
});
