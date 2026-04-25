import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';
import { BasePage } from '../base.page';
import { TableComponent } from '../components/table.component';
import { FilterComponent } from '../components/filter.component';

export class CreateTaskPage extends BasePage {
  readonly table: TableComponent;
  readonly filter: FilterComponent;

  private readonly taskTabBtn: Locator;
  private readonly myTasksLink: Locator;
  private readonly createTaskBtn: Locator;
  private readonly createLinkedTaskBtn: Locator;
  private readonly taskNameInput: Locator;
  private readonly taskDescInput: Locator;
  private readonly taskStartDateInput: Locator;
  private readonly taskEndDateInput: Locator;
  private readonly taskSubmitBtn: Locator;
  private readonly taskNameCells: Locator;
  private readonly taskIdCells: Locator;
  private readonly taskTableRows: Locator;
  private readonly taskStatusCells: Locator;
  private readonly taskAssigneeDropdown: Locator;
  private readonly taskTypeIcons: Locator;
  private readonly applyBtn: Locator;
  private readonly itemStatusWrapper: Locator;
  private readonly parentPeriodEl: Locator;
  private readonly allTasksDropdown: Locator;
  private readonly taskDueDate: Locator;

  private startEntiteNumber = 0;

  constructor(page: Page) {
    super(page);
    this.table                = new TableComponent(page);
    this.filter               = new FilterComponent(page);
    this.taskTabBtn           = page.locator('[data-testid="task-tab"], #taskTab, a[href*="/tasks"]').first();
    this.myTasksLink          = page.locator('[data-testid="my-tasks-link"], a[href*="/my-tasks"]').first();
    this.createTaskBtn        = page.getByRole('button', { name: /create task/i }).or(page.locator('#btnInvite, [data-testid="create-task-btn"], .btn-create')).first();
    this.createLinkedTaskBtn  = page.locator('[data-testid="create-linked-task-btn"], .create-linked-task-btn').first();
    this.taskNameInput        = page.locator('#task-name, input[placeholder="Task Name"]').first();
    this.taskDescInput        = page.locator('textarea#description, textarea[placeholder="Description"], textarea.form-input-modal').first();
    this.taskStartDateInput   = page.locator('#task-due-date, input[placeholder="MM.DD.YY"]').first();
    this.taskEndDateInput     = page.locator('[data-testid="task-end-date"], [name="endDate"]').first(); // Not present in form, keep as fallback
    this.taskSubmitBtn        = page.locator('#btnInvite, button[type="submit"], .btn-invite').first();
    this.taskNameCells        = page.locator('td[data-testid="data-name"]');
    this.taskIdCells          = page.locator('td[data-testid="data-publicId"]');
    this.taskTableRows        = page.locator('tr.data-table__row');
    this.taskStatusCells      = page.locator('td[data-testid="data-status"]');
    this.taskAssigneeDropdown = page.locator('app-custom-select p[data-placeholder="Select Member"], [data-placeholder="Select Member"]').first();
    this.taskTypeIcons        = page.locator('.task-type-icon, [data-testid="task-type-icon"]');
    this.applyBtn             = page.locator('[data-testid="apply-btn"], .btn-apply').first();
    this.itemStatusWrapper    = page.locator('.item-popup__status-wrapper, [data-testid="item-status-wrapper"]');
    this.parentPeriodEl       = page.locator('.parent-period-text, [data-testid="parent-period-text"]');
    this.allTasksDropdown     = page.locator('app-custom-select p[data-placeholder="All Tasks"]').first();
    this.taskDueDate          = page.locator('#task-due-date');
    // Dropdowns for Status, Type, Priority, Floor, Unit, Room, Area
    // this.statusDropdown       = page.locator('app-custom-select p[data-placeholder="Status"], [data-placeholder="Status"]').first();
    // this.typeDropdown         = page.locator('app-custom-select p[data-placeholder="Select Type"], [data-placeholder="Select Type"]').first();
    // this.priorityDropdown     = page.locator('app-custom-select p[data-placeholder="Priority"], [data-placeholder="Priority"]').first();
    // this.floorDropdown        = page.locator('app-custom-select p[data-placeholder="Select Floor"], [data-placeholder="Select Floor"]').first();
    // this.unitDropdown         = page.locator('app-custom-select p[data-placeholder="Select Unit"], [data-placeholder="Select Unit"]').first();
    // this.roomDropdown         = page.locator('app-custom-select p[data-placeholder="Select Room"], [data-placeholder="Select Room"]').first();
    // this.areaDropdown         = page.locator('app-custom-select p[data-placeholder="Select Area"], [data-placeholder="Select Area"]').first();
  }

