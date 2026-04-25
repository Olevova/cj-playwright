import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';
import { BasePage } from '../base.page';
import { TableComponent } from '../components/table.component';
import { FilterComponent } from '../components/filter.component';
import { ExportComponent } from '../components/export.component';
import { CreateUnitPage } from '../builder/unit/create-unit.page';
import { CreateRoomPage } from '../builder/room/create-room.page';
import { CreateFloorPage } from '../builder/floor/create-floor.page';
import config from '../../utils/config';

export class CreateProjectPage extends BasePage {
  readonly table: TableComponent;
  readonly filter: FilterComponent;
  readonly export: ExportComponent;

  private readonly projectsLink: Locator;
  private readonly createProjectBtn: Locator;
  private readonly formBackdrop: Locator;
  private readonly projectNameInput: Locator;
  private readonly projectCodeInput: Locator;
  private readonly projectNumberInput: Locator;
  private readonly projectAddressInput: Locator;
  private readonly projectAddressSecondInput: Locator;
  private readonly projectCityInput: Locator;
  private readonly projectZipInput: Locator;
  private readonly projectClientInput: Locator;
  private readonly projectStartDateInput: Locator;
  private readonly projectEndDateInput: Locator;
  private readonly projectSubmitBtn: Locator;
  private readonly projectCards: Locator;
  private readonly projectCardTitles: Locator;
  private readonly projectSelectBtns: Locator;
  private readonly projectNameCells: Locator;
  private readonly projectRows: Locator;
  private readonly projectStatusCells: Locator;
  private readonly settingsEditBtns: Locator;
  private readonly pagination: Locator;
  private readonly toggleVisibilityBtn: Locator;

  private readonly deleteProjectOpenModalBtn: Locator;
  private readonly deleteProjectConfirmBtn: Locator;
  private readonly settingsTabLink: Locator;

  constructor(page: Page) {
    super(page);
    this.table                    = new TableComponent(page);
    this.filter                   = new FilterComponent(page);
    this.export                   = new ExportComponent(page);
    this.deleteProjectOpenModalBtn = page.locator('#btnDeleteProjectOpenModal');
    this.deleteProjectConfirmBtn   = page.locator('#btnDeleteProject');
    this.settingsTabLink           = page.locator('#settingsTab');
    this.projectsLink             = page.getByRole('link', { name: /projects/i }).first();
    this.createProjectBtn         = page.getByTestId('create-project-btn')
      .or(page.locator('#btnCreate, .create-project-btn, #createProjectBtn'))
      .or(page.getByRole('button', { name: /create project/i }))
      .first();
    this.formBackdrop             = page.locator('.backdrop app-project-form, .backdrop .project-form');
    this.projectNameInput         = page.locator('#projectNameMobile, #projectName, [name="name"]').first();
    this.projectCodeInput         = page.locator('#projectCode, [name="projectCode"]').first();
    this.projectNumberInput       = page.locator('#projectNumberMobile, #projectNumber, [name="number"]').first();
    this.projectAddressInput      = page.locator('#projectAddressMobile, #address, [name="address"]').first();
    this.projectAddressSecondInput = page.locator('#projectAddressSecond, #address2, [name="address2"]').first();
    this.projectCityInput         = page.locator('#projectCity, #city, [name="city"]').first();
    this.projectZipInput          = page.locator('#projectZipCode, #zipCode, [name="zipCode"]').first();
    this.projectClientInput       = page.locator('#projectClientNameMobile, #client, [name="client"]').first();
    this.projectStartDateInput    = page.locator('#projectStartDate, #startDate, [name="startDate"]').first();
    this.projectEndDateInput      = page.locator('#projectEndDate, #endDate, [name="endDate"]').first();
    this.projectSubmitBtn         = page.locator('#btnSubmitMobile, [type="submit"], #btnSubmit').first();
    this.projectCards             = page.locator('.project-card, app-project-card, .project-type-item');
    this.projectCardTitles        = page.locator('.project-card__title, .card-title');
    this.projectSelectBtns        = page.locator('.project-card .btn-select, .card-select-btn');
    this.projectNameCells         = page.locator('td[data-testid="data-name"]');
    this.projectRows              = page.locator('tr.data-table__row');
    this.projectStatusCells       = page.locator('td[data-testid="data-status"]');
    this.settingsEditBtns         = page.locator('.settings-wrapper__btn-edit, [data-testid="settings-edit-btn"]');
    this.pagination               = page.locator('app-pagination-new');
    this.toggleVisibilityBtn      = page.locator('.toolbar-btn.ghost.toolbar-toggle');
  }

