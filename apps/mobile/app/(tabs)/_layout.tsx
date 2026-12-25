import { Tabs } from 'expo-router';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: '#09090b' },
        headerTintColor: '#fafafa',
        tabBarStyle: { backgroundColor: '#09090b', borderTopColor: '#27272a' },
        tabBarActiveTintColor: '#fafafa',
        tabBarInactiveTintColor: '#71717a'
      }}
    >
      <Tabs.Screen name="deals" options={{ title: 'Deals' }} />
      <Tabs.Screen name="portfolio" options={{ title: 'Portfolio' }} />
      <Tabs.Screen name="founder" options={{ title: 'Founder' }} />
      <Tabs.Screen name="copilot" options={{ title: 'Copilot' }} />
    </Tabs>
  );
}
