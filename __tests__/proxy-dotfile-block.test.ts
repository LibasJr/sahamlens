import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

vi.mock('@/shared/auth/jwt', () => ({
  decrypt: vi.fn().mockResolvedValue(null),
}));
vi.mock('@/shared/auth/admin-token', () => ({
  verifyAdminToken: vi.fn().mockResolvedValue(false),
}));
vi.mock('@/shared/middleware/rate-limiter', () => ({
  checkRateLimitShared: vi.fn().mockResolvedValue({ allowed: true }),
}));

import { proxy } from '../proxy';

describe('proxy dotfile and sensitive probe blocking', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it.each([
    '/.env',
    '/.env.prod',
    '/.env.local',
    '/api/.env',
    '/gcp/.env',
    '/config/.env',
    '/.git/config',
    '/.git/HEAD',
    '/.aws/credentials',
    '/wp-login.php',
    '/backup.sql',
  ])('mengembalikan 404 kosong untuk probe %s', async (path) => {
    const req = new NextRequest(`http://localhost:3001${path}`);
    const res = await proxy(req);
    expect(res.status).toBe(404);
    expect(res.headers.get('location')).toBeNull();
  });

  it('tetap mengizinkan /.well-known/', async () => {
    const req = new NextRequest('http://localhost:3001/.well-known/security.txt');
    const res = await proxy(req);
    expect(res.status).not.toBe(404);
  });
});
