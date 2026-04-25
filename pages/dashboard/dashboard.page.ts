import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';
import { BasePage } from '../base.page';

export class DashboardPage extends BasePage {
  private readonly companyNumberLabel:      Locator;
  private readonly companyTable:            Locator;
  private readonly projectIdEl:            Locator;
  private readonly projectTasksLabel:      Locator;
  private readonly sidebarMenu:            Locator;
  private readonly sidebarProjectsTab:     Locator;
  private readonly sidebarColorboardsTab:  Locator;

  constructor(page: Page) {
    super(page);
    this.companyNumberLabel     = page.getByTestId('company-number-label').or(page.locator('.company-number-label'));
    this.companyTable           = page.getByTestId('company-table').or(page.locator('.company-table'));
    this.projectIdEl            = page.getByTestId('project-id').or(page.locator('.project-id'));
    this.projectTasksLabel      = page.getByTestId('project-tasks-label').or(page.locator('.project-tasks-label'));
    this.sidebarMenu            = page.getByTestId('sidebar-menu').or(page.locator('.sidebar-menu'));
    this.sidebarProjectsTab     = page.locator('app-sidebar-tab[title="Projects"] li');
    this.sidebarColorboardsTab  = page.locator('app-sidebar-tab[title="Colorboards"] li');
  }

  /**
   * Returns true if the given locator is visible.
   */
  async isElementVisible(selector: string): Promise<boolean> {
    try {
      return await this.page.locator(selector).isVisible();
    } catch {
      return false;
    }
  }

  /**
   * Checks that the Company section is hidden.
   */
  async checkCompanySectionHidden(): Promise<void> {
    await expect(this.companyTable).toBeHidden();
  }

  /**
   * Checks that the Project section is hidden.
   */
  async checkProjectSectionHidden(): Promise<void> {
    await expect(this.projectIdEl).toBeHidden();
  }

  /**
   * Checks that the total number of tasks is shown.
   */
  async checkMyTasksTotalNumberShown(): Promise<void> {
    await expect(this.projectTasksLabel).not.toBeEmpty();
  }

  /**
   * Navigates to the dashboard tab.
   */
  async goToDashboardTab(): Promise<void> {
    await this.goToTab('Dashboard');
  }

  /**
   * Checks the sidebar menu is open/visible.
   */
  async checkSidebarMenuOpen(): Promise<void> {
    await expect(this.sidebarMenu).toBeVisible();
  }

  /**
   * Checks whether the given sidebar tab is in the "open" state.
   * @param section - 'projects' | 'colorboards'
   */
  async checkSidebarmenuOpen(section: 'projects' | 'colorboards'): Promise<boolean> {
    const tab = section === 'projects'
      ? this.sidebarProjectsTab
      : this.sidebarColorboardsTab;
    await expect(tab).toBeVisible();
    const openAttr = await tab.getAttribute('open');
    return openAttr !== null;
  }
}
