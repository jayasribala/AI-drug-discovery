// Emergency and risk rules from PLAN.md. Fixed rules only, no AI.
// Draft medical limits: a doctor must approve them before real use.

export type Severity = 'ok' | 'warn' | 'urgent' | 'emergency';

export type Alert = { severity: Exclude<Severity, 'ok'>; title: string; action: string };

export const EMERGENCY_SYMPTOMS = [
  'Chest pain',
  'Trouble breathing',
  'Fainting',
  'Fits',
  'Swollen face or throat',
  'Confusion',
];

const rank: Record<Severity, number> = { ok: 0, warn: 1, urgent: 2, emergency: 3 };

export function worst(alerts: Alert[]): Severity {
  return alerts.reduce<Severity>((w, a) => (rank[a.severity] > rank[w] ? a.severity : w), 'ok');
}

/** Checks whatever is present, so a missing sugar reading never hides a dangerous symptom. */
export function checkReading(sugar: number | null, symptoms: string[]): Alert[] {
  const alerts: Alert[] = [];
  const severe = symptoms.filter((s) => EMERGENCY_SYMPTOMS.includes(s));
  if (severe.length > 0) {
    alerts.push({
      severity: 'emergency',
      title: severe.join(', '),
      action: 'Call 108. Do not take another dose.',
    });
  }
  if (sugar !== null) {
    if (sugar < 54) {
      alerts.push({ severity: 'emergency', title: `Sugar ${sugar} mg/dL`, action: 'Call 108.' });
    } else if (sugar < 70) {
      alerts.push({
        severity: 'warn',
        title: `Low sugar ${sugar} mg/dL`,
        action: 'Take 15 g fast sugar and check again in 15 minutes.',
      });
    } else if (sugar > 300) {
      const nausea = symptoms.includes('Nausea');
      alerts.push({
        severity: nausea ? 'emergency' : 'urgent',
        title: `Sugar ${sugar} mg/dL${nausea ? ' with nausea' : ''}`,
        action: nausea ? 'Call 108.' : 'Call the doctor now.',
      });
    }
  }
  return alerts;
}

export type Risk = 'Low' | 'Medium' | 'High';

export function riskLevel(input: {
  age: number;
  hba1c: number;
  forceHigh: boolean; // heart disease, stroke, kidney, eye or nerve damage, foot ulcer, severe low
  raiseOne: boolean; // over 10 years of diabetes, insulin, high BP, high cholesterol, obesity
}): Risk {
  if (input.forceHigh) return 'High';
  const lowBelow = input.age > 60 ? 7.5 : 7.0;
  const highAbove = input.age <= 40 ? 8.0 : 8.5;
  let level = input.hba1c < lowBelow ? 0 : input.hba1c > highAbove ? 2 : 1;
  if (input.raiseOne) level = Math.min(level + 1, 2);
  return (['Low', 'Medium', 'High'] as const)[level];
}
