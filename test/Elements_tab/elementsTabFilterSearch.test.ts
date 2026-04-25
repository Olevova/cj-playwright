import { test } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('List of Elements @S58970502', () => {
  test.use({ storageState: 'auth-storage/ca.json' });

  let url = '';

  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Verify filtering by floor, status, and combined filters works correctly. @Tfcb40f8d', async ({ elementsTabPage, page }) => {
      await elementsTabPage.goto('/');
      await elementsTabPage.openProject({ projectName: config.projectNameMain });
      url = page.url();
      await elementsTabPage.goToElementsTab();
      await elementsTabPage.filterElements({ floor: config.floor1 });
      await elementsTabPage.chekElementsFilter({ floor: config.floor1 });
      await elementsTabPage.clearFilterFormByIcon();
      await elementsTabPage.filterElements({ status: config.toDo });
      await elementsTabPage.chekElementsFilter({ status: config.toDo });
      await elementsTabPage.clearFilterFormByIcon();
      await elementsTabPage.filterElements({ floor: config.floor1, status: config.toDo });
      await elementsTabPage.chekElementsFilter({ floor: config.floor1, status: config.toDo });
      await elementsTabPage.clearFilterFormByIcon();
    });

  test('Verify searching by ID, name, and combined search works correctly. @Tf6136302', async ({ elementsTabPage, createAreaPage, page }) => {
      await page.goto(url);
      await createAreaPage.openAreaPopUpInBuilderTab(config.apiUnit2, config.apiRoom, config.apiRoom);
      const id = await createAreaPage.getAreaIdInAreaPopUp(true);
      await elementsTabPage.goToElementsTab();
      await elementsTabPage.searchingAreasByNameOrId(config.apiUnit2, false, true);
      await elementsTabPage.searchingAreasByNameOrId(false, id, true);
    });
});
