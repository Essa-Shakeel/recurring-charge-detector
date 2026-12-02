import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findRecurring, normalizeMerchant, readCharges } from '../js/calc.js';

const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);

test('three charges 30 days apart at the same price is a monthly subscription', () => {
  const r = findRecurring([
    { date: '2026-08-10', desc: 'CRAVE TV', amount: 15.99 },
    { date: '2026-09-09', desc: 'CRAVE TV', amount: 15.99 },
    { date: '2026-10-09', desc: 'CRAVE TV', amount: 15.99 },
  ]);
  assert.equal(r.series.length, 1);
  assert.equal(r.series[0].cadence, 'Monthly');
  near(r.series[0].yearly, 191.88);
  assert.equal(r.series[0].last, '2026-10-09');
  assert.equal(r.series[0].next, '2026-11-09');
  near(r.total, 191.88);
});

test('irregular gaps (3, 50 and 90 days) are not recurring', () => {
  const r = findRecurring([
    { date: '2026-01-01', desc: 'PATREON', amount: 9.99 },
    { date: '2026-01-04', desc: 'PATREON', amount: 9.99 },
    { date: '2026-02-23', desc: 'PATREON', amount: 9.99 },
    { date: '2026-05-24', desc: 'PATREON', amount: 9.99 },
  ]);
  assert.deepEqual(r.series, []);
});

test('a price that moves more than 10% from the median is not recurring', () => {
  // Median is 40; 50 is 25% above it, so the 10% band (4 dollars) fails.
  const r = findRecurring([
    { date: '2026-08-10', desc: 'HYDRO BILL', amount: 40 },
    { date: '2026-09-09', desc: 'HYDRO BILL', amount: 40 },
    { date: '2026-10-09', desc: 'HYDRO BILL', amount: 50 },
  ]);
  assert.deepEqual(r.series, []);
});

test('store numbers, card ids and punctuation are removed from merchant names', () => {
  assert.equal(normalizeMerchant('TIM HORTONS #2187'), 'TIM HORTONS');
  assert.equal(normalizeMerchant('SPOTIFY P0A1B2C3'), 'SPOTIFY');
  assert.equal(normalizeMerchant('ROGERS WIRELESS, MISSISSAUGA'), 'ROGERS WIRELESS MISSISSAUGA');
});

test('bank style file: only the negative amounts are charges', () => {
  const c = readCharges([['2026-10-01', 'PAYROLL', '2927.70'], ['2026-10-02', 'NETFLIX.COM', '-18.99']]);
  assert.deepEqual(c, [{ date: '2026-10-02', desc: 'NETFLIX.COM', amount: 18.99 }]);
});

test('three yearly charges of $120 give a yearly cadence and the next date in 2027', () => {
  const r = findRecurring([
    { date: '2024-03-15', desc: 'AMAZON PRIME', amount: 120 },
    { date: '2025-03-15', desc: 'AMAZON PRIME', amount: 120 },
    { date: '2026-03-15', desc: 'AMAZON PRIME', amount: 120 },
  ]);
  assert.equal(r.series[0].cadence, 'Yearly');
  near(r.series[0].yearly, 120);
  assert.equal(r.series[0].next, '2027-03-15');
});

test('no charges gives an empty list and zero total', () => {
  const r = findRecurring([]);
  assert.deepEqual(r.series, []);
  assert.equal(r.total, 0);
});
