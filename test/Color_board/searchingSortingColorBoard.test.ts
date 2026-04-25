import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Color Board, @S38b4b39a', () => {
  test.use({ storageState: 'auth-storage/ca.json' });

  const firstBoardName = config.randomDateFunc();
  const secondBoardName = config.randomDateFunc();
  let colorBoardId: string;
  let elNumber: number;

  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await page.goto('/');
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Admin can Create a New Color Board', async ({ colorBoardPage: colorBoard }) => {
    await colorBoard.goToCreateColorBoardForm();
    await colorBoard.fillColorBoardTitle({ title: firstBoardName, notification: true });
    colorBoardId = await colorBoard.getElementText(config.locators?.colorBoardBoardId);
    await colorBoard.openCreateColorBoardPopUp();
    await colorBoard.fillColorBoardTitle({ title: secondBoardName, notification: true });
  });

  test('Admin can Search for a Color Board @Tce2f4fa2', async ({ colorBoardPage: colorBoard }) => {
    await colorBoard.goToColorBoard(config.userAdminName);
    await colorBoard.searchingColorBoardByNameOrId(secondBoardName);
    await colorBoard.searchingColorBoardByNameOrId(false, colorBoardId);
  });

  test('Admin. List of Color Boards is shown. Sorting. Infinite scroll. @T6793c1f2', async ({ colorBoardPage: colorBoard, dashboardPartPage: dashBoardPart }) => {
    await colorBoard.goToColorBoard(config.userAdminName);
    elNumber = await colorBoard.numberOfItemsInTheList(config.locators?.colorBoardBoardId);
    await dashBoardPart.goToDashboard(config.userAdminName);
    await dashBoardPart.endlessScrollDBTables(
      config.locators?.colorBoarddasBoardTable,
      elNumber,
      config.dashboardTables.colorboard
    );
    const sortByIdMax = await colorBoard.sortItems(
      true, false,
      config.locators?.colorBoardTableBoardsIdOnDashboard,
      config.locators?.colorBoardIdColumnInDashboard,
      true
    );
    expect(sortByIdMax).toBe(true);
    const sortByTitleMax = await colorBoard.sortItems(
      true, false,
      config.locators?.colorBoardTableBoardsTitleOnDashboard,
      config.locators?.colorBoardTitleColumnInDashboard,
      true
    );
    expect(sortByTitleMax).toBe(true);
    const sortByMemberMax = await colorBoard.sortItems(
      true, true,
      config.locators?.colorBoardTableBoardsMemberOnDashboard,
      config.locators?.colorBoardMemberColumnInDashboard,
      true
    );
    expect(sortByMemberMax).toBeTruthy();
  });

  test('Admin can Sort the Table @T8e17b24e', async ({ colorBoardPage: colorBoard }) => {
    await colorBoard.goToColorBoard(config.userAdminName);
    const sortByIdMax = await colorBoard.sortItems(
      true, false,
      config.locators?.colorBoardTableBoardsIdTitle,
      config.locators?.colorBoardBoardId,
      true
    );
    expect(sortByIdMax).toBe(true);
    const sortByTitle = await colorBoard.sortItems(
      true, false,
      config.locators?.colorBoardTableBoardsTitle,
      config.locators?.colorBoardBoardName
    );
    expect(sortByTitle).toBe(true);
    const sortByMember = await colorBoard.sortItems(
      true, false,
      config.locators?.colorBoardTableBoardsMember,
      config.locators?.colorBoardBoardUsersItem
    );
    expect(sortByMember).toBe(true);
  });

  test('Admin can Export the Table @T20641178', async ({ colorBoardPage: colorBoard }) => {
    await colorBoard.goToColorBoard(config.userAdminName);
    const itemIdAfterFiltering = await colorBoard.returnArrayOfItems(config.locators?.colorBoardBoardId);
    const itemIdArrayExport = await colorBoard.exportFile('boards', 'Color Boards');
    expect(JSON.stringify(itemIdAfterFiltering)).toBe(JSON.stringify(itemIdArrayExport));
  });

  test('Admin can Perform Multi-Select via "..." Menu @T40b52819', async ({ colorBoardPage: colorBoard }) => {
    await colorBoard.goToColorBoard(config.userAdminName);
    await colorBoard.waitListDate(config.locators?.colorBoardTableBoardsRow, 1);
    // Read actual names of the 2 newest boards (top of default ID-desc list)
    const boardNamesToDelete = await colorBoard.page
      .locator(`${config.locators?.colorBoardBoardName} .ellipsis-text`)
      .evaluateAll((els: Element[]) =>
        els.slice(0, 2).map(el => (el as HTMLElement).getAttribute('title') ?? (el as HTMLElement).innerText.trim())
      );
    await colorBoard.checkElFromArrayInList(
      boardNamesToDelete,
      config.locators?.colorBoardBoardName
    );
    await colorBoard.clickElement(config.locators?.baseBtnDeleteSelect);
    await colorBoard.clickElement(config.locators?.baseBtnDelete);
    await colorBoard.notificationCheck();
  });
});
