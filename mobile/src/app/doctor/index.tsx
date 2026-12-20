import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { alertsUpTo, BANDS, PATIENTS, type Band } from '../../data/patients';
import { checkReading, worst } from '../../data/rules';
import { useStore } from '../../store';
import { Body, Button, c, Pill, Row, Screen } from '../../ui';

const ORDER = { emergency: 0, urgent: 1, warn: 2, ok: 3 };

export default function Patients() {
  const { decisions, logs } = useStore();
  const [band, setBand] = useState<Band | 'All'>('All');

  const rows = PATIENTS.filter((p) => band === 'All' || p.band === band)
    .map((p) => {
      const logged = logs.filter((l) => l.patientId === p.id);
      const alerts = [...alertsUpTo(p, 10), ...logged.flatMap((l) => checkReading(l.sugar, l.symptoms))];
      return { p, alerts, severity: worst(alerts), newLogs: logged.length };
    })
    .sort((a, b) => ORDER[a.severity] - ORDER[b.severity] || a.p.id.localeCompare(b.p.id));

  return (
    <Screen>
      <Row>
        {(['All', ...BANDS] as const).map((b) => (
          <Button key={b} title={b} kind="plain" selected={band === b} onPress={() => setBand(b)} />
        ))}
      </Row>
      <Body muted>{rows.length} patients, most serious first.</Body>
      {rows.map(({ p, alerts, severity, newLogs }) => (
        <Pressable
          key={p.id}
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/doctor/[id]', params: { id: p.id } })}
          style={({ pressed }) => [s.item, pressed && { opacity: 0.7 }]}
        >
          <View style={s.text}>
            <Text style={s.name}>
              {p.id}, age {p.age}
            </Text>
            <Text style={s.detail}>
              {p.group}. {p.risk} risk.
              {newLogs ? ' New log today.' : ''}
              {decisions[p.id] ? ` ${decisions[p.id].kind}.` : ''}
            </Text>
          </View>
          <Pill severity={severity} label={alerts.length ? undefined : 'No alerts'} />
        </Pressable>
      ))}
    </Screen>
  );
}

const s = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: c.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: c.line,
    padding: 14,
  },
  text: { flex: 1, gap: 2 },
  name: { fontSize: 16, fontWeight: '700', color: c.ink },
  detail: { fontSize: 14, color: c.muted },
});
