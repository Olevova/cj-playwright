import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('List of Areas @S58970502', () => {
  test.use({ storageState: 'auth-storage/pm.json' });

  const comment = config.randomDateFunc();
  const editComment = config.randomDateFunc();
  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await page.goto('/');
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Verify Back Arrow and Link Icon @Ta1e8ec4f @regression', async ({ elementsTabPage: areaTabPage, page }) => {
   
    await areaTabPage.openProject({ projectName: config.projectNameForUserManager });
    await areaTabPage.goToElementsTab();
    const id = await areaTabPage.getAreaInElementsTabByName();
    await areaTabPage.navigatToItemPageByClickIdOnElementsTab(false);
    await areaTabPage.copyAreaLink();
    const copiedLink = await page.evaluate(() => navigator.clipboard.readText());
    const newTab = await page.context().newPage();
    await newTab.goto(copiedLink);
    await areaTabPage.checkUrlContains(id);
    await newTab.close();
    await areaTabPage.goBackByBackArrow(id);
  });

  test('Verify File Upload, Display, and Deletion @T87c86a86 @regression', async ({ elementsTabPage: areaTabPage }) => {

    await areaTabPage.openProject({ projectName: config.projectNameForUserManager });
    await areaTabPage.goToElementsTab();
    const id = await areaTabPage.getAreaInElementsTabByName();

    // Clean up any files left over from a previous failed run
    await areaTabPage.navigatToItemPageByClickIdOnElementsTab(id);
    await areaTabPage.goToFilesTabInPopup();
    await areaTabPage.deleteAllFilesOnPage();
    await areaTabPage.goBackByBackArrow(id);
    await areaTabPage.closeAreaModalWindow();

    const areaHasAttachmentBefore = await areaTabPage
      .checkIfItemInElementsTable({ file: true }, id)
      .catch(() => null);
    expect(areaHasAttachmentBefore).toBeNull();
    await areaTabPage.navigatToItemPageByClickIdOnElementsTab(id);
    await areaTabPage.addFile(config.attachmentFilePhoto);
    await areaTabPage.goBackByBackArrow(id);
    await areaTabPage.closeAreaModalWindow();
    await areaTabPage.checkIfItemInElementsTable({ file: true }, id);
    await areaTabPage.navigatToItemPageByClickIdOnElementsTab(id);
    await areaTabPage.goToFilesTabInPopup();
    await areaTabPage.deleteFile(config.attachmentFilePhoto);
    const isFile = await areaTabPage.isFileVisibleInList(config.attachmentFilePhoto);
    expect(isFile).toBe(false);
    await areaTabPage.goBackByBackArrow(id);
    await areaTabPage.closeAreaModalWindow();
    const areaHasAttachmentAfter = await areaTabPage
      .checkIfItemInElementsTable({ file: true }, id)
      .catch(() => null);
    expect(areaHasAttachmentAfter).toBeNull();
  });

  test('Verify Comment Section Functionality @T3fc43ef8 @regression', async ({ elementsTabPage: areaTabPage}) => {

    await areaTabPage.openProject({ projectName: config.projectNameForUserManager });
    await areaTabPage.goToElementsTab();
    const id = await areaTabPage.getAreaInElementsTabByName();

    // Clean up any comments or files left over from a previous failed run
    await areaTabPage.navigatToItemPageByClickIdOnElementsTab(id);
    await areaTabPage.deleteAllCommentsOnPage();
    await areaTabPage.goToFilesTabInPopup();
    await areaTabPage.deleteAllFilesOnPage();
    await areaTabPage.goBackByBackArrow(id);
    await areaTabPage.closeAreaModalWindow();

    const areaHasAttachmentBefore = await areaTabPage
      .checkIfItemInElementsTable({ file: true, comment: true }, id)
      .catch(() => null);
    expect(areaHasAttachmentBefore).toBeNull();
    await areaTabPage.navigatToItemPageByClickIdOnElementsTab(id);
    await areaTabPage.addFileToComment(comment, config.attachmentFilePhoto, true);
    await areaTabPage.goBackByBackArrow(id);
    await areaTabPage.closeAreaModalWindow();
    await areaTabPage.checkIfItemInElementsTable({ comment: true }, id);
    await areaTabPage.navigatToItemPageByClickIdOnElementsTab(id);
    await areaTabPage.editComment(comment, editComment);
    await areaTabPage.deleteComment(editComment);
    await areaTabPage.goBackByBackArrow(id);
    await areaTabPage.closeAreaModalWindow();
    const areaHasAttachmentAfter = await areaTabPage
      .checkIfItemInElementsTable({ comment: true }, id)
      .catch(() => null);
    expect(areaHasAttachmentAfter).toBeNull();
  });

  test('File Upload Limits in Comments @T2a17c112 @regression', async ({ elementsTabPage: areaTabPage, page }) => {

    await areaTabPage.openProject({ projectName: config.projectNameForUserManager });
    await areaTabPage.goToElementsTab();
    const id = await areaTabPage.getAreaInElementsTabByName();
    await areaTabPage.navigatToItemPageByClickIdOnElementsTab(id);
    await areaTabPage.addingCertainNumberOfFilesToComments();
    const errorUpload = await areaTabPage.getTextArray(page.locator('.small-error-text-field'));
    expect(errorUpload.includes(config.filesAttachments)).toBe(true);
  });
});
