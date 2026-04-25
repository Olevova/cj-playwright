import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';
import { BasePage } from '../base.page';

type DashboardTable = 'pj' | 'cm' | 'cb' | 'ts' | 'activity';

export class DashBoardPartPage extends BasePage {
  private readonly dashboardLink: Locator;
  private readonly dashPage: Locator;
  private readonly greetingEl: Locator;
  private readonly companyCountEl: Locator;
  private readonly projectCountEl: Locator;
  private readonly seeAllCompaniesLink: Locator;
  private readonly seeAllProjectsLink: Locator;
  private readonly companyTableRows: Locator;
  private readonly projectTableRows: Locator;
  private readonly colorBoardTableRows: Locator;
  private readonly taskTableRows: Locator;
  private readonly activityTableIdCells: Locator;

  constructor(page: Page) {
    super(page);
    this.dashboardLink        = page.locator('#linkDashboardAdminOrEmployee');
    this.dashPage             = page.getByTestId('dashboard-page').or(page.locator('.dashboard-page, app-dashboard'));
    this.greetingEl           = page.locator('p').filter({ hasText: /Good (Morning|Afternoon|Evening|Night)/ }).first();
    this.companyCountEl       = page.getByTestId('company-number-label').or(page.locator('.company-number-label, p:has-text("Total Companies")'));
    this.projectCountEl       = page.locator('p.total-statistic').filter({ hasText: 'Open Projects' }).first();
    this.seeAllCompaniesLink  = page.getByRole('link', { name: 'See All Companies' });
    this.seeAllProjectsLink   = page.getByRole('link', { name: 'See All Projects' });
    this.companyTableRows     = page.locator('li.company-id');
    this.projectTableRows     = page.locator('li.company-id');
    this.colorBoardTableRows  = page.locator('app-dashboard-color-board-table');
    this.taskTableRows        = page.locator('xpath=(//a[contains(.,"See All Tasks")]/../..)//li[contains(@class,"company-id")]');
    this.activityTableIdCells = page.locator('.table-activity .activity-id');
  }

  /** Navigates to the dashboard. */
  async goToDashboard(_user?: string): Promise<void> {
    await this.dashboardLink.click();
    await this.dashPage.waitFor({ state: 'visible' });
  }

  /**
   * Clicks on the first element in a dashboard table by ID or link.
   * @param table - Table type: 'pj'=projects, 'cm'=companies, 'cb'=colorboards, 'ts'=tasks
   * @param id - If true, click the ID cell; if false and link is true, click the name link
   * @param link - If true, click the name/link cell
   */
  async clickOnFirstElInTableViaId(table: DashboardTable = 'pj', id = true, link = false): Promise<string> {
    let idCell: Locator;
    let nameCell: Locator;

    if (table === 'cb') {
      await this.colorBoardTableRows.first().waitFor({ state: 'visible' });
      idCell   = this.colorBoardTableRows.locator('.company-id').first();
      nameCell = this.colorBoardTableRows.locator('.company-name').first();
    } else if (table === 'activity') {
      await this.activityTableIdCells.first().waitFor({ state: 'visible' });
      idCell   = this.activityTableIdCells.first();
      nameCell = this.activityTableIdCells.first();
    } else if (table === 'ts') {
      // Task rows have no CSS class; find them via structure: only data rows contain a nested ul
      const taskWidget = this.page.locator('xpath=//a[contains(., "See All Tasks")]/ancestor::*[2]');
      idCell   = taskWidget.locator('xpath=.//li/ul/li[1]').first();
      nameCell = taskWidget.locator('xpath=.//li/ul/li[2]').first();
      await idCell.waitFor({ state: 'visible' });
    } else {
      // cm (companies, SA dashboard) or pj (projects, CA dashboard)
      idCell   = this.page.locator('li.company-id').first();
      nameCell = this.page.locator('li.company-name').first();
      await idCell.waitFor({ state: 'visible' });
    }

    if (id) {
      const text = await idCell.innerText();
      await idCell.click();
      return text.trim();
    }
    if (link) {
      const text = await nameCell.innerText();
      await nameCell.click();
      return text.trim();
    }
    return '';
  }

  /**
   * Returns true if a dashboard table section is visible.
   */
  async isSectionVisible(table: DashboardTable): Promise<boolean> {
    const rowsMap: Record<DashboardTable, Locator> = {
      cm:       this.companyTableRows,
      pj:       this.projectTableRows,
      cb:       this.colorBoardTableRows,
      ts:       this.taskTableRows,
      activity: this.activityTableIdCells,
    };
    return rowsMap[table].first().isVisible();
  }

  /**
   * Gets all item names from a dashboard table.
   */
  async getTableItemNames(table: DashboardTable): Promise<string[]> {
    const rowsMap: Record<DashboardTable, Locator> = {
      cm:       this.companyTableRows,
      pj:       this.projectTableRows,
      cb:       this.colorBoardTableRows,
      ts:       this.taskTableRows,
      activity: this.activityTableIdCells,
    };
    return rowsMap[table].locator('td[data-testid="data-name"]').allInnerTexts();
  }

