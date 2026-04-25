import { test } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Standard User role @S7e09d7c0', () => {
  test.use({ storageState: 'auth-storage/ca.json' });

  test.beforeEach(async ({ page, createAreaPage }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await createAreaPage.goto('/');
    await createAreaPage.openProject({ projectName: config.projectNameAdmin });
    await createAreaPage.goToTab(config.view);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Add an Empty comment to the Area @Td523992d', async ({ areaCommentsPage, createAreaPage }) => {
    await areaCommentsPage.checkSaveBtnForCommentDisabled();
    await createAreaPage.closeAreaModalWindow();
  });
});
