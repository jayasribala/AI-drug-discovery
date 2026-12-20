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

/**
 * Turns what the patient typed into a number. It never drops an extreme value:
 * those are the ones most likely to be an emergency.
 */
export function parseSugar(text: string): number | null {
  return text.trim() === '' ? null : Number(text);
}

/** Outside this range the number may be a typing mistake, so ask the patient to check it. */
export const isUnusualSugar = (sugar: number) => sugar < 20 || sugar > 600;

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

/** One reading: either a stored record (numbered) or something the patient logged today. */
export type Reading = { sugar: number | null; symptoms: string[] };

/** Alerts from today's logs first, then from stored records, newest first. */
export function allAlerts(records: (Reading & { n: number })[], logs: Reading[]) {
  const today = [...logs].reverse().flatMap((l) => checkReading(l.sugar, l.symptoms).map((a) => ({ ...a, when: 'Today' })));
  const stored = [...records]
    .reverse()
    .flatMap((r) => checkReading(r.sugar, r.symptoms).map((a) => ({ ...a, when: `Record ${r.n}` })));
  return [...today, ...stored];
}

/** The most serious alert; among equals, the first (that is, the newest). */
export function mostSerious<T extends Alert>(alerts: T[]): T | undefined {
  return [...alerts].sort((a, b) => rank[b.severity] - rank[a.severity])[0];
}

/** Today counts once however often it is saved: the latest answer about the dose wins. */
export function missedToday(logs: { doseTaken: boolean | null }[]) {
  return [...logs].reverse().find((l) => l.doseTaken !== null)?.doseTaken === false;
}

/** True when an alert has arrived that the doctor had not seen when deciding. */
export function needsReview(
  decision: { atRecord: number; logsSeen: number },
  records: (Reading & { n: number })[],
  logs: Reading[],
) {
  return allAlerts(records.slice(decision.atRecord), logs.slice(decision.logsSeen)).length > 0;
}