import path from 'path';
import fs from 'fs';
import axios from 'axios';
import type { BrowserContext } from 'playwright';
import { createBrowser } from './browser.fixture';
import { LoginPage } from '../pages/auth/login.page';
import config from '../utils/config';
import type { UserRole } from '../types';

const STORAGE_DIR = path.join(__dirname, '../auth-storage');

function storagePath(userKey: UserRole): string {
  return path.join(STORAGE_DIR, `${userKey}.json`);
}

export async function getStorageState(
  userKey: UserRole,
  email: string,
  password: string
): Promise<string> {
  const filePath = storagePath(userKey);
  if (fs.existsSync(filePath)) return filePath;
  if (!fs.existsSync(STORAGE_DIR)) fs.mkdirSync(STORAGE_DIR, { recursive: true });

  const { browser, context, page } = await createBrowser();
  try {
    const loginPage = new LoginPage(page);
    await loginPage.userLogIn(email, password);
    await context.storageState({ path: filePath });
  } finally {
    await browser.close();
  }
  return filePath;
}

export async function apiLogout(context: BrowserContext): Promise<void> {
  const cookies = await context.cookies();
  const jsessionId = cookies.find(c => c.name === 'JSESSIONID')?.value;
  const xsrfToken  = cookies.find(c => c.name === 'XSRF-TOKEN')?.value;
  if (!jsessionId) return;

  const client = axios.create({
    baseURL: config.baseUrlBackend,
    headers: {
      Cookie: `JSESSIONID=${jsessionId}${xsrfToken ? `; XSRF-TOKEN=${xsrfToken}` : ''}`,
    },
  });
  try {
    const csrf = await client.get<{ token: string }>('/csrf/token');
    await client.post('/logout', '', {
      headers: {
        'X-XSRF-TOKEN': csrf.data.token,
        'Content-Type': 'text/plain',
        Origin:         config.baseUrlFrontend,
      },
    });
  } catch { /* best-effort */ }
}

export function clearStorageState(userKey: UserRole): void {
  const f = storagePath(userKey);
  if (fs.existsSync(f)) fs.unlinkSync(f);
}