  /** Navigates to the projects list. */
  async goToProjectsList(): Promise<void> {
    await this.projectsLink.click();
    await this.createProjectBtn.waitFor({ state: 'visible' });
  }

  /** Checks that a project details page is open. */
  async isProjectDetailsPageOpen(): Promise<void> {
    await this.page.waitForURL(/\/projects\/\d+/, { timeout: 10000 });
  }

  /**
   * Navigates to the create project form.
   * When companyName is provided (Super Admin flow), navigates via the companies list.
   */
  async goToCreateProjectForm(_userRole?: string, companyName?: string): Promise<void> {
    if (companyName) {
      await this.page.goto(config.companiesUrl);
      await this.page.waitForLoadState('networkidle');
      await this.findAndClickPaginatedItem(this.page.locator('td[data-testid="data-name"]'), companyName);
      await this.createProjectBtn.waitFor({ state: 'visible' });
    } else {
      await this.goToProjectsList();
    }
    await this.createProjectBtn.click();
    await this.modal.waitFor({ state: 'visible' });
  }

  /**
   * Selects a project card (type or template) by its title.
   */
  async selectProjectCard(titleToSelect: string, errorLabel = 'Card'): Promise<void> {
    await this.projectCards.first().waitFor({ state: 'visible' });
    const cards = await this.projectCards.all();
    for (const card of cards) {
      const titleEl = card.locator('.project-card__title, .card-title, .project-card-title, h2').first();
      const title = (await titleEl.innerText()).trim();
      if (title === titleToSelect) {
        await card.locator('.btn-select, .card-select-btn, .select-btn').or(card.getByRole('button', { name: /select/i })).first().click();
        return;
      }
    }
    throw new Error(`Project ${errorLabel} "${titleToSelect}" not found`);
  }

  /**
   * Fills the project creation form.
   */
  async fillCreateProjectFields(params: {
    user?: string;
    name?: string;
    projectCode?: string;
    number?: string;
    company?: string;
    street?: string;
    app?: string;
    state?: string;
    city?: string;
    zipcode?: string;
    client?: string;
    startdate?: string;
    enddate?: string;
    save?: boolean;
    notificationCheck?: boolean;
    type?: string;
    template?: string;
    trade?: string;
    companyStyle?: string;
  }): Promise<void> {
    const {
      user: _user, name, projectCode, number, company, street, app, state, city, zipcode,
      client, startdate, enddate, save = true, notificationCheck = true,
      type, template, trade, companyStyle,
    } = params;

    await this.projectNameInput.waitFor({ state: 'visible' });

    if (name)    { await this.projectNameInput.fill(name); }
    if (number)  { await this.projectNumberInput.fill(number); }
    if (company) { await this.selectFromDropdown('Select Company', company); }
    if (street)  { await this.projectAddressInput.fill(street); }
    if (app)     { await this.projectAddressSecondInput.fill(app); }
    if (state)   { await this.selectFromDropdown('Select State', state); }
    if (city)    { await this.projectCityInput.fill(city); }
    if (zipcode) { await this.projectZipInput.fill(zipcode); }
    if (client) {
      await this.projectClientInput.fill(client);
      // Dismiss autocomplete dropdown if it appears (avoids disabling the Next button)
      const option = this.page.getByRole('option', { name: client });
      if (await option.isVisible({ timeout: 1500 }).catch(() => false)) {
        await option.first().click();
      } else {
        await this.projectClientInput.press('Tab');
      }
    }
    if (startdate) {
      await this.projectStartDateInput.clear();
      await this.projectStartDateInput.fill(startdate);
    }
    if (enddate) {
      await this.projectEndDateInput.clear();
      await this.projectEndDateInput.fill(enddate);
    }
    // Fill code last — Angular may auto-generate it from the project name; override it here
    if (projectCode) {
      await this.projectCodeInput.clear();
      await this.projectCodeInput.fill(projectCode);
    }

    if (save) {
      await this.projectSubmitBtn.click();

      if (trade) {
        try {
          await this.projectCards.first().waitFor({ state: 'visible', timeout: 3000 });
          await this.selectProjectCard(trade, 'trade');
        } catch {
          // Trade selection screen not shown
        }
      } else {
        // Auto-select default trade type if the trade-selection screen appears (Trades-company compat)
        try {
          await this.projectCards.first().waitFor({ state: 'visible', timeout: 3000 });
          await this.selectProjectCard(config.projectsTradeType.single);
        } catch {
          // Trade selection screen not shown
        }
      }
      if (type) {
        await this.selectProjectCard(type);
      } else {
        // Auto-select default type if the type-selection screen appears (Selenium compat default)
        try {
          await this.projectCards.first().waitFor({ state: 'visible', timeout: 3000 });
          await this.selectProjectCard(config.projectType.multi);
        } catch {
          // Type selection screen not shown — project created without type step
        }
      }
      if (template) {
        await this.selectProjectCard(template);
      } else {
        // Auto-select default template if the template-selection screen appears (Selenium compat default)
        try {
          await this.projectCards.first().waitFor({ state: 'visible', timeout: 3000 });
          await this.selectProjectCard(config.projectTemplate.room);
        } catch {
          // Template selection screen not shown
        }
      }

      if (notificationCheck) {
        await this.waitForSuccess();
        if (name) {
          const breadcrumb = await this.getPageBreadcrumb();
          if (!breadcrumb.includes(name)) {
            throw new Error('Project was not created — breadcrumb mismatch');
          }
        }
        await this.goToProjectsList();
        if (name) {
          await this.checkItemCreated(this.projectNameCells, name);
        }
      }
    }
  }

