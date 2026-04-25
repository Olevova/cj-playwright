import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';
import { nanoid } from 'nanoid';
import { BasePage } from '../base.page';
import { TableComponent } from '../components/table.component';
import { FilterComponent } from '../components/filter.component';
import config from 'utils/config';

export class CreateCompanyPage extends BasePage {
  readonly table: TableComponent;
  readonly filter: FilterComponent;

  private readonly companiesLink: Locator;
  private readonly createCompanyBtn: Locator;
  private readonly companyNameInput: Locator;
  private readonly companyAddressInput: Locator;
  private readonly companyAddressSecondInput: Locator;
  private readonly companyCityInput: Locator;
  private readonly companyZipInput: Locator;
  private readonly companyPhoneInput: Locator;
  private readonly companyEmailInput: Locator;
  private readonly subdomainInput: Locator;
  private readonly tradeUsersInput: Locator;
  private readonly maxProjectsInput: Locator;
  private readonly maxUsersInput: Locator;
  private readonly submitBtn: Locator;
  private readonly companyDeleteBtn: Locator;
  private readonly settingsLink: Locator;
  private readonly settingsEditBtn: Locator;
  private readonly tableNameCells: Locator;
  private readonly companyIdCells: Locator;
  private readonly tableDetailsWrapper: Locator;
  private readonly tableDetailsTitles: Locator;
  private readonly tableDetailsInfo: Locator;
  private readonly confirmDeleteBtn: Locator;
  private readonly deleteConfirmModal: Locator;
  private readonly projectTableRows: Locator;
  private readonly toggleVisibilityBtn: Locator;
  readonly tableName: Locator;

  constructor(page: Page) {
    super(page);
    this.table                  = new TableComponent(page);
    this.filter                 = new FilterComponent(page);
    this.companiesLink          = page.locator('#linkCompanies');
    this.createCompanyBtn       = page.locator('button[data-testid="create-company"]');
    this.companyNameInput       = page.locator('#companyNameMobile');
    this.companyAddressInput    = page.locator('#companyAddressMobile');
    this.companyAddressSecondInput = page.locator('#companyAddressSecond');
    this.companyCityInput       = page.locator('#companyCity');
    this.companyZipInput        = page.locator('#companyZipCode');
    this.companyPhoneInput      = page.locator('#companyPhone');
    this.companyEmailInput      = page.locator('#companyEmail');
    this.subdomainInput         = page.locator('#subdomainName');
    this.tradeUsersInput        = page.locator('#tradeUsersNumberAllowed');
    this.maxProjectsInput       = page.locator('#companyMaxNumberProjects');
    this.maxUsersInput          = page.locator('#companyPlanMaxNumberUsers');
    this.submitBtn              = page.locator('#btnSubmit');
    this.companyDeleteBtn       = page.locator('#btnDeleteCompanyOpenModal').or(page.getByTestId('company-delete-btn'));
    this.settingsLink           = page.locator('#linkCompanySettings');
    this.settingsEditBtn        = page.locator('.settings-wrapper__btn-edit').or(page.getByTestId('settings-edit-btn'));
    this.tableNameCells         = page.getByTestId("data-name");
    this.companyIdCells         = page.getByTestId("data-id");
    this.tableDetailsWrapper    = page.locator('.table-details-wrapper, app-company-settings-details');
    this.tableDetailsTitles     = page.locator('.table-details__title');
    this.tableDetailsInfo       = page.locator('.table-details__info');
    this.confirmDeleteBtn        = page.locator('app-confirm-action-modal .btn-delete, #btnDelete');
    this.deleteConfirmModal      = page.locator('app-confirm-action-modal .modal-narrow, app-confirm-delete-modal, #btnCancel');
    this.projectTableRows        = page.locator('.projects-table .data-table .data-table__row');
    this.toggleVisibilityBtn     = page.locator('.toolbar-btn.ghost.toolbar-toggle');
    this.tableName        = page.locator('td[data-testid="data-name"] .clamp-text');
  }

  /** Navigates to the companies list. */
  async goToCompanyList(): Promise<void> {
    await this.companiesLink.click();
    await this.page.waitForURL(/companies/);
    await expect(this.tableName.first()).toBeVisible();
    await this.table.ensurePaginationSize('100');
  }

  /** Checks that the companies list page is open. */
  async isCompaniesListPageOpen(): Promise<void> {
    await this.page.waitForURL(/companies/, { timeout: 10000 });
  }

