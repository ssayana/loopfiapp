import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { router } from 'expo-router';

/**
 * Splash screen (2.5s auto-transition per LoopFI Requirements 1.1).
 * Returning authenticated users should be routed directly via Biometrics/PIN.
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
      <Text style={styles.subtitle}>LoopFI Innovation Lab Inc</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#09090b', alignItems: 'center', justifyContent: 'center' },
  badge: { width: 68, height: 68, borderRadius: 18, backgroundColor: '#fafafa', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  badgeText: { color: '#09090b', fontSize: 26, fontWeight: '800' },
  title: { color: '#fafafa', fontSize: 28, fontWeight: '700' },
  subtitle: { color: '#a1a1aa', fontSize: 13, marginTop: 4 }
});