  /**
   * Edits a project via the settings panel.
   */
  async editProject(params: {
    openForm?: boolean;
    newProjectName?: string;
    projectCode?: string;
    number?: string;
    street?: string;
    apartment?: string;
    state?: string;
    city?: string;
    zipcode?: string;
    client?: string;
    startDate?: string;
    endDate?: string;
    notification?: boolean;
    submitTrue?: boolean;
  } = {}): Promise<void> {
    const {
      openForm = true, newProjectName, projectCode, number,
      street, apartment, state, city, zipcode, client,
      startDate, endDate, notification = true, submitTrue = true,
    } = params;

    if (openForm) {
      await this.settingsEditBtns.nth(1).click();
      await this.modal.waitFor({ state: 'visible' });
    }

    if (newProjectName) { await this.projectNameInput.fill(newProjectName); }
    if (projectCode)    { await this.projectCodeInput.fill(projectCode); }
    if (number)         { await this.projectNumberInput.fill(number); }
    if (street)         { await this.projectAddressInput.fill(street); }
    if (apartment)      { await this.projectAddressSecondInput.fill(apartment); }
    if (state)          { await this.selectFromDropdown('Select State', state); }
    if (city)           { await this.projectCityInput.fill(city); }
    if (zipcode)        { await this.projectZipInput.fill(zipcode); }
    if (client)         { await this.projectClientInput.fill(client); }
    if (startDate) {
      await this.projectStartDateInput.clear();
      await this.projectStartDateInput.fill(startDate);
    }
    if (endDate) {
      await this.projectEndDateInput.clear();
      await this.projectEndDateInput.fill(endDate);
    }

    if (submitTrue) {
      await this.projectSubmitBtn.click();
      if (notification) await this.waitForSuccess();
    }
  }

  /**
   * Applies a project filter by client name.
   */
  async filterProject(client: string): Promise<void> {
    await this.filter.openFilterPanel();
    await this.selectFromDropdown('Client', client);
    await this.filter.closeFilterPanel();
  }

  /**
   * Returns names of all archived projects from the DOM.
   * The app uses CSS hiding (not ng-if), so rows stay in DOM regardless of toggle state.
   * Use isArchivedProjectsHidden() to know if they're actually shown in the UI.
   */
  async checkProjectsListHaveArchivedProjects(): Promise<string[]> {
    await this.projectRows.first().waitFor({ state: 'visible' });
    const archivedRows = this.page.locator('tr.data-table__row.is-archived');
    const count = await archivedRows.count();
    const archivedTitles: string[] = [];
    for (let i = 0; i < count; i++) {
      const nameCell = archivedRows.nth(i).locator('td[data-testid="data-name"]');
      if (await nameCell.count() === 0) continue;
      const title = ((await nameCell.textContent()) ?? '').trim();
      if (title) archivedTitles.push(title);
    }
    return archivedTitles;
  }

  /** Checks whether pagination is absent (empty project list). */
  async checkPaginationNotPresent(): Promise<void> {
    await expect(this.pagination).toBeHidden();
  }

  /**
   * Toggles the "Show hidden / Show all" button to the desired visibility state.
   * @param showAll - true = show all items, false = hide completed items
   */
  async toggleItemVisibility(showAll = true): Promise<void> {
    const btn = this.toggleVisibilityBtn;
    await btn.waitFor({ state: 'visible' });
    const title = await btn.getAttribute('title') ?? '';
    const isCurrentlyShowingHidden = title.toLowerCase().includes('show');
    if (showAll === isCurrentlyShowingHidden) {
      await btn.click();
    }
  }

