import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe.serial('Drawings Tab @Secb579b5', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  let fileId: string;

  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Verify Filters, Search, Sort, "Add Drawings" button, and "…" menu in Drawings tab @Tdc3fb9b3 @regression', async ({ loginPage, drawingsPage, page }) => {
    await loginPage.userLogIn(config.emailCA, config.passwordCA, { urlForCheck: config.mainCompanyPage });
    await drawingsPage.openProject({ projectName: config.projectNameForUserMember });
    await drawingsPage.goToDrawingsTab();
    await expect(page.locator('.empty-list-text')).toHaveText(config.drawingEmtyPageText);

    expect(await drawingsPage.isElementDisabled('.filters-btn')).toBe(true);
    expect(await drawingsPage.isElementDisabled('.search-input')).toBe(true);
    expect(await drawingsPage.isElementDisabled('#btnCreate')).toBe(false);

    await drawingsPage.addDrawing({ link: config.linkForDrawingAdd, linkname: config.drawingName, save: true });
    await drawingsPage.notificationCheck();
    await drawingsPage.checkAddFileOrLink(config.drawingName);
    await drawingsPage.addDrawing({ file: config.attachmentFilePhoto, save: true });
    await drawingsPage.notificationCheck();

    expect(await drawingsPage.isElementDisabled('.filters-btn')).toBe(false);
    expect(await drawingsPage.isElementDisabled('.search-input')).toBe(false);
    expect(await drawingsPage.isElementDisabled('#btnCreate')).toBe(false);
    expect(await drawingsPage.isElementDisabled('.table-document__id-title .table-sort-icon-btn')).toBe(false);
    expect(await drawingsPage.isElementDisabled('.table-document__due-date-title .table-sort-icon-btn')).toBe(false);

    await drawingsPage.checkElFromArrayInList(
      [config.attachmentFilePhoto, config.drawingEditName],
      '.document-name'
    );
  });

  test('Verify Edit Link and Add Drawings Forms @T65ce3246 @regression', async ({ loginPage, drawingsPage }) => {
    await loginPage.userLogIn(config.emailUserManagerSecond, config.passwordManager, { urlForCheck: config.mainCompanyPage });
    await drawingsPage.openProject({ projectName: config.projectNameForUserMember });
    await drawingsPage.goToDrawingsTab();
    await drawingsPage.openLinkEditForm(config.drawingName);
    await drawingsPage.checkLinkNameInLinkBreadcrumbs(config.drawingName);

    expect(await drawingsPage.isElementDisabled('#documentName')).toBe(false);
    expect(await drawingsPage.isElementDisabled('#documentLink')).toBe(true);
    expect(await drawingsPage.isElementDisabled('#btnClose')).toBe(false);
    expect(await drawingsPage.isElementDisabled('#btnCancel')).toBe(false);
    expect(await drawingsPage.isElementDisabled('#btnSubmit')).toBe(false);

    await drawingsPage.clickElement('#btnClose');

    // Open add form (link type, no content) — save btn should be disabled
    await drawingsPage.addDrawing({ openForm: true, selectType: 'link' });
    expect(await drawingsPage.isElementDisabled('#btnClose')).toBe(false);
    expect(await drawingsPage.isElementDisabled('#btnCancel')).toBe(false);
    expect(await drawingsPage.isElementDisabled('#btnSubmit')).toBe(true);

    await drawingsPage.clickElement('#btnClose');

    // Open add form with link '/' — app allows submit (server-side validation)
    await drawingsPage.addDrawing({ link: '/', openForm: true });
    expect(await drawingsPage.isElementDisabled('#btnClose')).toBe(false);
    expect(await drawingsPage.isElementDisabled('#btnCancel')).toBe(false);
    expect(await drawingsPage.isElementDisabled('#btnSubmit')).toBe(false);

    await drawingsPage.clickElement('#btnClose');
  });

  test('Verify Drawings Tab Functionality - Columns, Sorting, and Deletion @T24f68bb1 @regression', async ({ loginPage, drawingsPage }) => {
    await loginPage.userLogIn(config.emailUserManagerSecond, config.passwordManager, { urlForCheck: config.mainCompanyPage });
    await drawingsPage.openProject({ projectName: config.projectNameForUserMember });
    await drawingsPage.goToDrawingsTab();
    await drawingsPage.addDrawing({ file: config.attachmentFileZip, save: true });
    await drawingsPage.notificationCheck();
    fileId = await drawingsPage.getElementText('.table-document__row .document-id');

    const sortByIdMax = await drawingsPage.sortItems(
      true, false,
      '.table-document__id-title .table-sort-icon-btn',
      '.table-document__row .document-id'
    );
    expect(sortByIdMax).toBe(true);

    const sortByIdMin = await drawingsPage.sortItems(
      false, false,
      '.table-document__id-title .table-sort-icon-btn',
      '.table-document__row .document-id'
    );
    expect(sortByIdMin).toBe(true);

    const sortByDate = await drawingsPage.checkDrawingDateSort();
    expect(sortByDate).toBe(true);
  });

  test('Verify file upload behavior (multiple files per request) @T8e0359df @regression', async ({ loginPage, drawingsPage }) => {
    await loginPage.userLogIn(config.emailUserManagerSecond, config.passwordManager, { urlForCheck: config.mainCompanyPage });
    await drawingsPage.openProject({ projectName: config.projectNameForUserMember });
    await drawingsPage.goToDrawingsTab();
    await drawingsPage.openCreateForm();
    await drawingsPage.addMultipleFilesAtOnce(6);
    const e = await drawingsPage.getUploadErrors();
    expect(e).toBe('["Error: Unable to upload. The number of files must not exceed 4."]');
  });

  test('Member cannot Add, Edit, Delete, and Select files/links in Drawings tab @T0d99ce76 @regression', async ({ loginPage, drawingsPage, page }) => {
    await loginPage.userLogIn(config.emailMember, config.passwordMember, { urlForCheck: config.mainCompanyPage });
    await drawingsPage.openProject({ projectName: config.projectNameForUserMember });
    await drawingsPage.goToDrawingsTab();
    expect(await drawingsPage.checkMissingElement('#btnCreate')).toBe(true);
    await drawingsPage.findItemAndOpenThreeDotsMenu(
      config.attachmentFileZip,
      '.table-document__row .document-name .document-name__wrapper'
    );
    expect(await drawingsPage.checkMissingElement('#editItem')).toBe(true);
    expect(await drawingsPage.checkMissingElement('#selectItem')).toBe(true);
    expect(await drawingsPage.checkMissingElement('#deleteItem')).toBe(true);
    expect(await drawingsPage.checkMissingElement('#downloadItem')).toBe(false);
    await drawingsPage.exportDrawingsViaDownloadLink(config.attachmentFileZip);
    await drawingsPage.checkOpenNeWindowViaLinkClick(config.drawingName);
    const handles = page.context().pages();
    await handles[0].bringToFront();
  });

  test('Verify Filtering and Search in Drawings tab @Ta5bed151 @regression', async ({ loginPage, drawingsPage }) => {
    await loginPage.userLogIn(config.emailCA, config.passwordCA, { urlForCheck: config.mainCompanyPage });
    await drawingsPage.openProject({ projectName: config.projectNameForUserMember });
    await drawingsPage.goToDrawingsTab();
    const startArray = await drawingsPage.checkNumbersOfDrawingsTypeFileInList();
    await drawingsPage.filtersDrawingsByLinkeOrFiles('Link');
    const arrayAfterLinkFilter = await drawingsPage.checkNumbersOfDrawingsTypeFileInList();
    expect(JSON.stringify(startArray)).toBe(JSON.stringify(arrayAfterLinkFilter));
    await drawingsPage.filtersDrawingsByLinkeOrFiles(false);
    const arrayAfterFileFilter = await drawingsPage.checkNumbersOfDrawingsTypeFileInList();
    expect(JSON.stringify(startArray)).toBe(JSON.stringify(arrayAfterFileFilter));
    await drawingsPage.searchingDrawingByNameOrId(false, fileId);
    await drawingsPage.searchingDrawingByNameOrId(config.attachmentFileZip);
  });

  test('Delete Drawings @T1de3324c @regression', async ({ loginPage, drawingsPage, page }) => {
    await loginPage.userLogIn(config.emailCA, config.passwordCA, { urlForCheck: config.mainCompanyPage });
    await drawingsPage.openProject({ projectName: config.projectNameForUserMember });
    await drawingsPage.goToDrawingsTab();
    await drawingsPage.waitListDate('.document-name', 1);
    const allDrawingNames = (await page.locator('.document-name').allInnerTexts())
      .map(n => n.trim()).filter(Boolean);
    await drawingsPage.checkElFromArrayInList(allDrawingNames, '.document-name');
    await drawingsPage.clickElement('#btnDeleteSelect');
    await drawingsPage.clickElement('#btnDeleteTask');
    await drawingsPage.waitForSuccess();
  });
});