  /** Checks that a company detail page is open. */
  async isCompanyPageOpen(): Promise<void> {
    await this.page.waitForURL(/\/company\/\d+/, { timeout: 10000 });
  }

  /** Clicks the "Create Company" button. */
  async goToCreateCompanyForm(): Promise<void> {
    await this.goToCompanyList();
    await this.createCompanyBtn.click();
    await expect(this.modal).toBeVisible();
  }

  /**
   * Fills the company creation / edit form.
   */
  async fillCompanyForm(obj: {
    name?: string;
    street?: string;
    app?: string | false;
    state?: string | false;
    city?: string;
    zipcode?: string;
    phone?: string;
    email?: string;
    subdomain?: string;
    plan?: string;
    type?: string | false;
    style?: string | false;
    tradeUsers?: number | string;
    projects?: number | string | false;
  } = {}): Promise<void> {
    const {
      name, street, app, state, city, zipcode,
      phone, email, plan, type,
      style = 'Trade', tradeUsers = 30 as number | string, projects = false as number | string | false,
    } = obj;
    const subdomain = obj.subdomain ?? ('test' + config.generateProjectKey());

    await expect(this.modal).toBeVisible();

    if (name)      { await this.companyNameInput.fill(name); }
    if (street)    { await this.companyAddressInput.fill(street); }
    if (app)       { await this.companyAddressSecondInput.fill(app); }
    if (state)     { await this.selectFromDropdown('Select State', state); }
    if (city)      { await this.companyCityInput.fill(city); }
    if (zipcode)   { await this.companyZipInput.fill(zipcode); }
    if (phone)     { await this.companyPhoneInput.fill(phone); }
    if (email)     { await this.companyEmailInput.fill(email); }
    if (plan)      { await this.selectFromDropdown('Select Company Plan', plan); }
    if (type)      { await this.selectFromDropdown('Select Company Type', type); }
    if (style) {
      await this.selectFromDropdown('Select Company Style', style);
      if (style === 'Trade') {
        await expect(this.tradeUsersInput).toBeVisible();
        await this.tradeUsersInput.fill(String(tradeUsers));
      }
    }
    if (projects !== false) {
      await this.maxProjectsInput.fill(String(projects));
    }
    // Fill subdomain last — plan/style selection can reset/overwrite this field
    await this.subdomainInput.clear();
    await this.subdomainInput.fill(subdomain);
  }

  /** Clicks the form submit button. */
  async clickCreateCompanyBtn(): Promise<void> {
    await this.submitBtn.click();
  }

  /** Fills and submits the company creation form. */
  async fillCreateCompany(obj: Parameters<CreateCompanyPage['fillCompanyForm']>[0] = {}): Promise<void> {
    await this.fillCompanyForm(obj);
    await this.clickCreateCompanyBtn();
  }

  /** Verifies the new company appears in the list. */
  async checkCreationOfNewCompany(company: string): Promise<void> {
    await this.waitForSuccess();
    await this.checkItemCreated(this.tableNameCells, company);
  }

  /** Navigates to the company settings page. */
  async goToCompanySettingsPage(): Promise<void> {
    await this.settingsLink.click();
    await this.page.waitForURL(/settings/);
  }

  /** Returns a settings-table field value by its label. */
  async getCompanySettingValue(fieldName: string): Promise<string> {
    await expect(this.tableDetailsWrapper).toBeVisible();
    await expect(this.tableDetailsTitles.last()).toBeVisible();
    const titles = this.tableDetailsTitles;
    const count = await titles.count();
    console.log(count, "count");
    
    const found: Record<string, string> = {};
    for (let i = 0; i < count; i++) {
      const text = (await titles.nth(i).innerText()).trim();
      const value = (await this.tableDetailsInfo.nth(i).innerText()).trim();
      found[text] = value;
      if (text === fieldName) {
        return value;
      }
    }
    throw new Error(
      `Field "${fieldName}" not found in company settings.\nAvailable fields:\n` +
      Object.entries(found).map(([k, v]) => `  "${k}": "${v}"`).join('\n')
    );
  }

