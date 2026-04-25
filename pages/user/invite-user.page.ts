import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';
import { BasePage } from '../base.page';
import { TableComponent } from '../components/table.component';
import { FilterComponent } from '../components/filter.component';
import { exec } from 'child_process';
import config from '../../utils/config';

export class InviteUserPage extends BasePage {
  readonly table: TableComponent;
  readonly filter: FilterComponent;

  private readonly addUserToProjectBtn: Locator;
  private readonly usersDropdown: Locator;
  private readonly roleDropdown: Locator;
  private readonly addBtn: Locator;
  private readonly inviteBtn: Locator;
  private readonly createBtn: Locator;
  private readonly emailInput: Locator;
  private readonly nameInput: Locator;
  private readonly phoneInput: Locator;
  private readonly userTableRows: Locator;
  private readonly userEmailCells: Locator;
  private readonly userNameCells: Locator;
  private readonly userIdCells: Locator;
  private readonly profileUserBtn: Locator;
  private readonly profileLink: Locator;
  private readonly userSystemRoleCells: Locator;
  private readonly userSubRoleCells: Locator;
  private readonly usersLink: Locator;
  private readonly selectUsersForm: Locator;
  private readonly addAllUsersBtn: Locator;
  private readonly selectUserChips: Locator;
  private readonly clearIconBtn: Locator;
  private readonly dotsMenu: Locator;
  private readonly menuDeleteBtn: Locator;
  private readonly confirmDeleteBtn: Locator;
  private readonly editBtn: Locator;
  readonly userEmailError: Locator;
  readonly systemRoleSelect: Locator;
  readonly subRoleSelect: Locator;
  readonly companyName: Locator;

  constructor(page: Page) {
    super(page);
    this.table               = new TableComponent(page);
    this.filter              = new FilterComponent(page);
    this.userEmailError      = page.locator('#userEmailError');
    this.addUserToProjectBtn = page.getByRole('button', { name: /Add Existing User/i }).or(page.locator('.add-user-to-project-btn'));
    this.usersDropdown       = page.locator('app-custom-select[formcontrolname="users"]').first();
    this.roleDropdown        = page.locator('app-custom-select[formcontrolname="userRole"]').first();
    this.addBtn              = page.locator('#btnAddUsers' ).or(page.locator('.add-user-btn')).first();
    this.inviteBtn           = page.getByTestId('invite-btn').or(page.locator('#btnInvite')).first();
    this.createBtn           = page.getByTestId('create-btn').or(page.getByRole('button', { name: 'Invite New User' })).first();
    this.emailInput          = page.getByRole('textbox', { name: 'Email' }).first();
    this.nameInput           = page.getByRole('textbox', { name: 'Name', exact: true }).first();
    this.phoneInput          = page.getByRole('textbox', { name: '(000) 000-' }).first();
    this.userTableRows       = page.locator('li.table-users__row');
    this.userEmailCells      = page.locator('li.user-email .user-email-wrapper');
    this.userNameCells       = page.locator('li.company-name .list-name-wrapper.user-name-wrapper');
    this.userIdCells         = page.locator('li.company-id .list-name-wrapper');
    this.profileUserBtn      = page.locator('#profileUserBtn, .profile-user-btn');
    this.profileLink         = page.getByRole('link', { name: /profile/i });
    this.userSystemRoleCells = page.locator('.item-info-list li:nth-child(3)');
    this.userSubRoleCells    = page.locator('.item-info-list li:nth-child(4)');
    this.usersLink           = page.locator('#linkUsersInProject, #linkUsers').first();
    this.selectUsersForm     = page.getByTestId('select-users-form').or(page.locator('.select-users-form'));
    this.addAllUsersBtn      = page.getByTestId('add-all-users-btn').or(page.locator('.add-all-users-btn'));
    this.selectUserChips     = page.locator('.select-user-chip, .ng-value');
    this.clearIconBtn        = page.locator('.clear-icon-btn, .ng-value-icon');
    this.dotsMenu            = page.locator('#dotsMenu');
    this.menuDeleteBtn       = page.locator('#deleteItem');
    this.confirmDeleteBtn    = page.locator('.btn-delete, [data-testid="confirm-delete-btn"]');
    this.editBtn             = page.locator('#editItem');
    this.systemRoleSelect    = page.locator('app-custom-select[formcontrolname="systemRole"] .preview-container [contenteditable="false"]').last();
    this.subRoleSelect       = page.locator('app-custom-select[formcontrolname="subRole"] .preview-container [contenteditable="false"]').last();
    this.companyName         = page.locator('app-custom-select[formcontrolname="companyId"] .preview-container [contenteditable="false"]').last();
  }

