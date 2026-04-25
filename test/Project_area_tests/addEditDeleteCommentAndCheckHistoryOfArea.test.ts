import { test } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Area comments sections tests @Sa128eb7d', () => {
  test.beforeEach(async ({ page, createAreaPage }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await createAreaPage.goto('/');
    await createAreaPage.openProject({ projectName: config.projectNameMain, company: config.companyName });
    await createAreaPage.goToTab(config.view);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Check History Log After Replacing Status in Area @Td8c57612 @regression', async ({ createAreaPage, areaProgressPage, areaHistoryPage }) => {
    await areaProgressPage.findAreaInView();
    await createAreaPage.changeAreaStatus(config.inProgress);
    await areaHistoryPage.checkHistory(config.toDo);
    await createAreaPage.changeAreaStatus(config.toDo);
    await areaHistoryPage.checkHistory(config.inProgress);
    await createAreaPage.closeAreaModalWindow();
  });
});
