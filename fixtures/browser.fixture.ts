import { chromium } from 'playwright';
import type { Browser, BrowserContext, Page } from 'playwright';
import 'dotenv/config';
import type { BrowserSession, CreateBrowserOptions } from '../types';

const VIEWPORT = {
  width:  parseInt(process.env.VIEWPORT_WIDTH  ?? '1440'),
  height: parseInt(process.env.VIEWPORT_HEIGHT ?? '900'),
};

const isLambdaTest =
  (process.env.RUNNING_IN_TEAMCITY === 'true' || process.env.RUNNING_IN_DOCKER === 'true') &&
  process.env.RUNNING_WITHOUT_VIDEO !== 'true';

const isHeadless = process.env.RUNNING_WITHOUT_VIDEO === 'true';

export async function createBrowser(options: CreateBrowserOptions = {}): Promise<BrowserSession> {
  let browser: Browser;

  if (isLambdaTest) {
    const { ltCapabilities } = await import('../capabilities');
    const ws = `wss://cdp.lambdatest.com/playwright?capabilities=${encodeURIComponent(JSON.stringify(ltCapabilities))}`;
    browser = await chromium.connect(ws);
  } else {
    browser = await chromium.launch({
      headless: isHeadless,
      args: isHeadless ? ['--no-sandbox', '--disable-dev-shm-usage'] : [],
    });
  }

  const context: BrowserContext = await browser.newContext({
    viewport:          VIEWPORT,
    ignoreHTTPSErrors: true,
    acceptDownloads:   true,
    permissions:       ['clipboard-read', 'clipboard-write'],
    storageState:      options.storageState,
    recordVideo:       { dir: './colorjob/videos/', size: { width: 1280, height: 720 } },
  });

  const page: Page = await context.newPage();
  return { browser, context, page };
}

export async function closeBrowser(browser: Browser): Promise<void> {
  await browser.close();
}
