import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

const comment = 'Hi its test comment';
const editComment = 'edit comment';

test.describe.serial('Area on project view tests @S686d997f', () => {
  test.beforeEach(async ({ page, createAreaPage }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await createAreaPage.goto('/');
    await createAreaPage.openProject({ projectName: config.projectNameEdit, company: config.companyName });
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Add comments to area @Te48e75b5', async ({ createAreaPage, areaCommentsPage }) => {
    await createAreaPage.goToTab(config.view);
    await areaCommentsPage.addComment(comment);
  });

  test('Edit comment in area @T89c8c945', async ({ createAreaPage, areaCommentsPage }) => {
    await createAreaPage.goToTab(config.view);
    await areaCommentsPage.openAreasWithComment();
    await areaCommentsPage.editComment(comment, editComment);
  });

  test('Verification of adding a comment (displaying the icon) in the Project Progress table @Tdbe7faab', async ({ createAreaPage, areaProgressPage }) => {
    await createAreaPage.goToTab(config.projectProgress);
    const popup = await areaProgressPage.hoverOnElementAndWaitPopup();
    if (!popup) throw new Error('Comment popup not visible');
    await expect(popup).toBeVisible();
  });

  test('Delete comment in area @T6a9b6305', async ({ createAreaPage, areaCommentsPage }) => {
    await createAreaPage.goToTab(config.view);
    await areaCommentsPage.openAreasWithComment();
    await areaCommentsPage.deleteComment(editComment);
  });
});