  /** Navigates to the Tasks tab. */
  async openTaskForm(): Promise<void> {
    await this.taskTabBtn.click();
    await expect(this.createTaskBtn).toBeVisible();
  }

  /** Checks that the task edit/detail page is open. */
  async isEditPageOpen(): Promise<void> {
    await this.page.waitForURL(/\/tasks\//, { timeout: 10000 });
  }

  /**
   * Navigates to the project's task list and opens the task creation form.
   * Selenium compat — wraps openProject + openTaskForm.
   */
  async goToCreateTasksForm(projectName: string, _user?: string, company?: string): Promise<void> {
    await this.openProject({ projectName, company });
    await this.openTaskForm();
  }

  /** Navigates to My Tasks page. */
  async goToMyTasksLink(): Promise<void> {
    await this.myTasksLink.click();
    await expect(this.createTaskBtn).toBeVisible();
  }

  /** Opens the task creation popup by clicking the Create Task button. */
  async openCreateTaskPopup(): Promise<void> {
    await this.createTaskBtn.click();
    await expect(this.modal).toBeVisible();
  }

  /** Opens the linked task form inside an area popup or page. */
  async openTaskFormInAreaPopUpOrPage(popup = true): Promise<void> {
    if (popup) {
      await expect(this.modal).toBeVisible();
    }
    await this.createLinkedTaskBtn.click();
  }

  /**
   * Returns the task ID for a given task name.
   */
  async getTaskId(taskName: string): Promise<string | undefined> {
    await expect(this.taskTableRows.first()).toBeVisible();
    const rows = await this.taskTableRows.all();
    for (const row of rows) {
      const title = (await row.locator('td[data-testid="data-name"]').innerText()).trim();
      if (title === taskName) {
        return (await row.locator('td[data-testid="data-publicId"] .task-id').innerText()).trim();
      }
    }
    return undefined;
  }

  /**
   * Checks that all task-type icon hrefs contain the expected fragment.
   */
  async checkTaskTypeIconTitle(locatorSelector: string, expectedValue: string): Promise<void> {
    const elements = await this.page.locator(locatorSelector).all();
    for (const el of elements) {
      const href = await el.getAttribute('href');
      if (!href) throw new Error('Element missing href attribute');
      const fragment = href.includes('#') ? href.split('#')[1] : null;
      if (fragment !== expectedValue) {
        throw new Error(`Href fragment mismatch: expected "${expectedValue}", got "${fragment}"`);
      }
    }
  }

  /**
   * Fills the task creation form.
   */

  /** Submits the task form. */
  async submitTaskForm(): Promise<void> {
    await this.taskSubmitBtn.click();
  }

  /** Creates a task. */
  async createTask(obj: Parameters<CreateTaskPage['fillCreateTask']>[0] = {}, notification = true): Promise<void> {
    await this.fillCreateTask({ ...obj, submit: true });
    if (notification) await this.waitForSuccess();
  }

  /** Verifies a task appears in the list. */
  async checkTaskCreated(taskName: string): Promise<void> {
    await this.checkItemCreated(this.taskNameCells, taskName);
  }

  /** Verifies a task was deleted. */
  async checkTaskDeleted(taskName: string): Promise<void> {
    await this.checkItemDeleted(this.taskNameCells, taskName);
  }

  /**
   * Changes dates on the item popup and optionally applies/saves.
   */
  async changeDataOnItemPopUp(options: {
    startDate?: string;
    endDate?: string;
    apply?: boolean;
    save?: boolean;
    cancel?: boolean;
    notification?: boolean;
    child?: boolean;
  } = {}): Promise<void> {
    const { startDate, endDate, apply = true, save = true, cancel = false, notification = false, child = false } = options;

    const startDateInput = this.taskStartDateInput;
    const endDateInput   = this.taskEndDateInput;

    if (startDate) { await this.clearInputAndWait(startDateInput); await startDateInput.fill(startDate); }
    if (endDate)   { await this.clearInputAndWait(endDateInput);   await endDateInput.fill(endDate); }

    if (apply) {
      await this.applyBtn.click();
      if (child) {
        if (save)   { await this.saveBtn.click(); }
        if (cancel) { await this.cancelBtn.click(); }
      }
      if (notification) await this.waitForSuccess();
    }
  }

  /**
   * Checks and returns the status of the item on the open popup.
   */
  async checkItemStatusOnOpenPopUp(): Promise<{ statusText: string; status: string | null } | false> {
    try {
      await this.itemStatusWrapper.waitFor({ state: 'visible', timeout: 5000 });
      const statusText = await this.itemStatusWrapper.innerText();
      const statusEl   = this.itemStatusWrapper.locator('[status]');
      const status     = await statusEl.getAttribute('status');
      return { statusText, status };
    } catch {
      return false;
    }
  }

  /**
   * Returns the parent period text from the item popup.
   */
  async getParentPeriod(): Promise<string | false> {
    try {
      await this.parentPeriodEl.waitFor({ state: 'visible', timeout: 2000 });
      return this.parentPeriodEl.innerText();
    } catch {
      return false;
    }
  }

  /**
   * Filters tasks by due date scenario.
   */
  async fillCreateTask(obj: {
    openform?: boolean;
    name?: string;
    description?: string;
    user?: string | null;
    assignee?: string;
    status?: string;
    type?: string | false;
    priority?: string;
    floor?: string | null;
    unit?: string | null;
    room?: string | null;
    area?: string | null;
    taskDueDate?: string;
    endDate?: string;
    trade?: string;
    submit?: boolean;
  } = {}): Promise<void> {
    const { openform = true, name, description, user, assignee, status, type, priority, floor, unit, room, area, taskDueDate, endDate, trade, submit = true } = obj;
    if (openform) await this.createTaskBtn.click();
    await expect(this.modal).toBeVisible();
    if (name) await this.taskNameInput.fill(name);
    if (status) await this.selectFromDropdown('Status', status);
    if (type) await this.selectFromDropdown('Select Type', type as string);
    if (floor) await this.selectFromDropdown('Select Floor', floor);
    if (unit) await this.selectFromDropdown('Select Unit', unit);
    if (room) await this.selectFromDropdown('Select Room', room);
    if (area) await this.selectFromDropdown('Select Area', area);
    if (user !== undefined && user !== null) await this.selectFromDropdown('Select Member', user);
    if (assignee) await this.selectFromDropdown('Select Member', assignee);
    if (description) await this.taskDescInput.fill(description);
    if (priority) await this.selectFromDropdown('Priority', priority);
    if (taskDueDate) { await this.clearInputAndWait(this.taskDueDate); await this.taskDueDate.fill(taskDueDate); }
    if (endDate) { await this.clearInputAndWait(this.taskDueDate); await this.taskDueDate.fill(endDate); }
    if (trade) { await this.selectFromDropdown('Assign Trade', trade); }
    if (submit) await this.taskSubmitBtn.click();
  }

  async checkTaskCreation(taskName: string, notification = true): Promise<void> {
    if (notification) await this.waitForSuccess();
    await this.checkTaskCreated(taskName);
  }

  async checkLinkedTypePathContainText(id: string | undefined, text: string): Promise<void> {
    if (!id) return;
    await expect(this.taskTableRows.first()).toBeVisible();
    const rows = await this.taskTableRows.all();
    for (const row of rows) {
      const rowId = (await row.locator('td[data-testid="data-publicId"] .task-id').innerText()).trim();
      if (rowId === id) {
        await expect(row.locator('td[data-testid="data-linkedType"], .linked-type-cell')).toContainText(text);
        return;
      }
    }
    throw new Error(`Task with ID "${id}" not found`);
  }

  async checkDeleteItem(_selector: string, id: string | undefined): Promise<void> {
    if (!id) return;
    await expect(this.taskIdCells.filter({ hasText: id })).toHaveCount(0);
  }

  async filterTasksByDue(scenario: string): Promise<void> {
    await this.filter.openFilterPanel();
    await this.selectFromDropdown('Due Date', scenario);
    await this.filter.closeFilterPanel();
  }

  /**
   * Searches for tasks by name and returns matching rows.
   */
  async searchTasksByName(name: string): Promise<void> {
    await this.enterSearchText(name);
    await this.taskNameCells.first().waitFor({ state: 'visible' });
  }

  /** Returns all task names from the table. */
  async getAllTaskNames(): Promise<string[]> {
    return this.taskNameCells.allInnerTexts();
  }

  /** Returns all task statuses from the table. */
  async getAllTaskStatuses(): Promise<string[]> {
    return this.taskStatusCells.allInnerTexts();
  }

  /** Applies task filters from the filter panel. */
  async filterTasks(options: {
    formClose?: boolean;
    status?: string | false;
    type?: string | false;
    period?: string | false;
    project?: string | false;
    member?: string | false;
    floor?: string | false;
    unit?: string | false;
    room?: string | false;
    area?: string | false;
    closeFilter?: boolean;
  } = {}): Promise<void> {
    const {
      formClose = true,
      status = false,
      type = false,
      period = false,
      project = false,
      member = false,
      floor = false,
      unit = false,
      room = false,
      area = false,
      closeFilter = true,
    } = options;
    if (formClose) await this.filter.openFilterPanel();
    if (status) await this.filter.selectFilterOption('Select Status', status);
    if (period) await this.filter.selectFilterOption('Select Period', period as string);
    if (project) await this.filter.selectFilterOption('Select Project', project as string);
    if (type) await this.filter.selectFilterOption('Select Type', type as string);
    if (member) await this.filter.selectFilterOption('Select Member', member as string);
    if (floor) await this.filter.selectFilterOption('Select Floor', floor as string);
    if (unit) await this.filter.selectFilterOption('Select Unit', unit as string);
    if (room) await this.filter.selectFilterOption('Select Room', room as string);
    if (area) await this.filter.selectFilterOption('Select Area', area as string);
    if (closeFilter) await this.filter.closeFilterPanel();
  }

  /** Verifies filtered task results match expected values. */
  async chekTaskFilter(options: {
    status?: string | false;
    dueDate?: string | false;
    member?: string | false;
    creator?: string | false;
    project?: string | false;
    type?: string | false;
  } = {}): Promise<void> {
    const { status = false, dueDate = false, member = false, creator = false, project = false, type = false } = options;
    if (status) {
      await this.checkElementsText(this.page.locator('td[data-testid="data-status"] .task-status-btn'), status);
    }
    if (member) {
      await this.checkElementsText(this.page.locator('td[data-testid="data-member"] span'), member);
    }
    if (creator) {
      await this.checkElementsText(this.page.locator('td[data-testid="data-creator"] span'), creator);
    }
    if (dueDate) {
      const dueDateCells = this.page.locator('td[data-testid="data-dueDate"] .date-box');
      await dueDateCells.first().waitFor({ state: 'visible' });
      const dates = await dueDateCells.allInnerTexts();
      for (const dateStr of dates) {
        const parsed = this.parseShortDate(dateStr.trim());
        if (!parsed) throw new Error(`Could not parse date: "${dateStr}"`);
        if (!this.isDateInScenario(parsed, dueDate as string)) throw new Error(`Due Date filter not working: "${dateStr}" not in "${dueDate}"`);
      }
    }
    if (project) {
      const projForCheck = project !== 'Non-project' ? project as string : '';
      await this.checkElementsText(this.page.locator('.task-projectName'), projForCheck);
    }
    if (project && type) {
      await this.checkTaskTypeIconTitle(this.page.locator('.taskType-linked-icon use').toString(), type as string);
    }
  }

  /** Clicks the My Tasks dropdown to select Assigned to Me / Created by Me / All Tasks. */
  async myTasksfilter(options: {
    allTasks?: boolean;
    assignedToMe?: boolean;
    createdByMe?: boolean;
  } = {}): Promise<void> {
    const { allTasks = false, assignedToMe = false, createdByMe = false } = options;
    await this.waitListDate(this.page.locator('tr.data-table__row td[data-testid="data-name"] .task-name'), 1);
    await this.allTasksDropdown.click();
    const selectedOption = allTasks ? 'All Tasks' : assignedToMe ? 'Assigned to me' : createdByMe ? 'Created by me' : null;
    if (!selectedOption) throw new Error('No valid filter option provided to myTasksfilter');
    await this.page.locator('.dropdown-option, app-dropdown-option').filter({ hasText: selectedOption }).first().click();
    await this.waitListDate(this.page.locator('tr.data-table__row td[data-testid="data-name"] .task-name'), 1);
  }

  /** Records current task count (used before bulk delete). */
  async findAllTasksInProject(): Promise<void> {
    await this.taskTableRows.first().waitFor({ state: 'visible' });
    this.startEntiteNumber = await this.taskTableRows.count();
    await this.table.ensurePaginationSize('100');
  }

  /** Selects tasks from the list by name using three-dots "Select" option. */
  async checkTasksInList(taskNames: string[]): Promise<void> {
    for (const name of taskNames) {
      await this.table.openRowMenuAndSelect(name, 'Select');
    }
  }

  /** Bulk deletes all selected tasks. */
  async removeCheckingTasks(): Promise<void> {
    await this.table.bulkDeleteSelected();
    await this.notificationCheck();
  }

  /** Returns true if the filter dropdown identified by placeholder is disabled. */
  async checkSelectorIsDisabled(placeholder: string, timeout = 5000): Promise<boolean> {
    const container = this.page.locator(`app-custom-select .preview-container:has(>[data-placeholder="${placeholder}"])`);
    try {
      await container.waitFor({ state: 'visible', timeout });
      const classes = await container.getAttribute('class') ?? '';
      return classes.includes('disabled');
    } catch {
      return false;
    }
  }

  /** Returns true if the filter dropdown identified by placeholder is present and visible. */
  async checkFilterSelectorExists(placeholder: string, timeout = 3000): Promise<boolean> {
    const locator = this.page.locator(`app-custom-select [data-placeholder="${placeholder}"] + svg`);
    try {
      await locator.waitFor({ state: 'visible', timeout });
      return true;
    } catch {
      return false;
    }
  }

  /** Waits until the filter dropdown reaches the desired disabled/enabled state. Returns true if achieved. */
  async waitForSelectorDisabledState(placeholder: string, waitForDisabled = false, timeout = 5000): Promise<boolean> {
    try {
      await this.page.waitForFunction(
        ({ sel, disabled }: { sel: string; disabled: boolean }) => {
          const el = document.querySelector(
            `app-custom-select .preview-container:has(>[data-placeholder="${sel}"])`
          );
          if (!el) return false;
          const isDisabled = el.classList.contains('disabled');
          return disabled ? isDisabled : !isDisabled;
        },
        { sel: placeholder, disabled: waitForDisabled },
        { timeout }
      );
      return true;
    } catch {
      return false;
    }
  }

  /** Returns the current selected text of a filter dropdown by its placeholder. */
  async returnSelectorText(placeholder: string, timeout = 2000): Promise<string | false> {
    const locator = this.page.locator(`app-custom-select [data-placeholder="${placeholder}"]`);
    try {
      await locator.waitFor({ state: 'visible', timeout });
      return locator.innerText();
    } catch {
      return false;
    }
  }
}