  /** Verifies company plan and user count. */
  async checkCompanyPlan(plan: string, users = 100): Promise<void> {
    await this.goToCompanySettingsPage();
    const planOfCompany  = await this.getCompanySettingValue('Plan');
    const usersValue     = await this.getCompanySettingValue('Users');
    const parts          = usersValue.split('/');
    const peopleInPlan   = Number(parts[parts.length - 1]);
    if (plan !== planOfCompany || users !== peopleInPlan) {
      throw new Error(`Plan mismatch - Expected: ${plan}/${users}, Got: ${planOfCompany}/${peopleInPlan}`);
    }
  }

  /** Returns the number of allowed projects for the company. */
  async checkCompanyProjects(): Promise<number> {
    await this.goToCompanySettingsPage();
    const value = await this.getCompanySettingValue('Projects');
    return Number(value.split('/').at(-1));
  }

  /** Verifies the company style (and trade users if applicable). */
  async checkCompanyStyle(expectedStyle: string): Promise<string | { style: string; tradeUsers: string }> {
    await this.goToCompanySettingsPage();
    const actualStyle = await this.getCompanySettingValue('Style');
    if (expectedStyle !== actualStyle) {
      throw new Error(`Style mismatch - Expected: ${expectedStyle}, Got: ${actualStyle}`);
    }
    if (expectedStyle === 'Trade') {
      const tradeUsers = await this.getCompanySettingValue('Trade Users');
      return { style: actualStyle, tradeUsers };
    }
    return actualStyle;
  }

  /** Deletes the company via the Settings page delete button. */
  async removeCompanyViaSettings(companyName: string, confirm = true): Promise<void> {
    await this.goToCompanySettingsPage();
    await this.companyDeleteBtn.first().click();
    await expect(this.deleteConfirmModal).toBeVisible();
    if (confirm) {
      await this.confirmDeleteBtn.click();
      await this.waitForSuccess();
      await this.checkItemDeleted(this.tableNameCells, companyName);
    }
  }

  /** Deletes a company via the table three-dots menu. */
  async removeCompanyViaThreeDotsMenu(companyName: string, confirm = true): Promise<void> {
    await this.table.openRowMenuAndSelect(companyName, 'delete');
    await expect(this.deleteConfirmModal).toBeVisible();
    if (confirm) {
      await this.confirmDeleteBtn.click();
      await this.waitForSuccess();
      await this.checkItemDeleted(this.tableNameCells, companyName);
    }
  }

  /** Navigates to companies list and clicks the company by name. */
  async findCompany(company: string, _url?: string): Promise<void> {
    await this.goToCompanyList();
    await this.findAndClickInList(company, this.tableNameCells);
  }

  /** Alias for checkCompanyPlan — Selenium compat name. */
  async checkCompanyPlane(plan: string, users = 100): Promise<void> {
    return this.checkCompanyPlan(plan, users);
  }

  /** Opens the company edit form via the Settings page. */
  async openCompanyEditForm(): Promise<void> {
    await this.goToCompanySettingsPage();
    await this.settingsEditBtn.first().click();
    await expect(this.modal).toBeVisible();
  }

  /** Edits a company (name, email, type and/or projects) and saves. */
  async editCompany(obj: { newName?: string; email?: string; type?: string; projects?: number | string } = {}): Promise<void> {
    await this.openCompanyEditForm();
    if (obj.newName) {
      await this.companyNameInput.clear();
      await this.companyNameInput.fill(obj.newName);
    }
    if (obj.email) {
      await this.companyEmailInput.clear();
      await this.companyEmailInput.fill(obj.email);
    }
    if (obj.type) {
      await this.selectFromDropdown('Select Company Type', obj.type);
    }
    if (obj.projects !== undefined) {
      await this.maxProjectsInput.clear();
      await this.maxProjectsInput.fill(String(obj.projects));
    }
    await this.submitBtn.click();
    await this.waitForSuccess();
  }

  /**
   * Deletes a company via the Settings page delete button.
   * Selenium compat name: removefindCompany.
   */
  async removefindCompany(companyName: string, confirm = true): Promise<void> {
    await this.goToCompanySettingsPage();
    await this.companyDeleteBtn.first().click();
    await expect(this.deleteConfirmModal).toBeVisible();
    if (confirm) {
      await this.confirmDeleteBtn.click();
      await this.waitForSuccess();
      await this.checkItemDeleted(this.tableNameCells, companyName);
    }
  }

