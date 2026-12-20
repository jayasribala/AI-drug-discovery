// Made-up demo data with a fixed seed. Replace with the FastAPI endpoints later;
// the screens only use the types and functions exported here.
import { checkReading, riskLevel, worst, type Alert, type Risk, type Severity } from './rules';

export type Band = '30-40' | '41-50' | '51-60' | 'Above 60';
export const BANDS: Band[] = ['30-40', '41-50', '51-60', 'Above 60'];

export type DayRecord = {
  n: number; // 1 to 10
  doseTaken: boolean;
  sugar: number;
  heartRate: number;
  spo2: number;
  sleepHours: number;
  alt: number; // U/L
  creatinine: number; // mg/dL
  symptoms: string[];
};

export type Patient = {
  id: string;
  age: number;
  band: Band;
  group: 'Normal' | 'Mild' | 'Disease' | 'Issues';
  conditions: string[];
  allergy: string;
  sideEffects: string[];
  hba1c: number;
  risk: Risk;
  records: DayRecord[];
};

function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

const rand = seeded(2026);
const between = (lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo + 1));
const pick = <T,>(list: T[]) => list[between(0, list.length - 1)];

// Band sizes from the dataset diagram: 10 patients each.
const plan: { band: Band; ages: [number, number]; normal: number; other: Patient['group'] }[] = [
  { band: '30-40', ages: [30, 40], normal: 6, other: 'Mild' },
  { band: '41-50', ages: [41, 50], normal: 5, other: 'Disease' },
  { band: '51-60', ages: [51, 60], normal: 3, other: 'Disease' },
  { band: 'Above 60', ages: [61, 75], normal: 2, other: 'Issues' },
];

const ALLERGIES = ['Penicillin', 'Sulfa drugs', 'Aspirin', 'Ibuprofen', 'Cephalosporins'];
const SIDE_EFFECTS = ['Nausea', 'Diarrhoea', 'Headache', 'Dizziness', 'Tiredness', 'Stomach pain'];
const CONDITIONS = ['High BP', 'High cholesterol', 'Obesity', 'Heart disease', 'Kidney disease'];

function makePatient(index: number, row: (typeof plan)[number], healthy: boolean): Patient {
  const id = `P${String(index + 1).padStart(3, '0')}`;
  const age = between(...row.ages);
  const conditions = healthy
    ? []
    : row.other === 'Mild'
      ? [pick(CONDITIONS.slice(0, 3))]
      : Array.from(new Set([pick(CONDITIONS), pick(CONDITIONS)]));
  const sideEffects: string[] = [];
  while (sideEffects.length < 3) {
    const s = pick(SIDE_EFFECTS);
    if (!sideEffects.includes(s)) sideEffects.push(s);
  }
  const hba1c = (healthy ? between(62, 74) : between(72, 96)) / 10;
  const startSugar = healthy ? between(105, 140) : between(150, 220);

  const records: DayRecord[] = Array.from({ length: 10 }, (_, i) => ({
    n: i + 1,
    doseTaken: rand() > (healthy ? 0.05 : 0.15),
    sugar: startSugar - i * between(0, 3) + between(-12, 12),
    heartRate: between(64, healthy ? 84 : 96),
    spo2: between(healthy ? 96 : 94, 99),
    sleepHours: between(50, 82) / 10,
    alt: between(18, healthy ? 38 : 58),
    creatinine: between(7, healthy ? 11 : 14) / 10,
    // Each patient reports only their own three side effects.
    symptoms: rand() > (healthy ? 0.85 : 0.65) ? [pick(sideEffects)] : [],
  }));

  return {
    id,
    age,
    band: row.band,
    group: healthy ? 'Normal' : row.other,
    conditions,
    allergy: pick(ALLERGIES),
    sideEffects,
    hba1c,
    risk: riskLevel({
      age,
      hba1c,
      forceHigh: conditions.some((c) => c === 'Heart disease' || c === 'Kidney disease'),
      raiseOne: conditions.length > 0,
    }),
    records,
  };
}

export const PATIENTS: Patient[] = plan.flatMap((row, b) =>
  Array.from({ length: 10 }, (_, i) => makePatient(b * 10 + i, row, i < row.normal)),
);

// A few planted events so every emergency rule can be shown in the replay.
function plant(id: string, n: number, change: Partial<DayRecord>) {
  const record = PATIENTS.find((p) => p.id === id)!.records[n - 1];
  Object.assign(record, change);
}
plant('P018', 7, { sugar: 62 });
plant('P027', 6, { sugar: 318, symptoms: [] });
plant('P034', 8, { sugar: 49, symptoms: ['Dizziness'] });
plant('P039', 9, { symptoms: ['Chest pain'] });

export const findPatient = (id: string) => PATIENTS.find((p) => p.id === id);

export type DayAlert = Alert & { n: number };

export function alertsUpTo(p: Patient, step: number): DayAlert[] {
  return p.records
    .slice(0, step)
    .flatMap((r) => checkReading(r.sugar, r.symptoms).map((a) => ({ ...a, n: r.n })));
}

export function daySeverity(r: DayRecord): Severity {
  const s = worst(checkReading(r.sugar, r.symptoms));
  return s === 'ok' && !r.doseTaken ? 'warn' : s;
}

/** Stand-in text for the saved agent summaries. No AI runs in this app. */
export function summaries(p: Patient, step: number) {
  const seen = p.records.slice(0, step);
  const missed = seen.filter((r) => !r.doseTaken).map((r) => r.n);
  const reported = Array.from(new Set(seen.flatMap((r) => r.symptoms)));
  const change = seen[seen.length - 1].sugar - seen[0].sugar;
  const alerts = alertsUpTo(p, step);
  return {
    adherence: missed.length
      ? `Missed ${missed.length} of ${step} doses (record ${missed.join(', ')}).`
      : `All ${step} doses taken.`,
    safety: `${reported.length ? `Reported ${reported.join(', ').toLowerCase()}.` : 'No symptoms reported.'} Allergy on file: ${p.allergy}.`,
    efficacy:
      step === 1
        ? `Baseline sugar ${seen[0].sugar} mg/dL.`
        : `Sugar ${change <= 0 ? 'down' : 'up'} ${Math.abs(change)} mg/dL from record 1.`,
    report: alerts.length
      ? `${alerts.length} rule alert${alerts.length > 1 ? 's' : ''}, latest at record ${alerts[alerts.length - 1].n}: ${alerts[alerts.length - 1].title}. Doctor review needed.`
      : `No rule alerts in ${step} record${step > 1 ? 's' : ''}.`,
  };
}
