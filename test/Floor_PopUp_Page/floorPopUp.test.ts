import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Floor Popup/Page @S3f4cfb60', () => {
  test.use({ storageState: 'auth-storage/ca.json' });

  const elementType = config.elementTabTypes.floor;
  const fileNotFoundMessage = 'File not find';
  const comment = config.randomDateFunc();

  let url = '';

  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Verify Floor Popup navigation by ID and Name from Elements Tab @Tdc486acf', async ({ elementsTabPage: areaTabPage, page }) => {
    await areaTabPage.goto('/');
    await areaTabPage.openProject({ projectName: config.projectNameEdit });
    await areaTabPage.goToElementsTab();
    url = page.url();
    await areaTabPage.openPopUpByNameAndType(config.floor1, elementType);
    const id = await areaTabPage.getItemIdOnPopUp();
    await areaTabPage.closeItemPopup();
    await areaTabPage.openPopUpById(id);
    await areaTabPage.closeItemPopup();
  });

  test('Verify adding a file to a separate section for a Floor Popup - Paperclip icon appears @T795d3c28', async ({ elementsTabPage: areaTabPage, page }) => {
    await page.goto(url);
    await areaTabPage.openPopUpByNameAndType(config.floor1, elementType);
    const id = await areaTabPage.getItemIdOnPopUp();
    await areaTabPage.addFile();
    await areaTabPage.closeItemPopup();
    await areaTabPage.checkIfItemInElementsTable({ file: true }, id);
  });

  test('Verify delete a file from separate section for a Floor Popup - Paperclip icon disappear @T1cc24b70', async ({ elementsTabPage: areaTabPage, page }) => {
    await page.goto(url);
    await areaTabPage.openPopUpByNameAndType(config.floor1, elementType);
    const id = await areaTabPage.getItemIdOnPopUp();
    await areaTabPage.goToFilesTabInPopup();
    await areaTabPage.deleteFile(config.attachmentFilePhoto);
    await areaTabPage.closeItemPopup();
    const attachmentIcon = await areaTabPage
      .checkIfItemInElementsTable({ file: true }, id)
      .catch(() => null);
    expect(attachmentIcon).toBeNull();
  });

  test('Verify adding a comment for a Floor Popup - comment icon appears @T46126b43', async ({ elementsTabPage: areaTabPage, page }) => {
    await page.goto(url);
    await areaTabPage.openPopUpByNameAndType(config.floor1, elementType);
    const id = await areaTabPage.getItemIdOnPopUp();
    await areaTabPage.enterAndSaveComment(comment);
    await areaTabPage.closeItemPopup();
    await areaTabPage.checkIfItemInElementsTable({ comment: true }, id);
  });

  test('Verify delete a comment for a Floor Popup - comment icon disappears  @T30b68939', async ({ elementsTabPage: areaTabPage, page }) => {
    await page.goto(url);
    await areaTabPage.openPopUpByNameAndType(config.floor1, elementType);
    const id = await areaTabPage.getItemIdOnPopUp();
    await areaTabPage.deleteCommentFromPopUp(comment);
    await areaTabPage.notificationCheck();
    await areaTabPage.closeItemPopup();
    const floorComment = await areaTabPage
      .checkIfItemInElementsTable({ comment: true }, id)
      .catch(() => null);
    expect(floorComment).toBeNull();
  });

  test('Synchronizing Attachment Deletion Between Files Tab and Separate Section (Floor Popup/Page) @T74a14242', async ({ elementsTabPage: areaTabPage, page }) => {
    await page.goto(url);
    await areaTabPage.openPopUpByNameAndType(config.floor1, elementType);
    await areaTabPage.getItemIdOnPopUp();
    await areaTabPage.addFile();
    await areaTabPage.goToFilesTabInPopup();
    await areaTabPage.deleteFile(config.attachmentFilePhoto);
    await areaTabPage.goToActivityTabInPopup();
    const fileInActivityTab = await areaTabPage
      .deleteFileInPopUpActivityTab()
      .catch((error: Error) => error);
    expect((fileInActivityTab as Error).message).toBe(fileNotFoundMessage);
    await areaTabPage.addFile();
    await areaTabPage.deleteFileInPopUpActivityTab(config.attachmentFilePhoto);
    await areaTabPage.goToFilesTabInPopup();
    await areaTabPage
      .deleteFile(config.attachmentFilePhoto)
      .catch((error: Error) => error);
    expect((fileInActivityTab as Error).message).toBe(fileNotFoundMessage);
    await areaTabPage.closeItemPopup();
  });
});
