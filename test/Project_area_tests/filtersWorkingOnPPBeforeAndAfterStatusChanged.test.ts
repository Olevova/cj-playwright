import { test } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Project area tests @Sd0dae96d', () => {
  test.beforeEach(async ({ page, createAreaPage }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await createAreaPage.goto('/');
    await createAreaPage.openProject({ projectName: config.projectNameMain, company: config.companyName });
    await createAreaPage.goToTab(config.projectProgress);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Filters are working on project progress before and after status changed @Tf2a877e4', async ({ areaProgressPage, createAreaPage }) => {
    await areaProgressPage.verifyStatusPercentageConsistency();
    await areaProgressPage.findAreaInTable(config.toDo);
    await createAreaPage.changeAreaStatus(config.inProgress);
    await createAreaPage.closeAreaModalWindow();
    await areaProgressPage.findAreaInTable(config.toDo);
    await createAreaPage.changeAreaStatus(config.done);
    await createAreaPage.closeAreaModalWindow();
    await areaProgressPage.verifyStatusPercentageConsistency();
    await areaProgressPage.findAreaInTable(config.inProgress);
    await createAreaPage.changeAreaStatus(config.toDo);
    await createAreaPage.closeAreaModalWindow();
    await areaProgressPage.verifyStatusPercentageConsistency();
    await areaProgressPage.findAreaInTable(config.done);
    await createAreaPage.changeAreaStatus(config.toDo);
    await createAreaPage.closeAreaModalWindow();
    await areaProgressPage.verifyStatusPercentageConsistency();
  });
});
