import { BANDS, PATIENTS } from '../data/patients';
import { allAlerts } from '../data/rules';
import { Body, Card, Fact, Heading, Row, Screen } from '../ui';

// Group totals only: no patient IDs, ages or histories reach this screen.
export default function Research() {
  return (
    <Screen>
      <Body muted>Totals by age group, from 10 records per patient. No patient identities.</Body>
      {BANDS.map((band) => {
        const group = PATIENTS.filter((p) => p.band === band);
        const records = group.flatMap((p) => p.records);
        const taken = records.filter((r) => r.doseTaken).length;
        const change = group.reduce((sum, p) => sum + p.records[9].sugar - p.records[0].sugar, 0) / group.length;
        const alerted = group.filter((p) => allAlerts(p.records, []).length > 0).length;
        return (
          <Card key={band}>
            <Heading>{band === 'Above 60' ? band : `Age ${band}`}</Heading>
            <Row>
              <Fact label="Patients" value={String(group.length)} />
              <Fact label="Doses taken" value={`${Math.round((taken / records.length) * 100)}%`} />
              <Fact label="Avg sugar change" value={`${change > 0 ? '+' : ''}${Math.round(change)}`} />
              <Fact label="Patients with alerts" value={String(alerted)} />
            </Row>
          </Card>
        );
      })}
    </Screen>
  );
}
