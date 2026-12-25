import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isTradingDate, lastExpectedTradingDay, missingTradingDays } from '../idx-watchdog-calendar.mjs';

test('Christmas holidays do not count as missing trading days', () => {
  assert.equal(isTradingDate('2026-12-24'), false);
  assert.equal(isTradingDate('2026-12-25'), false);
  assert.equal(lastExpectedTradingDay('2026-12-26'), '2026-12-23');
  assert.equal(missingTradingDays('2026-12-23', '2026-12-26'), 0);
  assert.equal(missingTradingDays('2026-12-23', '2026-12-28'), 1);
});

test('unknown calendar year fails closed', () => {
  assert.throws(() => isTradingDate('2028-01-04'), /calendar/i);
});
test('2027 BEI holidays and yearly session count match official calendar', () => {
  for (const day of ['2027-01-01', '2027-01-05', '2027-03-09', '2027-05-20', '2027-12-31']) assert.equal(isTradingDate(day), false, day);
  let sessions = 0;
  for (let d = new Date('2027-01-01T00:00:00Z'); d.getUTCFullYear() === 2027; d.setUTCDate(d.getUTCDate() + 1)) {
    if (isTradingDate(d.toISOString().slice(0, 10))) sessions++;
  }
  assert.equal(sessions, 241);
});
