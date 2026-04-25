import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Dashboard tests @Sbfdc74b0', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  let taskIdOwn: string;
  const newOwnTaskName = config.randomDateFunc();
  const editTaskName = config.randomDateFunc();

  test('Change Assignee member for General Task @Tb590c2a5 @regression', async ({ loginPage, createTaskPage, dashboardPartPage, page }) => {
    await lambdaSetName(page, 'Change Assignee member for General Task @Tb590c2a5');

    await loginPage.userLogIn(config.emailViewer, config.passwordViewer, { urlForCheck: config.mainCompanyPage });

    try {
      await (createTaskPage as any).goToMyTasksLink();
      await (createTaskPage as any).fillCreateTask({
        name: newOwnTaskName,
        description: config.taskDescription,
        taskDueDate: config.taskDate,
        project: config.NonProject,
        user: config.userUserViewerName,
      });
      await (createTaskPage as any).checkTaskCreation(newOwnTaskName);
      taskIdOwn = await (createTaskPage as any).getTaskId(newOwnTaskName);
      await (dashboardPartPage as any).goToDashboard(config.userUserViewerName);
      await (dashboardPartPage as any).openFirstTaskById();
      await (createTaskPage as any).checkTaskIdorTaskNameonTaskPage(taskIdOwn, newOwnTaskName);
      await (createTaskPage as any).goToMyTasksLink();
      await (createTaskPage as any).editTask({ user: config.taskTestUser, name: newOwnTaskName }, newOwnTaskName);
      await (createTaskPage as any).checkTaskFieldsByTaskId({ assigned: config.taskTestUser }, taskIdOwn);
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Admin can edit any General Task. (Not Assigned, Not Creator) @Ta7967447 @regression', async ({ loginPage, createTaskPage, page }) => {
    await lambdaSetName(page, 'Admin can edit any General Task. (Not Assigned, Not Creator) @Ta7967447');

    await loginPage.userLogIn(config.emailCA, config.passwordCA, { urlForCheck: config.mainCompanyPage });

    try {
      await (createTaskPage as any).goToMyTasksLink();
      await (createTaskPage as any).editTask(
        { user: config.userAdminName, name: editTaskName, description: 'Admin', status: config.inProgress },
        newOwnTaskName
      );
      await (createTaskPage as any).checkTaskFieldsByTaskId(
        { assigned: config.userAdminName, status: config.inProgress },
        taskIdOwn
      );
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Access Deleted General Task via Notification.404 @T7a25615a @regression', async ({ loginPage, createTaskPage, notificationsPage, page }) => {
    await lambdaSetName(page, 'Access Deleted General Task via Notification.404 @T7a25615a');

    await loginPage.userLogIn(config.emailViewer, config.passwordViewer, { urlForCheck: config.mainCompanyPage });

    try {
      await (createTaskPage as any).goToMyTasksLink();
      await (createTaskPage as any).taskRemove(editTaskName);
      await (notificationsPage as any).goToNotificationList();
      await (notificationsPage as any).findNotificationInBellMenuAndClick(taskIdOwn);
      await (notificationsPage as any).checkNotFoundPage();
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Viewer. My Tasks Filters Before Joining a Project/Board with other System role @Tb9960c78 @regression', async ({ loginPage, createTaskPage, page }) => {
    await lambdaSetName(page, 'Viewer. My Tasks Filters Before Joining a Project/Board with other System role @Tb9960c78');

    await loginPage.userLogIn(config.emailViewer2, config.passwordViewer, { urlForCheck: config.mainCompanyPage });

    try {
      await (createTaskPage as any).goToMyTasksLink();
      await (createTaskPage as any).filterTasks({ status: config.done, period: config.pastDue, member: config.userUserViewerName2 });
      await (createTaskPage as any).clearFilterForm('.item-info-list', 1);
      const res = await (createTaskPage as any).filterTasks({ status: config.done, period: config.pastDue, member: config.userUserViewerName2, floor: config.floor1 }).catch(() => null);
      if (res !== null) throw new Error('Task filter for Viewer work incorrect');
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Viewer. My Tasks Filters After Joining a Project/Board with other System Role @T5be85401 @regression', async ({ loginPage, createTaskPage, page }) => {
    await lambdaSetName(page, 'Viewer. My Tasks Filters After Joining a Project/Board with other System Role @T5be85401');

    await loginPage.userLogIn(config.emailViewer, config.passwordViewer, { urlForCheck: config.mainCompanyPage });

    try {
      await (createTaskPage as any).goToMyTasksLink();
      await (createTaskPage as any).filterTasks({ status: config.done, period: config.pastDue, project: config.projectNameForUserMember });
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });
});