  /**
   * Navigates to the project list and opens the specified project.
   * For regular users: clicks the Projects sidebar link.
   * If project is provided it finds and clicks that specific project.
   */
  async goToView(project?: string): Promise<void> {
    await this.projectsLink.click();
    await this.toggleItemVisibility(true);
    if (project) {
      await this.projectNameCells.first().waitFor({ state: 'visible' });
      const cells = await this.projectNameCells.all();
      for (const cell of cells) {
        const text = (await cell.innerText()).trim().toLowerCase();
        if (text === project.toLowerCase()) {
          await cell.click();
          return;
        }
      }
      throw new Error(`Project "${project}" not found`);
    } else {
      await this.projectNameCells.first().click();
    }
  }

  /** Alias: navigates to the projects list. Supports SA→company flow when userRole+companyName provided. */
  async goToProjectList(userRole?: string, companyName?: string): Promise<void> {
    if (userRole === config.superAdmin && companyName) {
      return this.goToProjectsPageViaCompany(companyName);
    }
    return this.goToProjectsList();
  }

  /**
   * Navigates to the company's project list via the Companies sidebar link.
   * Selenium compat — used by SA role tests.
   */
  async goToProjectsPageViaCompany(company: string): Promise<void> {
    const companiesLink = this.page.locator('#linkCompanies');
    await companiesLink.click();
    await this.page.waitForLoadState('networkidle');
    const nameCell = this.page.locator('td[data-testid="data-name"]');
    await this.findAndClickPaginatedItem(nameCell, company);
    await this.toggleItemVisibility(true);
  }

  /** Finds a project in the list, clicks it, and opens the Settings tab. */
  async findProject(project: string, _pageUrl?: string): Promise<void> {
    await this.projectNameCells.first().waitFor({ state: 'visible' });
    await this.findAndClickInList(project, this.projectNameCells);
    await this.settingsTabLink.waitFor({ state: 'visible' });
    await this.settingsTabLink.click();
  }

  /** Finds and deletes the project if it exists; silently skips if not found. */
  async tryDeleteProject(projectName: string): Promise<void> {
    try {
      await this.findProject(projectName);
      await this.removeFoundProject(projectName);
    } catch { /* project does not exist — nothing to clean up */ }
  }

  /**
   * Deletes orphaned test projects (nanoid-6 names) from previous failed runs to free project slots.
   * Assumes the caller is on the project list page with SA context.
   */
  async cleanupOrphanTestProjects(): Promise<void> {
    await this.table.ensurePaginationSize('100');
    await this.projectNameCells.first().waitFor({ state: 'visible' });
    const names = (await this.projectNameCells.allInnerTexts()).map(n => n.trim());
    for (const name of names) {
      if (/^[A-Za-z0-9_-]{6}$/.test(name) || /^[A-Z]{3}[1-9]$/.test(name)) {
        try {
          await this.findProject(name);
          await this.removeFoundProject(name);
        } catch { /* skip if this one fails */ }
      }
    }
  }

  /** Removes the currently open project via the Settings tab delete button. */
  async removeFoundProject(projectName: string): Promise<void> {
    await this.deleteProjectOpenModalBtn.waitFor({ state: 'visible' });
    await this.deleteProjectOpenModalBtn.click();
    await this.modalNarrow.waitFor({ state: 'visible' });
    await this.deleteProjectConfirmBtn.click();
    await this.waitForSuccess();
    await this.checkItemDeleted(this.projectNameCells, projectName);
  }

  /**
   * Returns true if archived projects are currently hidden.
   * Button accessible name "Show archived projects" = archived are hidden (click to show them).
   * Button accessible name "Hide archived projects" = archived are visible (click to hide them).
   */
  async isArchivedProjectsHidden(): Promise<boolean> {
    await this.toggleVisibilityBtn.waitFor({ state: 'visible' });
    const title    = (await this.toggleVisibilityBtn.getAttribute('title')     ?? '').toLowerCase();
    const label    = (await this.toggleVisibilityBtn.getAttribute('aria-label') ?? '').toLowerCase();
    const name     = label || title;
    if (name) return name.includes('show');
    // Fallback: aria-pressed="true" = "Show archived" state = hidden
    const pressed  = await this.toggleVisibilityBtn.getAttribute('aria-pressed');
    return pressed === 'true';
  }

  /** Clicks the hide/show archived toggle and waits for the button label to reflect the new state. */
  async toggleHideArchivedButton(): Promise<void> {
    const wasHidden = await this.isArchivedProjectsHidden();
    await this.toggleVisibilityBtn.click();
    if (wasHidden) {
      await expect(this.toggleVisibilityBtn).toHaveAccessibleName(/hide archived/i);
    } else {
      await expect(this.toggleVisibilityBtn).toHaveAccessibleName(/show archived/i);
    }
  }

