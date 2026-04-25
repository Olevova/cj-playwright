import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe.serial('Area status and weight tests @Sc6ecacd5', () => {
  test.beforeEach(async ({ page, createAreaPage }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await createAreaPage.goto('/');
    await createAreaPage.openProject({ projectName: config.projectNameMain, company: config.companyName });
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Change area status in project @Tb28627eb @regression', async ({ createAreaPage, areaProgressPage }) => {
    await createAreaPage.goToTab(config.projectProgress);
    await areaProgressPage.findAreaInTable();
    await createAreaPage.changeAreaStatus(config.inProgress);
    await areaProgressPage.changeColorProgressStatusByClick();
    await createAreaPage.changeAreaStatus(config.done);
    await createAreaPage.changeAreaStatus(config.inProgress);
    await areaProgressPage.changeColorProgressStatusByBtn();
    await createAreaPage.changeAreaStatus(config.toDo);
  });

  test('Change area status in builder @T50f0e3f2 @regression', async ({ createAreaPage, areaProgressPage }) => {
    await createAreaPage.goToTab(config.view);
    await areaProgressPage.findAreaInView();
    await createAreaPage.changeAreaStatus(config.inProgress);
    await areaProgressPage.changeColorProgressStatusByClick();
    await createAreaPage.changeAreaStatus(config.done);
    await createAreaPage.changeAreaStatus(config.inProgress);
    await areaProgressPage.changeColorProgressStatusByBtn();
    await createAreaPage.changeAreaStatus(config.toDo);
    await createAreaPage.closeAreaModalWindow();
    const status = await createAreaPage.getAreaStatus(config.apiUnit, config.apiRoom, config.apiRoom);
    expect(status).toBe(config.indexStatusInArea.ToDo);
  });
});