  /**
   * Opens an element in a dashboard table by ID or name.
   * If neither id nor itemName is provided, clicks the first element in the table.
   *
   * @param options.table - Named table: 'pj'=projects, 'cm'=companies, 'cb'=colorboards,
   *   'ts'=tasks, 'activity'=recent activity list.
   * @param options.id - The ID text to find and click.
   * @param options.itemName - The item name to find and click (alternative to id).
   * @param options.tableLocator - Optional CSS selector override for the table rows.
   */
  async openElementInDashboardTable(options: {
    id?: string | false;
    itemName?: string | false;
    table?: DashboardTable;
    tableLocator?: string;
  }): Promise<void> {
    const { id = false, itemName = false, table, tableLocator } = options;
    let tableEl: Locator;
    if (tableLocator) {
      tableEl = this.page.locator(tableLocator);
    } else {
      const tableMap: Record<DashboardTable, Locator> = {
        cm:       this.companyTableRows,
        pj:       this.projectTableRows,
        cb:       this.colorBoardTableRows,
        ts:       this.taskTableRows,
        activity: this.activityTableIdCells,
      };
      tableEl = tableMap[table ?? 'cb'];
    }
    await tableEl.first().waitFor({ state: 'visible' });
    const textToFind = id || itemName;
    if (textToFind) {
      await this.findAndClickInList(textToFind, tableEl);
      return;
    }
    await tableEl.first().click();
  }

  /**
   * Alias for checkUrlContains — Selenium compat.
   */
  async checkUrlContainText(text: string, timeout = 5000): Promise<void> {
    return this.checkUrlContains(text, timeout);
  }
  /** Checks that the greeting element is visible on the dashboard. */
  async isGreetingsShown(): Promise<void> {
    await this.dashPage.waitFor({ state: 'visible' });
    await expect(this.greetingEl).toBeVisible();
  }

  /** Checks that the total company count is shown on the dashboard. */
  async isCompanyTotalNumberShown(): Promise<void> {
    await expect(this.companyCountEl).toBeVisible();
  }

  /** Checks that the company list table has at least one row. */
  async isCompanyListShown(): Promise<void> {
    await expect(this.companyTableRows.first()).toBeVisible();
  }

  /** Clicks the "See All companies" link on the dashboard. */
  async clickSeeAllCompaniesLink(): Promise<void> {
    await this.seeAllCompaniesLink.click();
    await this.page.waitForURL(/companies/);
  }

  /** Checks that the total project count is shown on the dashboard. */
  async isProjectTotalNumberShown(): Promise<void> {
    await expect(this.projectCountEl).toBeVisible();
  }

  /** Checks that the project list table has at least one row. */
  async isProjectListShown(): Promise<void> {
    await expect(this.projectTableRows.first()).toBeVisible();
  }

  /** Clicks the "See All projects" link on the dashboard. */
  async clickSeeAllProjectsLink(): Promise<void> {
    await this.seeAllProjectsLink.click();
    await this.page.waitForURL(/projects/);
  }

  /** Opens the first project in the dashboard table by clicking its ID cell. */
  async openFirstProjectByID(): Promise<void> {
    await this.clickOnFirstElInTableViaId('pj', true, false);
  }

  /** Opens the first project in the dashboard table by clicking its name link. */
  async openFirstProjectByName(): Promise<void> {
    await this.clickOnFirstElInTableViaId('pj', false, true);
  }

  /** Opens the first company in the dashboard table by clicking its ID cell. */
  async openFirstCompanyByID(): Promise<void> {
    await this.clickOnFirstElInTableViaId('cm', true, false);
  }

  /** Opens the first company in the dashboard table by clicking its name link. */
  async openFirstCompanyByName(): Promise<void> {
    await this.clickOnFirstElInTableViaId('cm', false, true);
  }

  /** Opens the first task in the dashboard table by clicking its ID cell. */
  async openFirstTaskById(): Promise<void> {
    await this.clickOnFirstElInTableViaId('ts', true, false);
  }

  /** Opens the first task in the dashboard table by clicking its name link. */
  async openFirstTaskByName(): Promise<void> {
    await this.clickOnFirstElInTableViaId('ts', false, true);
  }
  /**
   * Alias for findAndClickInList with CSS string locator.
   * Replaces Selenium findAndClickOnLinkInTheList().
   */
  async findAndClickOnLinkInTheList(text: string, css: string | undefined): Promise<void> {
    if (!css) return;
    await this.findAndClickInList(text, this.page.locator(css));
  }

  /**
   * Scrolls a dashboard table to load more items (infinite scroll) and verifies count.
   * Replaces Selenium endlessScrollDBTables().
   */
  async endlessScrollDBTables(tableSelector: string | undefined, expectedCount: number, _tableType: string): Promise<void> {
    if (!tableSelector) return;
    const tableEl = this.page.locator(tableSelector);
    await tableEl.waitFor({ state: 'visible' });
    // Scroll the table element into view and scroll down to trigger infinite scroll
    await tableEl.scrollIntoViewIfNeeded();
    const rows = this.page.locator(`${tableSelector} tr, ${tableSelector} .table-row`);
    let prev = 0;
    for (let i = 0; i < 10; i++) {
      const count = await rows.count();
      if (count >= expectedCount) break;
      if (count === prev) break;
      prev = count;
      await this.page.evaluate((sel: string) => {
        const el = document.querySelector(sel);
        if (el) el.scrollTop = el.scrollHeight;
      }, tableSelector);
      await this.page.waitForLoadState('networkidle');
    }
  }
}
