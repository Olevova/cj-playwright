import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';
import { LoginPage } from '../../pages/auth/login.page';
import { DashBoardPartPage } from '../../pages/dashboard/dashboard-part.page';

test.describe('General task @S59dce599', () => {
  test.use({ storageState: 'auth-storage/viewer.json' });

  let url = '';
  let taskIdOwn: string;
  let taskIdOtherUser: string;
  const newOwnTaskName = config.randomDateFunc();
  const editOwnTaskName = config.randomDateFunc();
  const newOtherUserTaskName = config.randomDateFunc();
  const editOtherUserTaskName = config.randomDateFunc();
  const newComment = config.randomDateFunc();

  test('Create own General Task @Tac6c8c92', async ({ createTaskPage, dashboardPartPage, page }) => {
    await lambdaSetName(page, 'Create own General Task @Tac6c8c92');

    try {
      await createTaskPage.goto('/');
      await (createTaskPage as any).goToMyTasksLink();
      await (createTaskPage as any).fillCreateTask({
        name: newOwnTaskName,
        project: config.NonProject,
        description: config.taskDescription,
        taskDueDate: config.taskDate,
        user: config.userUserViewerName2,
      });
      await (createTaskPage as any).checkTaskCreation(newOwnTaskName);
      url = page.url();
      taskIdOwn = await (createTaskPage as any).getTaskId(newOwnTaskName);
      await (dashboardPartPage as any).goToDashboard(config.userUserViewerName);
      await (dashboardPartPage as any).openFirstTaskById();
      await (createTaskPage as any).checkTaskIdorTaskNameonTaskPage(taskIdOwn, newOwnTaskName);
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Edit Own General Task @T2204d59f', async ({ createTaskPage, dashboardPartPage, page }) => {
    await lambdaSetName(page, 'Edit Own General Task @T2204d59f');

    try {
      await page.goto(url);
      await (createTaskPage as any).editTask(
        { name: editOwnTaskName, user: false, status: config.inProgress, describe: 'false' },
        newOwnTaskName
      );
      await (createTaskPage as any).checkTaskFieldsByTaskId(
        { name: editOwnTaskName, status: config.inProgress },
        taskIdOwn
      );
      await (dashboardPartPage as any).goToDashboard(config.userUserViewerName);
      await (dashboardPartPage as any).openFirstTaskById();
      await (createTaskPage as any).checkTaskIdorTaskNameonTaskPage(taskIdOwn, editOwnTaskName);
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Add/Delete Comment and Attachment in General Task@T86c46dca', async ({ createTaskPage, createAreaPage, page }) => {
    await lambdaSetName(page, 'Add/Delete Comment and Attachment in General Task@T86c46dca');

    try {
      await page.goto(url);
      await (createTaskPage as any).addAttachment(editOwnTaskName);
      await (createTaskPage as any).openTaskPopUp(editOwnTaskName);
      const commentAdd = await (createTaskPage as any).enterAndSaveComment(newComment);
      if (!commentAdd) throw new Error('Comment was not added');
      await (createTaskPage as any).deleteCommentFromPopUp(newComment);
      await (createTaskPage as any).checkAttachment(editOwnTaskName, config.attachmentFilePhoto, false);
      let fileArray = await (createTaskPage as any).returnArrayOfItems('.file-item');
      if (!fileArray.includes(config.attachmentFilePhoto)) {
        throw new Error(`Array not containe file: ${config.attachmentFilePhoto}`);
      }
      await (createTaskPage as any).deleteFileFromTask(config.attachmentFilePhoto);
      await lambdaSetStatus(page, 'passed');
      fileArray = await (createTaskPage as any).returnArrayOfItems('.file-item');
      if (fileArray.includes(config.attachmentFilePhoto) || fileArray.length > 0) {
        throw new Error(`Array containe file: ${config.attachmentFilePhoto}`);
      }
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Delete Own General Task @Tc6c7e327', async ({ createTaskPage, dashboardPartPage, page }) => {
    await lambdaSetName(page, 'Delete Own General Task @Tc6c7e327');

    try {
      await page.goto(url);
      await (createTaskPage as any).taskRemove(editOwnTaskName);
      await (dashboardPartPage as any).goToDashboard(config.userUserViewerName2);
      await (dashboardPartPage as any).chekTextActivityTable(
        1,
        taskIdOwn,
        `${config.userUserViewerName2} deleted the task ${editOwnTaskName}`
      );
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Create a General Task for other user @Taa96b2f3', async ({ createTaskPage, page }) => {
    await lambdaSetName(page, 'Create a General Task for other user @Taa96b2f3');

    try {
      await page.goto(url);
      await (createTaskPage as any).fillCreateTask({
        name: newOtherUserTaskName,
        project: config.NonProject,
        description: config.taskDescription,
        taskDueDate: config.taskDate,
        user: config.userAdminName,
      });
      await (createTaskPage as any).checkTaskCreation(newOtherUserTaskName);
      taskIdOtherUser = await (createTaskPage as any).getTaskId(newOtherUserTaskName);

      // Open a new page in a fresh context to verify task is visible to CA
      const newPage = await page.context().newPage();
      const caLoginPage = new LoginPage(newPage);
      const caDashboardPartPage = new DashBoardPartPage(newPage);
      await (caLoginPage as any).userLogIn(config.emailCA, config.passwordCA, { urlForCheck: config.mainCompanyPage });
      await (caDashboardPartPage as any).openFirstTaskById();
      await (createTaskPage as any).checkTaskIdorTaskNameonTaskPage.call(
        { page: newPage },
        taskIdOtherUser,
        newOtherUserTaskName
      );
      await newPage.close();
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Edit a General Task assigned for you @Tb3bff52d', async ({ createTaskPage, dashboardPartPage, page }) => {
    await lambdaSetName(page, 'Edit a General Task assigned for you @Tb3bff52d');

    try {
      await page.goto(url);
      await (createTaskPage as any).editTask(
        {
          name: editOtherUserTaskName,
          user: false,
          status: config.inProgress,
          taskDueDate: config.eneDate,
          priorety: 'Low',
        },
        newOtherUserTaskName
      );
      await (createTaskPage as any).checkTaskFieldsByTaskId(
        {
          name: editOtherUserTaskName,
          status: config.inProgress,
          date: config.eneDate,
          priorety: 'Low',
        },
        taskIdOtherUser
      );
      await (dashboardPartPage as any).goToDashboard(config.userUserViewerName);
      await (dashboardPartPage as any).openFirstTaskById();
      await (createTaskPage as any).checkTaskIdorTaskNameonTaskPage(taskIdOtherUser, editOtherUserTaskName);
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Delete a General Task assigned for you @Td7fadd3f', async ({ createTaskPage, dashboardPartPage, page }) => {
    await lambdaSetName(page, 'General task @S59dce599:(@Tac6c8c92,@T2204d59f,@T86c46dca,@Tc6c7e327,@Taa96b2f3,@Tb3bff52d,@Td7fadd3f)');

    try {
      await page.goto(url);
      await (createTaskPage as any).taskRemove(editOtherUserTaskName);
      await (dashboardPartPage as any).goToDashboard(config.userAdminName);
      await (dashboardPartPage as any).chekTextActivityTable(
        1,
        taskIdOtherUser,
        `${config.userAdminName} deleted the task ${editOtherUserTaskName}`
      );
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });
});
