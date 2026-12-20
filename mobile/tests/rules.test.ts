import assert from 'node:assert/strict';
import { test } from 'node:test';
import { allAlerts, checkReading, missedToday, mostSerious, needsReview,parseSugar, riskLevel, worst } from '../src/data/rules.ts';

const level = (sugar: number | null, symptoms: string[] = []) => worst(checkReading(sugar, symptoms));

test('sugar limits', () => {
  assert.equal(level(53), 'emergency');
  assert.equal(level(54), 'warn');
  assert.equal(level(69), 'warn');
  assert.equal(level(70), 'ok');
  assert.equal(level(300), 'ok');
  assert.equal(level(301), 'urgent');
  assert.equal(level(301, ['Nausea']), 'emergency');
});

test('extreme typed readings are kept and raise an alert', () => {
  assert.equal(level(parseSugar('0')), 'emergency');
  assert.equal(level(parseSugar('15')), 'emergency');
  assert.equal(level(parseSugar('999')), 'urgent');
  assert.equal(parseSugar(''), null);
});

test('dangerous symptom counts even with no sugar reading', () => {
  assert.equal(level(null, ['Chest pain']), 'emergency');
});

test('risk level', () => {
  const base = { forceHigh: false, raiseOne: false };
  assert.equal(riskLevel({ age: 35, hba1c: 6.9, ...base }), 'Low');
  assert.equal(riskLevel({ age: 35, hba1c: 8.1, ...base }), 'High');
  assert.equal(riskLevel({ age: 50, hba1c: 8.5, ...base }), 'Medium');
  assert.equal(riskLevel({ age: 65, hba1c: 7.4, ...base }), 'Low');
  assert.equal(riskLevel({ age: 35, hba1c: 6.0, forceHigh: true, raiseOne: false }), 'High');
  assert.equal(riskLevel({ age: 35, hba1c: 6.0, forceHigh: false, raiseOne: true }), 'Medium');
});

const records = [
  { n: 1, sugar: 120, symptoms: [] },
  { n: 2, sugar: 50, symptoms: [] },
];

test('today\u2019s log appears with stored alerts, first', () => {
  const alerts = allAlerts(records, [{ sugar: null, symptoms: ['Chest pain'] }]);
  assert.deepEqual(alerts.map((a) => a.when), ['Today', 'Record 2']);
});

test('the most serious alert wins over a newer, milder one', () => {
  const logs = [
    { sugar: null, symptoms: ['Chest pain'] },
    { sugar: 65, symptoms: [] },
  ];
  assert.equal(mostSerious(allAlerts([], logs))?.title, 'Chest pain');
});

test('today’s missed dose counts once, and the latest answer wins', () => {
  assert.equal(missedToday([{ doseTaken: false }, { doseTaken: false }]), true);
  assert.equal(missedToday([{ doseTaken: false }, { doseTaken: true }]), false);
  assert.equal(missedToday([{ doseTaken: false }, { doseTaken: null }]), true);
  assert.equal(missedToday([]), false);
});

test('a decision needs review after an unseen alert', () => {
  const log = { sugar: null, symptoms: ['Chest pain'] };
  assert.equal(needsReview({ atRecord: 2, logsSeen: 0 }, records, []), false);
  assert.equal(needsReview({ atRecord: 1, logsSeen: 0 }, records, []), true);
  assert.equal(needsReview({ atRecord: 2, logsSeen: 0 }, records, [log]), true);
  assert.equal(needsReview({ atRecord: 2, logsSeen: 1 }, records, [log]), false);
});