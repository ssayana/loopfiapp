import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { LOOPFI_THEME } from '../src/theme';

/**
 * Splash screen (2.5s auto-transition per LoopFI Requirements 1.1).
 */
export default function SplashScreen() {
  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace('/onboarding');
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>L1</Text>
      </View>
      <Text style={styles.title}>LoopFI</Text>
      <Text style={styles.caption}>UNITE. INVEST. SUCCEED.</Text>
      <Text style={styles.subtitle}>
        Connecting Visionary Founders with Strategic Investors to Build the Future.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: LOOPFI_THEME.white, alignItems: 'center', justifyContent: 'center', padding: 32 },
  badge: { width: 72, height: 72, borderRadius: 20, backgroundColor: LOOPFI_THEME.blue, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  badgeText: { color: LOOPFI_THEME.white, fontSize: 28, fontWeight: '800' },
  title: { color: LOOPFI_THEME.blue, fontSize: 34, fontWeight: '800' },
  caption: { color: LOOPFI_THEME.deep, fontSize: 11, fontWeight: '700', letterSpacing: 1.5, marginTop: 2 },
  subtitle: { color: LOOPFI_THEME.muted, fontSize: 13, textAlign: 'center', marginTop: 12, lineHeight: 19 }
});
