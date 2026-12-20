import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Severity } from './data/rules';

// Colours follow the workflow diagram: green is people, purple is anything an agent wrote.
// Red is kept for emergencies only.
export const c = {
  ink: '#17232B',
  muted: '#55646D',
  line: '#D5DEDC',
  page: '#F4F8F7',
  card: '#FFFFFF',
  green: '#0E5C47',
  greenSoft: '#E1F3EC',
  purple: '#453A8C',
  purpleSoft: '#EEECFD',
  red: '#B3261E',
  redSoft: '#FCEBEA',
  amber: '#8A5300',
  amberSoft: '#FFF1D6',
};

export const tone: Record<Severity, { fg: string; bg: string; label: string }> = {
  ok: { fg: c.green, bg: c.greenSoft, label: 'No alerts' },
  warn: { fg: c.amber, bg: c.amberSoft, label: 'Watch' },
  urgent: { fg: c.red, bg: c.redSoft, label: 'Urgent' },
  emergency: { fg: '#FFFFFF', bg: c.red, label: 'Emergency' },
};

export function Screen({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ backgroundColor: c.page }}
      contentContainerStyle={[s.screen, { paddingBottom: 24 + insets.bottom }]}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function Heading({ children }: { children: ReactNode }) {
  return (
    <Text accessibilityRole="header" style={s.heading}>
      {children}
    </Text>
  );
}

export function Body({ children, muted }: { children: ReactNode; muted?: boolean }) {
  return <Text style={[s.body, muted && { color: c.muted }]}>{children}</Text>;
}

export function Button({
  title,
  onPress,
  kind = 'primary',
  selected,
}: {
  title: string;
  onPress: () => void;
  kind?: 'primary' | 'plain' | 'danger';
  selected?: boolean;
}) {
  const filled = kind !== 'plain' || selected;
  const color = kind === 'danger' ? c.red : c.green;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        { borderColor: color, backgroundColor: filled ? color : c.card, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <Text style={[s.buttonText, { color: filled ? '#FFFFFF' : color }]}>{title}</Text>
    </Pressable>
  );
}

export function Pill({ severity, label }: { severity: Severity; label?: string }) {
  const t = tone[severity];
  return (
    <View style={[s.pill, { backgroundColor: t.bg }]}>
      <Text style={[s.pillText, { color: t.fg }]}>{label ?? t.label}</Text>
    </View>
  );
}

export const Row = ({ children }: { children: ReactNode }) => <View style={s.row}>{children}</View>;

export function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={s.fact}>
      <Text style={s.factValue}>{value}</Text>
      <Text style={s.factLabel}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { padding: 16, gap: 12, width: '100%', maxWidth: 560, alignSelf: 'center' },
  card: { backgroundColor: c.card, borderRadius: 14, borderWidth: 1, borderColor: c.line, padding: 14, gap: 8 },
  heading: { fontSize: 18, fontWeight: '700', color: c.ink, marginTop: 6 },
  body: { fontSize: 15, lineHeight: 22, color: c.ink },
  button: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontSize: 15, fontWeight: '600' },
  pill: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999 },
  pillText: { fontSize: 13, fontWeight: '700' },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  fact: { minWidth: '30%', flexGrow: 1 },
  factValue: { fontSize: 20, fontWeight: '700', color: c.ink },
  factLabel: { fontSize: 13, color: c.muted },
});
