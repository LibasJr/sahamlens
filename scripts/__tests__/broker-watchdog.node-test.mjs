import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
import pg from 'pg';

const url = process.env.WATCHDOG_FIXTURE_DATABASE_URL;
test('broker watchdog exercises isolated PostgreSQL fixture on an IDX holiday', { skip: !url }, async () => {
  const parsed = new URL(url);
  assert.equal(parsed.hostname, '127.0.0.1', 'fixture must be loopback');
  assert.equal(parsed.pathname, '/watchdog_fixture', 'never use a production database');
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  const schema = `test_${randomBytes(8).toString('hex')}`;
  const cwd = mkdtempSync(path.join(tmpdir(), 'broker-watchdog-'));
  const script = path.resolve('scripts/broker-freshness-watchdog.mjs');
  const clock = path.resolve('scripts/__tests__/fixtures/watchdog-clock.mjs');
  const run = () => spawnSync(process.execPath, ['--import', clock, script], { cwd, encoding: 'utf8', env: { ...process.env, DATABASE_URL: url, PGOPTIONS: `-c search_path=${schema}` } });
  try {
    await client.query(`CREATE SCHEMA ${schema}`);
    await client.query(`SET search_path TO ${schema}`);
    await client.query('CREATE TABLE broker_market_daily (trade_date date, source text)');
    await client.query('CREATE TABLE broker_summary_period (end_date date)');
    await client.query("INSERT INTO broker_market_daily VALUES ('2026-12-23', 'IDX_OFFICIAL_API')");
    let result = run();
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stdout, /hari bursa acuan \(WIB\): 2026-12-23/);
    assert.match(result.stdout, /VERDICT SEGAR/);
    await client.query('DELETE FROM broker_market_daily');
    result = run();
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stdout, /VERDICT PERLU TINDAKAN/);
  } finally {
    await client.end();
    rmSync(cwd, { recursive: true, force: true });
  }
});
