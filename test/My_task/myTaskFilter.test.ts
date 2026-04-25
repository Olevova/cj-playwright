import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';
import { getTasksData, dueDatesElements, types, filters } from '../../utils/taskHelper';

const tasksData = getTasksData();

test.describe('My Tasks filters @Secbc2483', () => {
  test.use({ storageState: 'auth-storage/ca.json' });

  test('Filter.Disabled Filters Before Project Selection in My Tasks @Td9cec4ac', async ({ createTaskPage, createProjectPage, page }) => {
    await lambdaSetName(page, 'Filter.Disabled Filters Before Project Selection in My Tasks');
    try {
      await createTaskPage.goToCreateTasksForm(config.projectNameMain, config.companyUser);
      for (const task of tasksData) {
        await createTaskPage.fillCreateTask(task);
      }
      await createTaskPage.notificationCheck();
      await createTaskPage.goToMyTasksLink();
      await createTaskPage.filter.openFilterPanel();

      for (const filterParams of filters) {
        const isDisabled = await createTaskPage.checkSelectorIsDisabled(filterParams.selector);
        expect(
          isDisabled,
          `${filterParams.name} filter should ${filterParams.shouldBeDisabled ? '' : 'not '}be disabled before project selection`
        ).toBe(filterParams.shouldBeDisabled);
      }
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Filter. Status Filter in My Tasks @Ta077e18a', async ({ createTaskPage, page }) => {
    await lambdaSetName(page, 'Filter. Status Filter in My Tasks');
    try {
      await createTaskPage.goToMyTasksLink();
      for (const { status } of tasksData) {
        await createTaskPage.filterTasks({ status });
        await createTaskPage.chekTaskFilter({ status });
        await createTaskPage.filter.clearFilterForm('tr.data-table__row', 1);
      }
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Filters. Type Filter in My Tasks @T99816218', async ({ createTaskPage, page }) => {
    await lambdaSetName(page, 'Filters. Type Filter in My Tasks');
    try {
      await createTaskPage.goToMyTasksLink();
      for (const { project, type, selector } of types) {
        await createTaskPage.filterTasks({ project, type: selector });
        await createTaskPage.chekTaskFilter({ project, type });
        await createTaskPage.filter.clearFilterForm('.item-info-list', 1);
      }
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Filters. Due Date Filter in My Tasks @T871c5b54', async ({ createTaskPage, page }) => {
    await lambdaSetName(page, 'Filters. Due Date Filter in My Tasks');
    try {
      await createTaskPage.goToMyTasksLink();
      for (const el of dueDatesElements) {
        await createTaskPage.filterTasks({ period: el });
        await createTaskPage.chekTaskFilter({ dueDate: el });
        await createTaskPage.filter.clearFilterForm('.item-info-list', 1);
      }
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Filters. Assigned Member Selection Resets "Assigned to Me" and Applies Project-Specific Filtering @T1a34ba34', async ({ createTaskPage, page }) => {
    await lambdaSetName(page, 'Filters. Assigned Member Selection Resets "Assigned to Me" and Applies Project-Specific Filtering');
    try {
      await createTaskPage.goToMyTasksLink();
      await createTaskPage.myTasksfilter({ assignedToMe: true });
      await createTaskPage.chekTaskFilter({ member: config.userAdminName });
      await createTaskPage.filterTasks({ project: config.projectNameMain, type: config.projectTask });
      await createTaskPage.chekTaskFilter({
        project: config.projectNameMain,
        type: config.iconsTaskType.project,
        member: config.userAdminName,
      });
      await createTaskPage.filterTasks({ member: config.taskTestUser });
      await createTaskPage.chekTaskFilter({
        project: config.projectNameMain,
        type: config.iconsTaskType.project,
        member: config.taskTestUser,
      });
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Filters. Type + Status Filter in My Tasks @Td22aee94', async ({ createTaskPage, page }) => {
    await lambdaSetName(page, 'Filters. Type + Status Filter in My Tasks');
    try {
      await createTaskPage.goToMyTasksLink();
      await createTaskPage.filterTasks({ project: config.projectNameMain, type: config.projectTask, status: config.toDo });
      await createTaskPage.chekTaskFilter({ project: config.projectNameMain, type: config.iconsTaskType.project, status: config.toDo });
      await createTaskPage.filter.clearFilterForm('.item-info-list', 1);
      await createTaskPage.filterTasks({ project: config.projectNameMain, type: config.unitTask, status: config.inProgress });
      await createTaskPage.chekTaskFilter({ project: config.projectNameMain, type: config.iconsTaskType.unit, status: config.inProgress });
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Filters. Created by Me + Due Date Filter in My Tasks @Tbe0867d9', async ({ createTaskPage, page }) => {
    await lambdaSetName(page, 'Filters. Created by Me + Due Date Filter in My Tasks');
    try {
      await createTaskPage.goToMyTasksLink();
      await createTaskPage.myTasksfilter({ assignedToMe: true });
      await createTaskPage.filterTasks({ period: config.dueThisMonth });
      await createTaskPage.chekTaskFilter({ dueDate: config.dueThisMonth, member: config.userAdminName });
      await createTaskPage.filter.clearFilterForm('.item-info-list', 1);
      await createTaskPage.myTasksfilter({ createdByMe: true });
      await createTaskPage.filterTasks({ period: config.pastDue });
      await createTaskPage.chekTaskFilter({ dueDate: config.pastDue, creator: config.userAdminName });
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Delete mulitiple tasks from task list @T6d68521f', async ({ createTaskPage, page }) => {
    await lambdaSetName(page, 'Delete mulitiple tasks from task list');
    try {
      await createTaskPage.goToMyTasksLink();
      const tasksArray = tasksData.map(task => task.name);
      await createTaskPage.findAllTasksInProject();
      await createTaskPage.waitListDate('td[data-testid="data-name"] .task-name', 4);
      await createTaskPage.checkTasksInList(tasksArray);
      await createTaskPage.removeCheckingTasks();
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });
});
