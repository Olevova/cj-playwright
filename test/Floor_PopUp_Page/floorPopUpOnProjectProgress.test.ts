import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Floor Popup/Page @S3f4cfb60', () => {
  test.use({ storageState: 'auth-storage/ca.json' });

  const taskName = config.randomDateFunc();

  let url = '';

  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Create Task from Floor Popup/Page – Verify Data, Project Name, and Task Visibility @T107e43ee @regression', async ({ elementsTabPage: areaTabPage, itemPopupPage, createTaskPage, page }) => {
    await itemPopupPage.goto('/');
    await itemPopupPage.openProject({ projectName: config.projectNameEdit });
    url = page.url();
    await itemPopupPage.openFloorPopUpInProjectProgress(config.floor1);
    await areaTabPage.getItemIdOnPopUp();
    await createTaskPage.openTaskFormInAreaPopUpOrPage(true);
    await createTaskPage.fillCreateTask({
      openform: false,
      type: false,
      name: taskName,
      description: false,
      taskDueDate: false,
      user: config.userAdminName,
    });
    await createTaskPage.notificationCheck();
    await createTaskPage.checkTaskInItemPageOrPopUp(false, taskName);
    await createTaskPage.closeItemPopup();
    await createTaskPage.goToTab(config.tasks);
    await createTaskPage.checkTaskCreation(taskName, false);
    const taskId = await createTaskPage.getTaskId(taskName);
    await createTaskPage.goToMyTasksLink();
    await createTaskPage.checkTaskFieldsByTaskId({ name: taskName, assigned: config.userAdminName }, taskId);
  });

  test('Edit Floor Task - Change Floor of the Floor Task (within the same project) @Tf93d84cc @regression', async ({ itemPopupPage, createTaskPage, page }) => {
    await page.goto(url);
    await itemPopupPage.openFloorPopUpInProjectProgress(config.floor1);
    await createTaskPage.editTask({ name: false, description: false, status: false, user: false, type: false, floor: config.floor2 }, taskName, false);
    const findTaskOnPopUp = await createTaskPage.checkTaskInItemPageOrPopUp(false, taskName).catch(() => false);
    expect(findTaskOnPopUp).toBeFalsy();
    await createTaskPage.closeItemPopup();
    await createTaskPage.goToTab(config.tasks);
    await createTaskPage.checkTaskCreation(taskName, false);
    const taskId = await createTaskPage.getTaskId(taskName);
    await createTaskPage.goToMyTasksLink();
    await createTaskPage.checkTaskFieldsByTaskId({ name: taskName, assigned: config.userAdminName }, taskId);
  });

  test('Delete Task from Floor Popup/Page – Verify Removal from Project Tasks and My Tasks @T4b243dd5 @regression', async ({ elementsTabPage: areaTabPage, itemPopupPage, createTaskPage, page }) => {
    await page.goto(url);
    await itemPopupPage.openFloorPopUpInProjectProgress(config.floor2);
    const id = await areaTabPage.getItemIdOnPopUp();
    await createTaskPage.openTaskThreeDotsMenuAndTaskPopup(taskName, false, true);
    await createTaskPage.clickElement('#btnDeleteTask');
    await createTaskPage.notificationCheck();
    const findTaskOnPopUp = await createTaskPage.checkTaskInItemPageOrPopUp(false, taskName).catch(() => false);
    expect(findTaskOnPopUp).toBeFalsy();
    await createTaskPage.closeItemPopup();
    await createTaskPage.goToTab(config.tasks);
    const findTaskInTaskTab = await createTaskPage.checkTaskCreation(taskName, false).catch(() => false);
    expect(findTaskInTaskTab).toBeFalsy();
    await createTaskPage.goToMyTasksLink();
    const findTaskInMyTask = await createTaskPage.checkTaskFieldsByTaskId({ name: taskName, assigned: config.userAdminName }, id).catch(() => false);
    expect(findTaskInMyTask).toBeFalsy();
  });
});
