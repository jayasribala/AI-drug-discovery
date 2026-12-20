import { useState } from 'react';
import { Linking, Modal, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { findPatient } from '../data/patients';
import { checkReading, EMERGENCY_SYMPTOMS, isUnusualSugar, parseSugar, worst, type Alert } from '../data/rules';
import { useStore } from '../store';
import { Body, Button, c, Card, Heading, Row, Screen } from '../ui';

// The demo signs in as one fixed patient, who only ever sees their own data.
const me = findPatient('P012')!;

export default function TodayLog() {
  const { addLog } = useStore();
  const [dose, setDose] = useState<boolean | null>(null);
  const [sugar, setSugar] = useState('');
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [alerts, setAlerts] = useState<Alert[]>([]);

  const toggle = (name: string) =>
    setSymptoms((all) => (all.includes(name) ? all.filter((s) => s !== name) : [...all, name]));

  function save() {
    const value = parseSugar(sugar);
    // Danger is checked first, even if the rest of the form is incomplete.
    const found = checkReading(value, symptoms);
    setAlerts(found);
    // Anything that raises an alert reaches the doctor, even from an incomplete form.
    if (found.length === 0 && dose === null) {
      setMessage('Choose whether you took today’s dose, then save again.');
      return;
    }
    addLog({ patientId: me.id, doseTaken: dose, sugar: value, symptoms });
    setMessage(
      value !== null && isUnusualSugar(value)
        ? `Log saved. ${value} is an unusual reading: check your meter again, but do not delay getting help.`
        : 'Log saved. Your doctor can see it.',
    );
    setDose(null);
    setSugar('');
    setSymptoms([]);
  }

  const severity = worst(alerts);
  const emergency = severity === 'emergency';
  // Anything that needs a call right away takes over the whole screen.
  const fullScreen = emergency || severity === 'urgent';

  return (
    <Screen>
      <Body muted>Signed in as {me.id}.</Body>

      <Heading>Did you take today’s dose?</Heading>
      <Row>
        <Button title="Yes, taken" kind="plain" selected={dose === true} onPress={() => setDose(true)} />
        <Button title="No, not taken" kind="plain" selected={dose === false} onPress={() => setDose(false)} />
      </Row>

      <Heading>Blood sugar (mg/dL)</Heading>
      <TextInput
        accessibilityLabel="Blood sugar in mg per dL"
        value={sugar}
        onChangeText={(t) => setSugar(t.replace(/[^0-9]/g, ''))}
        keyboardType="number-pad"
        maxLength={3}
        placeholder="For example 120"
        placeholderTextColor={c.muted}
        style={s.input}
      />

      <Heading>How do you feel?</Heading>
      <Row>
        {[...me.sideEffects, ...EMERGENCY_SYMPTOMS, ...(me.sideEffects.includes('Nausea') ? [] : ['Nausea'])].map(
          (name) => (
            <Button key={name} title={name} kind="plain" selected={symptoms.includes(name)} onPress={() => toggle(name)} />
          ),
        )}
      </Row>

      <Button title="Save log" onPress={save} />
      {message !== '' && <Body>{message}</Body>}

      {!fullScreen &&
        alerts.map((a) => (
          <Card key={a.title}>
            <Text style={s.warnTitle}>{a.title}</Text>
            <Body>{a.action}</Body>
          </Card>
        ))}

      <Modal visible={fullScreen}animationType="fade" onRequestClose={() => setAlerts([])}>
        <ScrollView style={s.alarm} contentContainerStyle={s.alarmContent}>
          <Text accessibilityRole="alert" style={s.alarmTitle}>
            Get help now
          </Text>
          {alerts.map((a) => (
            <View key={a.title}>
              <Text style={s.alarmText}>{a.title}</Text>
              <Text style={s.alarmAction}>{a.action}</Text>
            </View>
          ))}
          {emergency && (
            <>
              <Button title="Call 108" kind="danger" onPress={() => Linking.openURL('tel:108').catch(() => {})} />
              <Text style={s.alarmText}>If this device cannot make calls, dial 108 from any phone.</Text>
            </>
          )}
          <Button title="Close this message" kind="plain" onPress={() => setAlerts([])} />
        </ScrollView>
      </Modal>
    </Screen>
  );
}

const s = StyleSheet.create({
  input: {
    backgroundColor: c.card,
    borderWidth: 1.5,
    borderColor: c.line,
    borderRadius: 10,
    padding: 12,
    fontSize: 22,
    color: c.ink,
  },
  warnTitle: { fontSize: 16, fontWeight: '700', color: c.amber },
  alarm: { backgroundColor: c.redSoft },
  alarmContent: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 18, width: '100%', maxWidth: 560, alignSelf: 'center' },
  alarmTitle: { fontSize: 34, fontWeight: '800', color: c.red },
  alarmText: { fontSize: 17, color: c.ink },
  alarmAction: { fontSize: 22, fontWeight: '700', color: c.ink },
});