  /**
   * Adds an existing user to a project with a specific role.
   */
  async addExistingUser(user: string, role: string): Promise<void> {
    await this.successNotification.first().waitFor({ state: 'hidden', timeout: 5000 }).catch(() => {});
    await this.addUserToProjectBtn.click();
    await expect(this.modal).toBeVisible();
    // Open users dropdown — options are rendered inside the CDK overlay pane
    await this.usersDropdown.click();
    const overlay = this.page.locator('div.cdk-overlay-pane');
    const userOpts = overlay.locator('.select-dropdown-wrapper:not(.hidden) app-custom-select-option .option');
    await userOpts.first().waitFor({ state: 'visible', timeout: 10000 });
    // Options contain the user email in their text (confirmed by Selenium reference)
    await userOpts.filter({ hasText: user }).first().click();
    await this.page.locator('.multiple-select-value, .ng-value, .select-user-chip').first()
      .waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
    // Open role dropdown and select role via CDK overlay
    await this.roleDropdown.click();
    const roleOpts = overlay.locator('.select-dropdown-wrapper:not(.hidden) app-custom-select-option .sub-role-option-text');
    await roleOpts.first().waitFor({ state: 'visible', timeout: 10000 });
    await roleOpts.filter({ hasText: new RegExp(`^\\s*${role}\\s*$`, 'i') }).first().click();
    await this.addBtn.click();
    await this.waitForSuccess();
  }

  /**
   * Adds all existing users to the project with the given role.
   */
  async addAllExistingUser(role: string, clickBtn = true): Promise<void> {
    await this.addUserToProjectBtn.click();
    await expect(this.modal).toBeVisible();
    await this.selectUsersForm.click();
    await expect(this.addAllUsersBtn).toBeVisible();
    await this.addAllUsersBtn.click();
    await this.selectFromDropdown('Select Role', role);
    if (clickBtn) {
      await this.addBtn.click();
      await this.waitForSuccess();
    }
  }

  /**
   * Navigates to the invite users form and clicks the "Create/Invite" button.
   */
  async goToInviteUsersForm(inCompanyList = false): Promise<void> {
    if (inCompanyList) {
      await this.usersLink.click();
    }
    await expect(this.createBtn).toBeVisible();
    await this.createBtn.click();
    await expect(this.modal).toBeVisible();
  }

  /**
   * Fills the invite user form.
   */
  async fillInviteForm(obj: {
    email?: string;
    systemRole?: string;
    projectRole?: string | false;
    trade?: string | string[];
    company?: string;
    invite?: boolean;
  } = {}): Promise<void> {
    const { email, systemRole, projectRole, trade, company, invite = true } = obj;

    await expect(this.modal).toBeVisible();

    if (email) {
      await this.emailInput.fill(email);
      await expect(this.emailInput).toHaveValue(email);
    }
    if (company)      { await this.selectFromCustomSelect(this.companyName, company); }
    // if (systemRole)   { await this.selectFromDropdown('Select Role', systemRole); }
    // if (projectRole)  {
    //   await this.page.locator('#userSubRole').click();
    //   await this.dropdownOptions
    //     .filter({ hasText: new RegExp(`^\\s*${projectRole}\\s*$`, 'i') })
    //     .click();
    // }
    if (systemRole)  { await this.selectFromCustomSelect(this.systemRoleSelect, systemRole); }
    if (projectRole) { await this.selectFromCustomSelect(this.subRoleSelect, projectRole); }
    if (trade) {
      // await this.page.locator(`app-custom-select [data-placeholder="Select Trades"]`).first().waitFor({ state: 'visible', timeout: 2000 });
      const trades = Array.isArray(trade) ? trade : [trade];
      for (const t of trades) {
        await this.selectFromDropdown('Select Trades', t);
      }
    }
    if (invite) {
      await this.clickInviteUserBtn();
      // Check for success notification first (invite may succeed before modal closes)
      const notified = await this.successNotification
        .waitFor({ state: 'visible', timeout: 30000 })
        .then(() => true)
        .catch(() => false);
      const closed = notified || await this.modal
        .waitFor({ state: 'hidden', timeout: 5000 })
        .then(() => true)
        .catch(() => false);
      if (!closed) {
        // Invite failed (e.g. user already exists in the company) — close modal
        await this.modal
          .getByRole('button', { name: /cancel/i })
          .first()
          .click();
        await this.modal.waitFor({ state: 'hidden' });
        // Add the existing company user to the project instead
        if (email && projectRole) {
          const alreadyInProject = await this.userEmailCells
            .filter({ hasText: email })
            .isVisible()
            .catch(() => false);
          if (!alreadyInProject) {
            await this.addExistingUser(email, projectRole as string);
          }
        }
      }
    }
  }

