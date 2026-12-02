import { Tabs } from 'expo-router';
import { Text } from 'react-native';

export default function RootLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: '#111827' },
        headerTintColor: '#F9FAFB',
        headerTitleStyle: { fontWeight: 'bold' },
        tabBarStyle: { backgroundColor: '#111827', borderTopColor: '#1F2937' },
        tabBarActiveTintColor: '#F59E0B',
        tabBarInactiveTintColor: '#9CA3AF',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'BarberGo • Servicios',
          tabBarLabel: 'Servicios',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>✂️</Text>,
        }}
      />
      <Tabs.Screen
        name="citas"
        options={{
          title: 'Citas a Domicilio',
          tabBarLabel: 'Mis Citas',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>📅</Text>,
        }}
      />
    </Tabs>
  );
}