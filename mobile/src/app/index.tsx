import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';
import { Body, c, Screen } from '../ui';

const ROLES: { title: string; detail: string; href: Href }[] = [
  { title: 'Doctor', detail: 'Review alerts and record decisions', href: '/doctor' },
  { title: 'Patient', detail: 'Log your dose, sugar and symptoms', href: '/patient' },
  { title: 'Research team', detail: 'See trends without patient identities', href: '/research' },
];

export default function Home() {
  return (
    <Screen>
      <Text style={s.title}>The system suggests. The doctor decides.</Text>
      <Body muted>Demo with made-up data. Choose who you are.</Body>
      {ROLES.map((role) => (
        <Pressable
          key={role.title}
          accessibilityRole="button"
          onPress={() => router.push(role.href)}
          style={({ pressed }) => [s.role, pressed && { opacity: 0.7 }]}
        >
          <Text style={s.roleTitle}>{role.title}</Text>
          <Text style={s.roleDetail}>{role.detail}</Text>
        </Pressable>
      ))}
    </Screen>
  );
}

const s = StyleSheet.create({
  title: { fontSize: 28, lineHeight: 34, fontWeight: '800', color: c.ink, marginTop: 12 },
  role: { backgroundColor: c.greenSoft, borderRadius: 14, borderWidth: 1, borderColor: c.green, padding: 18, gap: 4 },
  roleTitle: { fontSize: 19, fontWeight: '700', color: c.green },
  roleDetail: { fontSize: 15, color: c.green },
});
