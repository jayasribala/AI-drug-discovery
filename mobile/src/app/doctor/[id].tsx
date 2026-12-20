import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { daySeverity, findPatient, summaries, type Patient } from '../../data/patients';
import { allAlerts, checkReading, needsReview } from '../../data/rules';
import { useStore } from '../../store';
import { Body, Button, c, Card, Fact, Heading, Pill, Row, Screen, tone } from '../../ui';

export default function PatientScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const patient = findPatient(id);
  if (!patient) {
    return (
      <Screen>
        <Body>No patient with ID {id}. Go back and pick one from the list.</Body>
      </Screen>
    );
  }
  return <Detail key={patient.id} patient={patient} />;
}

function Detail({ patient: p }: { patient: Patient }) {
  const { decisions, logs, decide } = useStore();
  const [step, setStep] = useState(10); // Open on the latest record, so nothing is hidden.
  const record = p.records[step - 1];
  const logged = logs.filter((l) => l.patientId === p.id);
  const alerts = allAlerts(p.records.slice(0, step), logged);
  const summary = summaries(p, step, logged);
  const decision = decisions[p.id];
  const review = !!decision && needsReview(decision, p.records, logged);

  return (
    <Screen>
      <Stack.Screen options={{ title: p.id }} />
      <Card>
        <Text style={s.name}>
          {p.id}, age {p.age}
        </Text>
        <Body>
          {p.group}. {p.risk} risk. HbA1c {p.hba1c.toFixed(1)}%.
        </Body>
        <Body>Conditions: {p.conditions.join(', ') || 'none recorded'}</Body>
        <Body>Drug allergy: {p.allergy}</Body>
        <Body>Side effects to watch: {p.sideEffects.join(', ')}</Body>
      </Card>

      <Heading>Rule alerts</Heading>
      {alerts.length === 0 && <Body muted>None up to record {step}{logged.length ? ' or in today’s log' : ''}.</Body>}
      {alerts.map((a, i) => (
        <Card key={i}>
          <Pill severity={a.severity} />
          <Body>
            {a.when}: {a.title}. {a.action}
          </Body>
        </Card>
      ))}

      <Card>
        <Text style={s.name}>Record {step} of 10</Text>
        <View style={s.strip}>
          {p.records.map((r) => {
            const seen = r.n <= step;
            const severity = daySeverity(r);
            return (
              <Pressable
                key={r.n}
                accessibilityRole="button"
                accessibilityLabel={`Record ${r.n}${seen ? `, ${tone[severity].label}` : ''}`}
                onPress={() => setStep(r.n)}
                style={[
                  s.cell,
                  seen && { backgroundColor: tone[severity].bg, borderColor: tone[severity].bg },
                  r.n === step && s.current,
                ]}
              >
                <Text style={[s.cellText, seen && { color: tone[severity].fg }]}>{r.n}</Text>
              </Pressable>
            );
          })}
        </View>
        <Button
          title={step < 10 ? 'Replay next record' : 'Replay from start'}
          onPress={() => setStep(step < 10 ? step + 1 : 1)}
        />
      </Card>

      <Heading>Trial app</Heading>
      <Card>
        <Row>
          <Fact label="Dose" value={record.doseTaken ? 'Taken' : 'Missed'} />
          <Fact label="Sugar mg/dL" value={String(record.sugar)} />
          <Fact label="Symptoms" value={record.symptoms.join(', ') || 'None'} />
        </Row>
      </Card>
      <Heading>Wearable</Heading>
      <Card>
        <Row>
          <Fact label="Heart rate" value={String(record.heartRate)} />
          <Fact label="SpO2 %" value={String(record.spo2)} />
          <Fact label="Sleep hours" value={record.sleepHours.toFixed(1)} />
        </Row>
      </Card>
      <Heading>Lab tests</Heading>
      <Card>
        <Row>
          <Fact label="ALT U/L" value={String(record.alt)} />
          <Fact label="Creatinine mg/dL" value={record.creatinine.toFixed(1)} />
        </Row>
      </Card>

      {logged.length > 0 && (
        <>
          <Heading>Logged by the patient today</Heading>
          {logged.map((l, i) => (
            <Card key={i}>
              <Body>
                Dose {l.doseTaken === null ? 'not answered' : l.doseTaken ? 'taken' : 'not taken'}. Sugar {l.sugar ?? 'not entered'}. Symptoms:{' '}
                {l.symptoms.join(', ') || 'none'}.
              </Body>
              {checkReading(l.sugar, l.symptoms).map((a) => (
                <Pill key={a.title} severity={a.severity} label={a.title} />
              ))}
            </Card>
          ))}
        </>
      )}

      <Heading>Agent summaries</Heading>
      <View style={s.agents}>
        <Body muted>Sample text. The AI agents are not connected yet.</Body>
        {(
          [
            ['Adherence', summary.adherence],
            ['Safety', summary.safety],
            ['Efficacy', summary.efficacy],
            ['Report', summary.report],
          ] as const
        ).map(([name, text]) => (
          <View key={name}>
            <Text style={s.agent}>{name}</Text>
            <Body>{text}</Body>
          </View>
        ))}
      </View>

      <Heading>Your decision</Heading>
      <Row>
        {(
          [
            ['Approve', 'Approved'],
            ['Adjust', 'Adjusted'],
            ['Escalate', 'Escalated'],
          ] as const
        ).map(([title, kind]) => (
          <Button
            key={kind}
            title={title}
            kind="plain"
            selected={decision?.kind === kind}
            onPress={() => decide(p.id, { kind, atRecord: step, logsSeen: logged.length })}
          />
        ))}
      </Row>
      <Body muted>
        {decision
          ? `${decision.kind} at record ${decision.atRecord}.${review ? ' New alerts since then: review again.' : ''}`
          : 'No decision recorded yet.'}
      </Body>
    </Screen>
  );
}

const s = StyleSheet.create({
  name: { fontSize: 18, fontWeight: '700', color: c.ink },
  strip: { flexDirection: 'row', gap: 4 },
  cell: {
    flex: 1,
    height: 44,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: c.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  current: { borderColor: c.ink },
  cellText: { fontSize: 13, fontWeight: '700', color: c.muted },
  agents: { backgroundColor: c.purpleSoft, borderRadius: 14, borderWidth: 1, borderColor: c.purple, padding: 14, gap: 10 },
  agent: { fontSize: 15, fontWeight: '700', color: c.purple },
});
