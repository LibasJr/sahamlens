import assert from 'node:assert/strict';
import test from 'node:test';
import {
  fetchArchiveHtml,
  normalizeDatabaseUrl,
  resolveDatabaseSsl,
} from '../sync-ownership-flow-ksei.mjs';

test('retry terbatas, cooldown, dan pemulihan tanpa job tambahan', async () => {
  let calls = 0;
  const waits = [];
  const result = await fetchArchiveHtml({
    fetchImpl: async () => ++calls <= 5 ? { ok: false, status: 500 } : { ok: true, text: async () => 'ok' },
    sleepImpl: async (ms) => waits.push(ms),
  });
  assert.equal(result, 'ok');
  assert.equal(calls, 6);
  assert.deepEqual(waits, [2000, 4000, 8000, 16000, 60000]);
});

test('HTTP 500 habis setelah 15 percobaan dan melempar error final', async () => {
  let calls = 0;
  const waits = [];
  await assert.rejects(fetchArchiveHtml({
    fetchImpl: async () => { calls++; return { ok: false, status: 500 }; },
    sleepImpl: async (ms) => waits.push(ms),
  }), /HTTP 500/);
  assert.equal(calls, 15);
  assert.deepEqual(waits, [2000, 4000, 8000, 16000, 60000, 2000, 4000, 8000, 16000, 60000, 2000, 4000, 8000, 16000]);
});

test('4xx permanen gagal langsung, timeout jaringan boleh retry', async () => {
  for (const status of [400, 401, 403, 404]) {
    let calls = 0;
    await assert.rejects(fetchArchiveHtml({
      fetchImpl: async () => { calls++; return { ok: false, status }; },
      sleepImpl: async () => assert.fail('unexpected retry'),
    }), new RegExp(`HTTP ${status}`));
    assert.equal(calls, 1);
  }
  let calls = 0;
  assert.equal(await fetchArchiveHtml({
    fetchImpl: async () => { if (++calls === 1) throw new Error('timeout'); return { ok: true, text: async () => 'ok' }; },
    sleepImpl: async () => {},
  }), 'ok');
  assert.equal(calls, 2);
});

test('loopback menghapus sslmode agar proses anak tidak mencoba TLS', () => {
  for (const host of ['127.0.0.1', 'localhost', '[::1]']) {
    const input = `postgresql://user:secret@${host}:5432/db?sslmode=require&x=1`;
    const normalized = normalizeDatabaseUrl(input);
    const parsed = new URL(normalized);
    assert.equal(parsed.searchParams.has('sslmode'), false);
    assert.equal(parsed.searchParams.get('x'), '1');
    assert.equal(resolveDatabaseSsl(normalized), false);
  }
});

test('database remote menaikkan TLS menjadi verify-full', () => {
  const normalized = normalizeDatabaseUrl(
    'postgresql://user:secret@db.example.com:5432/db?sslmode=require',
  );
  assert.equal(new URL(normalized).searchParams.get('sslmode'), 'verify-full');
  assert.deepEqual(resolveDatabaseSsl(normalized), { rejectUnauthorized: true });
});
