import path from 'path';
import fs from 'fs';
import type { Page } from 'playwright';

declare global {
  // eslint-disable-next-line no-var
  var __activePage__: Page | null;
}

const OUTPUT_DIR = path.join(__dirname, '../colorjob');

exports.mochaHooks = {
  async afterEach(this: Mocha.Context): Promise<void> {
    if (this.currentTest?.state !== 'failed') return;
    const page = global.__activePage__;
    if (!page) return;

    const safeName = (this.currentTest.title ?? 'unknown')
      .replace(/[^a-z0-9]/gi, '_')
      .substring(0, 80);

    try {
      if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });
      await page.screenshot({ path: path.join(OUTPUT_DIR, `${safeName}.png`), fullPage: true });
    } catch { /* never block test result */ }
  },
};