  /** Clicks the Invite button in the form. */
  async clickInviteUserBtn(): Promise<void> {
    await this.inviteBtn.click();
  }

  /** Verifies a new user appears in the list after invitation. */
  async checkCreateNewUser(email: string | false, name: string | false = false): Promise<void> {
    // Success notification is shown for new invites; absent when user already existed
    await this.successNotification.waitFor({ state: 'visible', timeout: 3000 }).catch(() => {});
    if (email) {
      await this.checkItemCreated(this.userEmailCells, email);
    }
    if (name) {
      await this.checkItemCreated(this.userNameCells, name);
    }
  }

  /** Navigates to the user list. */
  async goToUserList(systemRole?: string): Promise<void> {
    if (systemRole) {
      // Navigate to the company Users section via sidebar, then to project users link
      const companySidebarUsers = this.page.locator('app-sidebar').getByRole('link', { name: /users/i });
      if (await companySidebarUsers.count() > 0) {
        await companySidebarUsers.first().click();
      }
      await this.usersLink.click();
    } else {
      // Navigate directly to the global SA users page regardless of current page context
      await this.page.goto(config.usersPage);
      await this.page.waitForLoadState('networkidle');
    }
    await expect(this.userTableRows.first()).toBeVisible();
    await this.table.ensurePaginationSize('100');
  }

  /**
   * Finds and opens the row actions menu for a user by email.
   * @param _url - Ignored (Selenium compat: used to wait for URL, Playwright auto-waits).
   */
  async findUser(userEmail: string, _url?: string, openUserPopUp:boolean = false): Promise<void> {
    const row = this.userTableRows.filter({ hasText: userEmail });
    await row.locator('#dotsMenu').click();
    if(openUserPopUp) {
      await row.locator('#editItem').click();
    }
  }

  /** Removes user and confirms deletion. */
  async removefindUser(confirm = true): Promise<void> {
    const menu = this.page.locator('#dotsMenu[editmenuopen]');
    await expect(menu).toBeVisible();
    await menu.locator('#deleteItem').click();
    if (confirm) {
      await this.confirmDeleteBtn.click();
    }
  }

  /** Verifies user is removed. */
  async checkUserRemoved(email: string, notification = true): Promise<void> {
    if (notification) await this.waitForSuccess();
    await this.checkItemDeleted(this.userEmailCells, email);
  }

  /**
   * Unselects a user chip from the invite form.
   * If user is provided, removes that specific chip; otherwise removes the first one.
   */
  async unselectUser(user: string | false = false): Promise<void> {
    const chips = this.selectUserChips;
    const countBefore = await chips.count();
    if (user) {
      const chip = chips.filter({ hasText: new RegExp(user, 'i') }).first();
      await chip.locator('.clear-icon-btn, .ng-value-icon').click();
    } else {
      await chips.first().locator('.clear-icon-btn, .ng-value-icon').click();
    }
    await expect(chips).toHaveCount(countBefore - 1);
  }

  /** Removes a user from a project via the users tab. */
  async removeUserFromProject(user: string): Promise<void> {
    const row = this.userTableRows.filter({ hasText: user });
    await row.locator('#dotsMenu').click();
    await this.menuDeleteBtn.click();
    await expect(this.modalNarrow).toBeVisible();
    await this.confirmDeleteBtn.click();
    await this.waitForSuccess();
  }

