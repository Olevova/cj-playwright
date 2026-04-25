import 'dotenv/config';
import type { Page } from 'playwright';

const isLambdaTest =
  (process.env.RUNNING_IN_TEAMCITY === 'true' || process.env.RUNNING_IN_DOCKER === 'true') &&
  process.env.RUNNING_WITHOUT_VIDEO !== 'true';

export async function lambdaSetName(page: Page, name: string): Promise<void> {
  if (!isLambdaTest) return;
  await page.evaluate(
    (_: unknown) => {},
    `lambdatest_action: ${JSON.stringify({ action: 'setTestName', arguments: { name } })}`
  );
}

export async function lambdaSetStatus(page: Page, status: 'passed' | 'failed'): Promise<void> {
  if (!isLambdaTest) return;
  await page.evaluate(
    (_: unknown) => {},
    `lambdatest_action: ${JSON.stringify({ action: 'setTestStatus', arguments: { status } })}`
  );
}
