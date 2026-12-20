import assert from 'node:assert/strict';
import { test } from 'node:test';
import { checkReading, riskLevel, worst } from '../src/data/rules.ts';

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