  /** Asserts that the Delete option is absent in the dots menu for a given user row. */
  async assertDeleteNotAvailableForUser(user: string): Promise<void> {
    const row = this.userTableRows.filter({ hasText: user });
    await row.locator('li.dots-actions').click();
    await expect(row.locator('#deleteItem')).toHaveCount(0);
  }

  /**
   * Returns user ID for a given email.
   */
  async getUserId(email: string): Promise<string | false> {
    const allEmails = await this.page.locator('li.user-email .user-email-wrapper').allInnerTexts();
    console.log(`[getUserId] Looking for: "${email}". Found emails:`, allEmails.map(e => e.trim()));
    const escaped = email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const row = this.userTableRows.filter({ has: this.page.locator('li.user-email .user-email-wrapper', { hasText: new RegExp(`^\\s*${escaped}\\s*$`) }) });
    if (await row.count() === 0) return false;
    const idCell = row.first().locator('li.company-id .list-name-wrapper');
    await idCell.waitFor({ state: 'visible' });
    return (await idCell.innerText()).trim();
  }

  /**
   * Verifies a user's role and sub-role in the table.
   */
  async checkUserRoleAndSubRole(params: {
    email: string;
    role?: string;
    subrole?: string;
  }): Promise<{ email: string; role?: string; subrole?: string }> {
    const { email, role, subrole } = params;
    const rows = await this.userTableRows.all();
    for (const row of rows) {
      const emailText = (await row.locator('li.user-email .user-email-wrapper').innerText()).trim();
      if (emailText.toLowerCase() === email.toLowerCase()) {
        if (role) {
          const roleSpan = row.locator('li.user-role-wrapper .table-users__role').first();
          await expect(roleSpan).toHaveText(new RegExp(role, 'i'));
        }
        if (subrole) {
          const subroleSpan = row.locator('li.user-role-wrapper .table-users__role').nth(1);
          await expect(subroleSpan).toHaveText(new RegExp(subrole, 'i'));
        }
      }
    }
    return { email, role, subrole };
  }

  /**
   * Filters users by system role and/or board role via the filter form.
   */
  async filterUserProjectOrBoard(systemRole: string | false, subRole?: string | false): Promise<void> {
    await this.filter.openFilterPanel();
     if (systemRole)  { await this.selectFromCustomSelect(this.systemRoleSelect, systemRole); }
     if (subRole)     { await this.selectFromCustomSelect(this.subRoleSelect, subRole); }
     // if (systemRole) { await this.selectFromDropdown('Select Role', systemRole); }
    // if (boardRole)  { await this.roleDropdown.click();
    // await this.page.locator('.cdk-overlay-pane').locator('.option').filter({ hasText: new RegExp(`^\\s*${boardRole}\\s*$`, 'i') }).click(); }
    // await this.filter.closeFilterPanel();
  }