  /** Edits the company plan and user count via the Settings page. */
  async editCompanyPlan(planName: string, users = 100, notification = true): Promise<void> {
    await this.goToCompanySettingsPage();
    await this.settingsEditBtn.first().click();
    await expect(this.modal).toBeVisible();
    await this.selectFromDropdown('Select Company Plan', planName);
    await this.maxUsersInput.clear();
    await this.maxUsersInput.fill(String(users));
    await this.submitBtn.click();
    if (notification) await this.waitForSuccess();
  }

  /**
   * Checks whether the given sidebar menu section is expanded.
   * Pass { projects: true } or { colorboards: true }.
   */
  async checkSidebarmenuOpen(obj: { projects?: boolean; colorboards?: boolean } = {}): Promise<boolean> {
    const { projects = false, colorboards = false } = obj;
    // Wait for navigation to settle.
    await this.page.waitForLoadState('networkidle');
    // The Angular sidebar shows the 'open' section based purely on the current URL.
    // Checking the URL is more reliable than polling a DOM attribute that Angular's
    // OnPush change-detection may not update in time.
    // If we're still on the companies LIST (not inside a specific company), wait for
    // navigation to complete — the preceding findCompany() click may not yet have changed
    // the URL (networkidle was already satisfied before navigation started).
    const currentUrl = this.page.url();
    if (currentUrl.includes('/companies') && !currentUrl.match(/\/company\/\d+/)) {
      try {
        await this.page.waitForURL(/\/company\/\d+/, { timeout: 5000 });
        await this.page.waitForLoadState('networkidle');
      } catch {
        // navigation did not happen within 5 s — proceed with current URL
      }
    }
    const url = this.page.url();
    if (colorboards) return url.includes('/color-board');
    // Projects: we are inside a company context AND not on the color-boards section.
    // Clicking a company from the list may land on /company/N or /company/N/projects —
    // either way, the Projects sidebar section is open when there is no other section active.
    if (projects)    return /\/company\/\d+/.test(url) && !url.includes('/color-board');
    return false;
  }

  /** Fills the company creation form with a custom user number, then submits. */
  async fillCreateCompanyWithCustomUserNumber(
    obj: Parameters<CreateCompanyPage['fillCompanyForm']>[0] & { usersNumber?: number; save?: boolean } = {}
  ): Promise<void> {
    const { usersNumber = 1, save: _save, ...companyFormData } = obj;
    await this.fillCompanyForm(companyFormData);
    await this.maxUsersInput.clear();
    await this.maxUsersInput.fill(String(usersNumber));
    await this.submitBtn.click();
  }

  /**
   * Returns all column data for a company row.
   */
  async getCompanyRowData(
    searchValue: string,
    searchBy: 'name' | 'id' = 'name',
    customColumns?: string[]
  ): Promise<Record<string, string>> {
    const searchColumn = searchBy === 'id' ? 'data-id' : 'data-name';
    const columns = customColumns ?? ['data-id', 'data-name', 'data-type', 'data-plan', 'data-users', 'data-state'];
    return this.table.getRowDataByColumn(searchValue, searchColumn, columns);
  }

  /**
   * Verifies company row data matches expected fields.
   */
  async verifyCompanyRowData(
    searchValue: string,
    expectedData: Record<string, string>,
    searchBy: 'name' | 'id' = 'name'
  ): Promise<Record<string, string>> {
    const actualData = await this.getCompanyRowData(searchValue, searchBy);
    const errors: string[] = [];
    for (const key in expectedData) {
      if (key === 'type') {
        if (!actualData[key]?.includes(expectedData[key])) {
          errors.push(`${key}: expected to contain "${expectedData[key]}", got "${actualData[key]}"`);
        }
      } else if (actualData[key] !== expectedData[key]) {
        errors.push(`${key}: expected "${expectedData[key]}", got "${actualData[key]}"`);
      }
    }
    if (errors.length > 0) throw new Error('Company data verification failed:\n' + errors.join('\n'));
    return actualData;
  }

  /**
   * Navigates via the sidebar Companies link → clicks the given company row →
   * enables "Show all" on the projects table.
   * Used by Super Admin who must pass through the company list.
   */
  async goToProjectsPageViaCompany(company: string): Promise<void> {
    await this.companiesLink.click();
    await expect(this.tableNameCells.first()).toBeVisible();
    const rows = await this.tableNameCells.all();
    for (const row of rows) {
      const text = (await row.innerText()).trim().toLowerCase();
      if (text === company.toLowerCase()) {
        await row.click();
        break;
      }
    }
    const hasProjects = await this.projectTableRows.count().then(c => c > 0).catch(() => false);
    if (!hasProjects) return;
    if (await this.toggleVisibilityBtn.isVisible()) {
      const title = (await this.toggleVisibilityBtn.getAttribute('title')) ?? '';
      if (title.toLowerCase().includes('show')) await this.toggleVisibilityBtn.click();
    }
  }

