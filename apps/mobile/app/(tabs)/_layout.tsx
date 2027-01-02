import { Tabs } from 'expo-router';
import { LOOPFI_THEME } from '../../src/theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: LOOPFI_THEME.white },
        headerTintColor: LOOPFI_THEME.navy,
        headerTitleStyle: { fontWeight: '700' },
        headerShadowVisible: false,
        tabBarStyle: {
          backgroundColor: LOOPFI_THEME.white,
          borderTopColor: LOOPFI_THEME.border
        },
        tabBarActiveTintColor: LOOPFI_THEME.blue,
        tabBarInactiveTintColor: LOOPFI_THEME.subtle
      }}
    >
      <Tabs.Screen name="deals" options={{ title: 'Deals' }} />
      <Tabs.Screen name="portfolio" options={{ title: 'Portfolio' }} />
      <Tabs.Screen name="founder" options={{ title: 'Founder' }} />
      <Tabs.Screen name="copilot" options={{ title: 'Copilot' }} />
    </Tabs>
  );
}
