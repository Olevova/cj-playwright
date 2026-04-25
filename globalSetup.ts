/**
 * Global setup — runs once before the entire test suite.
 * Pre-creates storage state files for all user roles via raw HTTPS (no browser).
 *
 * Flow per role:
 *   1. GET  /backend/csrf/token  → captures XSRF-TOKEN cookie + token value from JSON body
 *   2. POST /backend/login       → with X-XSRF-TOKEN header, gets remember_me + JSESSIONID
 *   3. Writes a Playwright-compatible storageState JSON with both cookies
 *
 * remember_me has 14-day expiry, so files stay valid across test runs.
 * JSESSIONID is also saved for the current session as a fallback.
 */
import https from 'https';
import path from 'path';
import fs from 'fs';
import 'dotenv/config';
import config from './utils/config';
import type { UserRole } from './types';

const STORAGE_DIR = path.join(__dirname, 'auth-storage');
const HOST        = new URL(process.env.BASE_URL || 'https://dev-frontend.colorjob.terenbro.com').hostname;

// Re-login if storage state file is older than this (remember_me is 14 days, refresh weekly)
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

interface RoleConfig {
  key:      UserRole;
  email:    string;
  password: string;
}

const roles: RoleConfig[] = [
  { key: 'sa',     email: config.email,           password: config.password },
  { key: 'ca',     email: config.emailCA,          password: config.passwordCA },
  { key: 'pm',     email: config.emailManager,     password: config.passwordManager },
  { key: 'member', email: config.emailMember,      password: config.passwordMember },
  { key: 'viewer', email: config.emailViewer,      password: config.passwordViewer },
];

interface HttpResult {
  status:  number;
  headers: Record<string, string | string[]>;
  body:    string;
}

function httpsRequest(options: https.RequestOptions, body?: string): Promise<HttpResult> {
  return new Promise((resolve, reject) => {
    const req = https.request({ ...options, rejectUnauthorized: false }, (res) => {
      let data = '';
      res.on('data', (chunk: string) => { data += chunk; });
      res.on('end', () => resolve({ status: res.statusCode!, headers: res.headers as Record<string, string | string[]>, body: data }));
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

function parseCookies(setCookieHeaders: string[]): Record<string, { value: string; attrs: string }> {
  const result: Record<string, { value: string; attrs: string }> = {};
  for (const header of setCookieHeaders) {
    const [nameValue, ...attrParts] = header.split(';');
    const eqIdx = nameValue.indexOf('=');
    if (eqIdx === -1) continue;
    const name  = nameValue.slice(0, eqIdx).trim();
    const value = nameValue.slice(eqIdx + 1).trim();
    result[name] = { value, attrs: attrParts.join(';') };
  }
  return result;
}

function getSetCookies(headers: Record<string, string | string[]>): string[] {
  const raw = headers['set-cookie'];
  if (!raw) return [];
  return Array.isArray(raw) ? raw : [raw];
}

async function createStorageState(role: RoleConfig): Promise<void> {
  const filePath = path.join(STORAGE_DIR, `${role.key}.json`);
  if (fs.existsSync(filePath)) {
    const ageMs = Date.now() - fs.statSync(filePath).mtimeMs;
    if (ageMs < MAX_AGE_MS) return; // still fresh
    console.log(`  ↺ auth-storage/${role.key}.json is stale, refreshing...`);
  }

  // Step 1: GET /backend/csrf/token to get XSRF cookie + token value
  const csrfRes = await httpsRequest({ hostname: HOST, path: '/backend/csrf/token', method: 'GET' });
  const csrfCookies = parseCookies(getSetCookies(csrfRes.headers));
  const xsrfCookieValue = csrfCookies['XSRF-TOKEN']?.value ?? '';

  let xsrfTokenValue = xsrfCookieValue;
  try {
    const body = JSON.parse(csrfRes.body) as { token?: string };
    if (body.token) xsrfTokenValue = body.token;
  } catch { /* ignore */ }

  // Build cookie jar for the POST request (include all cookies from step 1)
  const cookieJar = Object.entries(csrfCookies)
    .map(([name, { value }]) => `${name}=${value}`)
    .join('; ');

  // Step 2: POST /backend/login with URL-encoded form + XSRF token
  const formBody = new URLSearchParams({ email: role.email, password: role.password, remember_me: 'on' }).toString();

  const loginRes = await httpsRequest({
    hostname: HOST,
    path:     '/backend/login',
    method:   'POST',
    headers: {
      'Content-Type':    'application/x-www-form-urlencoded',
      'Content-Length':  Buffer.byteLength(formBody),
      'Origin':          `https://${HOST}`,
      'Referer':         `https://${HOST}/login`,
      'X-XSRF-TOKEN':    xsrfTokenValue,
      'X-Current-URL':   `https://${HOST}/login`,
      'Cookie':          cookieJar,
    },
  }, formBody);

  if (loginRes.status !== 200) {
    throw new Error(`[globalSetup] Login failed for ${role.key}: HTTP ${loginRes.status}\n${loginRes.body}`);
  }

  const loginCookies = parseCookies(getSetCookies(loginRes.headers));

  if (!loginCookies['JSESSIONID'] && !loginCookies['remember_me']) {
    throw new Error(`[globalSetup] No auth cookies received for ${role.key}. Response: ${loginRes.body.slice(0, 500)}`);
  }

  // Build Playwright storageState JSON
  const now = Date.now();
  const playwrightCookies: object[] = [];

  if (loginCookies['JSESSIONID']) {
    playwrightCookies.push({
      name:     'JSESSIONID',
      value:    loginCookies['JSESSIONID'].value,
      domain:   HOST,
      path:     '/',
      expires:  -1,
      httpOnly: true,
      secure:   false,
      sameSite: 'Lax',
    });
  }

  if (loginCookies['remember_me']) {
    // remember_me expires in 14 days; parse from Max-Age or Expires attr if present
    const rawAttrs = loginCookies['remember_me'].attrs;
    const maxAgeMatch = rawAttrs.match(/Max-Age=(\d+)/i);
    const expiresMs = maxAgeMatch
      ? now / 1000 + parseInt(maxAgeMatch[1], 10)
      : now / 1000 + 14 * 24 * 3600;

    playwrightCookies.push({
      name:     'remember_me',
      value:    loginCookies['remember_me'].value,
      domain:   HOST,
      path:     '/',
      expires:  expiresMs,
      httpOnly: true,
      secure:   true,  // must be true so Chromium stores a SameSite=None cookie
      sameSite: 'None',
    });
  }

  const storageState = { cookies: playwrightCookies, origins: [] };
  fs.writeFileSync(filePath, JSON.stringify(storageState, null, 2));
  console.log(`  ✔ auth-storage/${role.key}.json created (JSESSIONID=${!!loginCookies['JSESSIONID']}, remember_me=${!!loginCookies['remember_me']})`);
}

export default async function globalSetup(): Promise<void> {
  if (!fs.existsSync(STORAGE_DIR)) {
    fs.mkdirSync(STORAGE_DIR, { recursive: true });
  }

  console.log('\n[globalSetup] Creating auth storage states...');
  for (const role of roles) {
    await createStorageState(role);
  }
  console.log('[globalSetup] Done.\n');
}