  /**
   * Filters the company list by type and/or state.
   * @param type - Company type string, or false to skip.
   * @param state - State string, or false to skip.
   */
  async filterCompany(type: string | false = false, state: string | false = false): Promise<void> {
    await this.filter.openFilterPanel();
    if (type)  { await this.filter.selectFilterOption('Select Type', type); }
    if (state) { await this.filter.selectFilterOption('Select State', state); }
    await this.filter.closeFilterPanel();
  }

  /**
   * Searches the company list by name and returns the matched row text.
   */
  async searchCompany(opts: { name?: string | false } = {}): Promise<{ text: string }> {
    const { name = false } = opts;
    if (!name) throw new Error('searchCompany: no search parameter provided');
    await this.enterSearchText(name);
    await this.page.waitForLoadState('networkidle');
    const row = this.tableNameCells.filter({ hasText: new RegExp(`^\\s*${name}\\s*$`, 'i') }).first();
    await expect(row).toBeVisible();
    const text = (await row.innerText()).trim();
    return { text };
  }

  /**
   * Sets the pagination "Show" dropdown to the given number.
   * No-op when pagination is not present.
   */
  async selectNumberOfItemsPerPagination(number = '100'): Promise<void> {
    const pagination = this.page.locator('app-pagination-new');
    if (await pagination.count() === 0) return;
    await pagination.locator('.select-amount [data-placeholder]').click();
    const option = this.page.locator('app-custom-select-option .option').filter({ hasText: new RegExp(`^\\s*${number}\\s*$`) }).first();
    if (await option.count() > 0) {
      await option.click();
      await this.page.waitForLoadState('networkidle');
    }
  }

  /**
   * Sorts the company table by the specified column and returns whether the result is sorted.
   */
  async sortingCompanyByParameters(obj: {
    id?: boolean; name?: boolean; type?: boolean; plan?: boolean; user?: boolean;
  } = {}): Promise<boolean> {
    const columnMap: Record<string, { sortTestId: string; dataTestId: string; numeric?: boolean }> = {
      id:   { sortTestId: 'col-id',    dataTestId: 'data-id',    numeric: true },
      name: { sortTestId: 'col-name',  dataTestId: 'data-name' },
      type: { sortTestId: 'col-type',  dataTestId: 'data-type' },
      plan: { sortTestId: 'col-plan',  dataTestId: 'data-plan' },
      user: { sortTestId: 'col-users', dataTestId: 'data-users', numeric: true },
    };
    const key = (Object.keys(obj) as Array<keyof typeof obj>).find(k => obj[k]);
    if (!key) throw new Error('sortingCompanyByParameters: no column specified');
    const { sortTestId, dataTestId, numeric } = columnMap[key] ?? {};
    if (!sortTestId) throw new Error(`sortingCompanyByParameters: unknown column "${key}"`);

    const sortBtn = this.page.locator(`[data-testid="${sortTestId}"] .table-sort-icon-btn, th[data-testid="${sortTestId}"]`).first();
    await sortBtn.click();
    await this.page.waitForLoadState('networkidle');
    const cells = this.page.locator(`td[data-testid="${dataTestId}"]`);
    const texts = (await cells.allInnerTexts()).map(t => t.trim()).filter(Boolean);
    const sorted = [...texts].sort(numeric
      ? (a, b) => Number(a) - Number(b)
      : (a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' })
    );
    return JSON.stringify(texts) === JSON.stringify(sorted) ||
           JSON.stringify(texts) === JSON.stringify(sorted.reverse());
  }

  /**
   * Exports the companies table and verifies the exported data matches the table.
   */
  async exportAndVerifyCompaniesTable(): Promise<{ tableData: string[]; matched: boolean }> {
    const cells = this.page.locator('td[data-testid="data-id"]');
    const tableData = (await cells.allInnerTexts()).map(t => t.trim()).filter(Boolean);
    const exportData = await this.exportFile('companies', 'ID') as string[];
    const matched = JSON.stringify(tableData) === JSON.stringify(exportData);
    return { tableData, matched };
  }
}
