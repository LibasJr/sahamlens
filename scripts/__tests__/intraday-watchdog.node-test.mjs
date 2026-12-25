import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, chmodSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
function run(day, hour, failQuery = '') {
  const bin = mkdtempSync(path.join(tmpdir(), 'intraday-test-'));
  try {
    const scripts = {
      date: `#!/bin/sh\ncase "$1" in +%F) printf '${day}' ;; +%u) printf '5' ;; +%H) printf '${hour}' ;; esac\n`,
      psql: `#!/bin/sh\ncase "$*" in *"${failQuery || '__never_fail__'}"*) exit 1 ;; *"max(trading_date)::text"*) printf '2026-12-23' ;; *"count(*)"*) printf '1' ;; esac\n`,
    };
    for (const [name, contents] of Object.entries(scripts)) { const file = path.join(bin, name); writeFileSync(file, contents); chmodSync(file, 0o755); }
    return spawnSync('bash', ['deploy/intraday-watchdog/intraday-collect-watchdog.sh'], { cwd: root, encoding: 'utf8', env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, DATABASE_URL: 'fixture', SAHAMLENS_APP_DIR: root, SAHAMLENS_ALERT_WEBHOOK: '' } });
  } finally { rmSync(bin, { recursive: true, force: true }); }
}
test('holiday ignores screener success and stale previous session', () => {
  const r = run('2026-12-25', '19');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /2026-12-23/);
});
test('open session with missing bars alarms', () => {
  const r = run('2026-12-28', '19');
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stderr, /hari bursa 2026-12-28/);
});
test('unknown year exits nonzero without claiming healthy', () => {
  const r = run('2028-01-04', '19');
  assert.equal(r.status, 2, r.stdout + r.stderr);
  assert.doesNotMatch(r.stdout, /OK -/);
});
test('database failure on a holiday never reports healthy', () => {
  const r = run('2026-12-25', '19', 'max(trading_date)::text');
  assert.notEqual(r.status, 0, r.stdout + r.stderr);
  assert.doesNotMatch(r.stdout, /OK -/);
});
for (const [day, query] of [
  ['2026-12-28', 'job_run_log'],
  ['2026-12-25', 'select count(*) from intraday_signals'],
  ['2026-12-25', 'intraday_oos_protocols'],
]) {
  test(`failure in ${query} fails closed`, () => {
    const r = run(day, '19', query);
    assert.equal(r.status, 2, r.stdout + r.stderr);
    assert.doesNotMatch(r.stdout, /OK -/);
  });
}