  /**
   * Verifies hiding archived projects: requires archived visible, clicks hide, waits for state change.
   */
  async verifyHideArchivedProjects(): Promise<void> {
    if (await this.isArchivedProjectsHidden()) {
      throw new Error('verifyHideArchivedProjects: archived already hidden');
    }
    const archived = await this.checkProjectsListHaveArchivedProjects();
    if (archived.length === 0) throw new Error('No archived projects found to hide');
    await this.toggleVisibilityBtn.click();
    await expect(this.toggleVisibilityBtn).toHaveAccessibleName(/show archived/i);
  }

  /**
   * Verifies showing archived projects: requires archived hidden, clicks show, waits for rows to appear.
   */
  async verifyShowArchivedProjects(): Promise<void> {
    if (!await this.isArchivedProjectsHidden()) {
      throw new Error('verifyShowArchivedProjects: archived not hidden');
    }
    await this.toggleVisibilityBtn.click();
    await expect(this.toggleVisibilityBtn).toHaveAccessibleName(/hide archived/i);
    await expect(this.page.locator('tr.data-table__row.is-archived')).not.toHaveCount(0, { timeout: 10000 });
  }

  /** Sets pagination to 100 items per page. */
  async selectNumberOfItemsPerPagination(): Promise<void> {
    await this.table.ensurePaginationSize('100');
  }

  /** Exports and verifies that the projects table matches the exported file. */
  async exportAndVerifyProjectsTable(): Promise<void> {
    const projectIdCells = this.page.locator('td[data-testid="data-publicId"]');
    await projectIdCells.first().waitFor({ state: 'visible' });
    const tableData = await projectIdCells.allInnerTexts();
    const exportData = await this.export.exportTableData('projects', 'Projects');
    if (JSON.stringify(tableData) !== JSON.stringify(exportData)) {
      throw new Error('Export verification failed: table data does not match exported data');
    }
  }

  /**
   * Creates a full project with optional unit, room, and floor.
   * Selenium compat — mirrors projectCreateHelper.createFullProject.
   */
  async createFullProject(params: {
    user?: string;
    projectName?: string;
    projectKey?: string;
    projectNumber?: string;
    projectStartDate?: string | null;
    projectEndDate?: string | null;
    unitName?: string;
    roomName?: string;
    areaCount?: number;
    floorName?: string;
    trade?: string;
    type?: string;
    template?: string;
  }): Promise<void> {
    const { user, projectName, projectKey, projectNumber, projectStartDate, projectEndDate, unitName, roomName, areaCount = 0, floorName, trade, type, template } = params;
    await this.goToCreateProjectForm(user, user === config.superAdmin ? config.companyName : undefined);
    await this.fillCreateProjectFields({
      user,
      name: projectName,
      projectCode: projectKey,
      number: projectNumber,
      street: config.newProjectStreet,
      app: config.newProjectApp,
      state: config.newProjectState,
      city: config.newCompanProjectCity,
      zipcode: config.newProjectZip,
      client: config.newProjectClientName,
      startdate: projectStartDate ?? undefined,
      enddate: projectEndDate ?? undefined,
      trade,
      type,
      template,
    });
    await this.goToView(projectName);
    if (unitName) {
      await new CreateUnitPage(this.page).createUnit(unitName);
    }
    if (roomName) {
      const createRoom = new CreateRoomPage(this.page);
      if (areaCount > 0) {
        await createRoom.createUniqueRoomWithAreas(null, roomName, true, areaCount);
      } else {
        await createRoom.createRoom(null, roomName);
      }
    }
    if (floorName) {
      const floorPage = new CreateFloorPage(this.page);
      await floorPage.createFloor(floorName);
      await floorPage.checkFloorCreation(floorName);
    }
  }

  /**
   * Archives or unarchives a project via the three-dots row menu.
   * @param projectName - Project name to match in the table.
   * @param archive - true = archive, false = unarchive.
   * @param confirm - Whether to confirm in the confirmation modal.
   */
  async archiveProjectByThreeDotsMenu(projectName: string, archive = true, confirm = true): Promise<void> {
    await this.table.ensurePaginationSize('100');
    const action = archive ? 'archive' : 'unarchive';
    await this.table.openRowMenuAndSelect(projectName, action);
    if (confirm) {
      const confirmBtn = this.page.locator('[data-testid="confirm-delete-btn"], .btn-delete, app-confirm-delete-modal .btn-primary').first();
      await confirmBtn.waitFor({ state: 'visible' });
      await confirmBtn.click();
      await this.waitForSuccess();
    }
  }
}