  /**
   * Navigates to a user profile by clicking their ID or name.
   */
  async openUserByClick(id: string | false, name: string | false): Promise<boolean> {
    if (id) {
      await this.findAndClickInList(id, this.userIdCells);
    } else if (name) {
      await this.findAndClickInList(name, this.userNameCells);
    }
    await this.page.waitForURL(/profile|users\//);
    return true;
  }

  /** Opens the user edit form from their profile. */
  async openUserForm(): Promise<void> {
    await this.profileUserBtn.click();
    await this.profileLink.click();
    await this.editBtn.click();
  }

  /**
   * Updates user details and saves.
   */
  async updateAndCheck(params: {
    user?: string | true;
    phone?: string | false;
    email?: string | false;
    systemRole?: string | false;
    projectRole?: string | false;
    notCheck?: boolean;
    closeForm?: boolean;
  } = {}): Promise<void> {
    const { user, phone = false, email = false, systemRole = false, projectRole = false, notCheck = false } = params;

    if (user && typeof user === 'string') {
      await this.nameInput.fill(user);
    }
    if (phone) { await this.phoneInput.fill(phone); }
    if (email) { await this.emailInput.fill(email); }
    if (systemRole)  { await this.selectFromCustomSelect(this.systemRoleSelect, systemRole); }
     if (projectRole)     { await this.selectFromCustomSelect(this.subRoleSelect, projectRole); }
    // if (systemRole) { await this.selectFromDropdown('Select Role', systemRole); }
    // if (projectRole) { await this.selectFromDropdown('Select Sub Role', projectRole); }

    await this.saveBtn.click();
    if (!notCheck) await this.waitForSuccess();
  }

  /**
   * Returns the user ID for a given email.
   * Alias for getUserId() — Selenium compat.
   */
  async returnUserId(email: string): Promise<string> {
    const id = await this.getUserId(email);
    if (!id) throw new Error(`User with email "${email}" not found`);
    return id;
  }

  /**
   * Navigates to a named sidebar/dashboard tab.
   * Selenium compat — wraps goToTab().
   */
  async goToDashboardTab(tabName: string): Promise<void> {
    await this.goToTab(tabName);
  }

  /**
   * Verifies a user was removed from the list.
   * Alias for checkUserRemoved() — Selenium compat.
   * Second param accepts boolean OR a URL string (truthy = wait for notification).
   */
  async checkIfUserRemove(email: string, notification: string | boolean = true): Promise<void> {
    return this.checkUserRemoved(email, !!notification);
  }

  /**
   * Opens the invite user form in a project/board context.
   * Alias for goToInviteUsersForm().
   */
  async openInviteUserFormInProject(): Promise<void> {
    return this.goToInviteUsersForm();
  }

  /**
   * Verifies the filter results — checks that all visible rows match the expected roles.
   * Replaces Selenium chekUserFilterProjectOrBoard().
   */
  async chekUserFilterProjectOrBoard(systemRole?: string, boardRole?: string): Promise<void> {
    await this.userTableRows.first().waitFor({ state: 'attached' });
    const count = await this.userTableRows.count();
    expect(count).toBeGreaterThan(0);
    if (systemRole) {
      await this.checkAllElementsContainText(this.userSystemRoleCells, systemRole);
    }
    if (boardRole) {
      await this.checkAllElementsContainText(this.userSubRoleCells, boardRole);
    }
  }

  /**
   * Clears the active filter by clicking the clear icon.
   * Replaces Selenium clearFilterFormByIcon().
   */
  async clearFilterFormByIcon(): Promise<void> {
    const clearIcon = this.page.locator('.clear-icon, .clear-filter-icon, .close-icon-forCheck').first();
    if (await clearIcon.isVisible()) {
      await clearIcon.click();
    }
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Searches for a user by name, email, or ID.
   * Replaces Selenium searchingUserByNameOrIdOrEmail().
   */
  async searchingUserByNameOrIdOrEmail(options: {
    name?: string;
    email?: string;
    id?: string;
  }): Promise<void> {
    const text = options.name ?? options.email ?? options.id ?? '';
    await this.enterSearchText(text.trim());
    await this.userTableRows.first().waitFor({ state: 'attached' });
    await this.clearSearchInput();
  }

  /**
   * Sorts the users table and verifies the order.
   * Replaces Selenium sortItems().
   */
  async sortItems(
    descending: boolean,
    returnArray: boolean,
    sortBtnCss: string | undefined,
    dataCss: string | undefined,
  ): Promise<boolean | string[]> {
    return super.sortItems(descending, returnArray, sortBtnCss, dataCss);
  }

  /**
   * Removes a user from a project/board via their profile page.
   * Replaces Selenium removeUserFromProjectOrBordFromProfile().
   */
   async removeUserFromProjectOrBordFromProfile(title: string, notification = true): Promise<boolean | void> {
    const rows = this.page.locator('li.table-details__project-row');
    await rows.first().waitFor({ state: 'visible' });

    const count = await rows.count();
    for (let i = 0; i < count; i++) {
      const row = rows.nth(i);
      const titleEl = row.locator('.table-details-projectName, .table-details-projectNumber');
      const text = (await titleEl.first().innerText()).trim();
      if (text === title) {
        const dotsMenu = row.locator('#dotsMenu');
        await dotsMenu.click();
        await dotsMenu.locator('#deleteItem').waitFor({ state: 'visible' });
        await dotsMenu.locator('#deleteItem').click();
        await this.modalNarrow.waitFor({ state: 'visible' });
        await this.confirmDeleteBtn.click();
        if (notification) await this.waitForSuccess();
        return;
      }
    }
    return false;
  }
}
