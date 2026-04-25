import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Area comments tests @Sa128eb7d', () => {
  test.beforeEach(async ({ page, createAreaPage }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await createAreaPage.goto('/');
    await createAreaPage.openProject({ projectName: config.projectNameMain, company: config.companyName });
    await createAreaPage.goToTab(config.view);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Navigate to the User profile via mention within the comment @T1ddecfeb @regression', async ({ areaCommentsPage }) => {
    await areaCommentsPage.addUser(config.taskTestUser);
    await areaCommentsPage.goToUserList();
  });

  test('Cancel Comment Creation with adding attachment within the comment in the Area @T6051c2a5', async ({ page, areaCommentsPage, createAreaPage }) => {
    await areaCommentsPage.addFileToComment('photo', config.attachmentFilePhoto, false);
    await page.locator('.cansel-create-btn').click();
    const hasAttachment = await areaCommentsPage.checkAttachmentInComments(config.attachmentFilePhoto);
    if (hasAttachment) throw new Error('Attachment was added unexpectedly');
    await createAreaPage.closeAreaModalWindow();
  });

  test('Delete mentioned user from comment @Td1d85a20 @regression', async ({ areaCommentsPage, createAreaPage }) => {
    await areaCommentsPage.deleteUserFromComment(`@${config.taskTestUser}`);
    await createAreaPage.closeAreaModalWindow();
  });

  test('Image Preview and Opening Behavior for Image Files in Comments and Separate Sections @T35dba41f @regression', async ({ page, areaCommentsPage, createAreaPage }) => {
    await areaCommentsPage.addFileToComment('photo');
    const hasAttachment = await areaCommentsPage.checkAttachmentInComments(config.attachmentFilePhoto);
    if (!hasAttachment) throw new Error('Test failed');
    await areaCommentsPage.checkImagePreview(config.attachmentFilePhoto);
    await page.locator('#btnCloseModalPreview').click();
    await areaCommentsPage.deleteComment('photo');
    const stillHasAttachment = await areaCommentsPage.checkAttachmentInComments(config.attachmentFilePhoto);
    if (stillHasAttachment) throw new Error('Test failed');
    await createAreaPage.closeAreaModalWindow();
  });
});
