import type { Browser, BrowserContext, Page } from 'playwright';

export interface BrowserSession {
  browser: Browser;
  context: BrowserContext;
  page: Page;
}

export interface CreateBrowserOptions {
  storageState?: string;
}

export type UserRole = 'sa' | 'ca' | 'pm' | 'member' | 'viewer';
