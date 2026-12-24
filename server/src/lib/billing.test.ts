import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { monthlyEquivalent, yearlyEquivalent, daysUntil } from './billing.js';

describe('billing helpers', () => {
  it('converts cycles to monthly', () => {
    assert.equal(monthlyEquivalent(100, 'monthly'), 100);
    assert.equal(monthlyEquivalent(1200, 'yearly'), 100);
    assert.ok(Math.abs(monthlyEquivalent(10, 'weekly') - (10 * 52) / 12) < 0.001);
  });

  it('converts cycles to yearly', () => {
    assert.equal(yearlyEquivalent(100, 'monthly'), 1200);
    assert.equal(yearlyEquivalent(1200, 'yearly'), 1200);
    assert.equal(yearlyEquivalent(10, 'weekly'), 520);
  });

  it('calculates days until payment', () => {
    const from = new Date('2026-03-01T12:00:00');
    const target = new Date('2026-03-04T18:00:00');
    assert.equal(daysUntil(target, from), 3);
  });
});
