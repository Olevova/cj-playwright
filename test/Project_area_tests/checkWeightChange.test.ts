import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Area status and weight tests @Sc6ecacd5', () => {
  test.beforeEach(async ({ page, createAreaPage }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await createAreaPage.goto('/');
    await createAreaPage.openProject({ projectName: config.projectNameMain, company: config.companyName });
    await createAreaPage.goToTab(config.view);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Change area status and weight in builder @T49839858 @regression', async ({ createAreaPage, areaProgressPage, weightChangePage }) => {
    const startProgress = await areaProgressPage.getProjectProgress();
    await areaProgressPage.findAreaInView();
    await createAreaPage.changeAreaStatus(config.done);
    await weightChangePage.closeAreaAndCheckProgress();
    const progressAfterDone = await areaProgressPage.getProjectProgress();
    await areaProgressPage.findAreaInView(config.indexStatusInArea.Done);
    await weightChangePage.findeWeightAndChangeIt(config.huge);
    await weightChangePage.closeAreaAndCheckProgress();
    const progressAfterHuge = await areaProgressPage.getProjectProgress();
    await areaProgressPage.findAreaInView(config.indexStatusInArea.Done);
    await weightChangePage.findeWeightAndChangeIt(config.medium);
    await createAreaPage.changeAreaStatus(config.toDo);
    await weightChangePage.closeAreaAndCheckProgress();
    const progressAfterToDo = await areaProgressPage.getProjectProgress();
    expect(progressAfterDone).toBeGreaterThan(startProgress);
    expect(progressAfterHuge).toBeGreaterThan(progressAfterDone);
    expect(progressAfterToDo).toBeLessThan(progressAfterDone);
  });
});
