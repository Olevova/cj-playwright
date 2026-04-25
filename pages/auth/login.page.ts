import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';
import { BasePage } from '../base.page';
import config from '../../utils/config';

export class LoginPage extends BasePage {
  private readonly emailInput: Locator;
  private readonly passwordInput: Locator;
  private readonly submitBtn: Locator;
  private readonly forgotPasswordBtn: Locator;
  private readonly currentPasswordInput: Locator;
  private readonly newPasswordInput: Locator;
  private readonly confirmPasswordInput: Locator;
  private readonly profileUserBtn: Locator;
  private readonly profileLink: Locator;
  private readonly logoutBtn: Locator;
  private readonly changePasswordBtn: Locator;
  private readonly saveForFutureCheckbox: Locator;
  private readonly authForm: Locator;
  private readonly cancelLink: Locator;
  private readonly forgotPasswordSubmitBtn: Locator;
  private readonly forgotPasswordCancelLink: Locator;
  private readonly forgotPasswordErrorText: Locator;

  constructor(page: Page) {
    super(page);
    this.emailInput               = page.locator('#email');
    this.passwordInput            = page.locator('#password');
    this.submitBtn                = page.getByRole('button', { name: /Log in/i });
    this.forgotPasswordBtn        = page.locator('#linkForgotPassword, #forgotPassword');
    this.currentPasswordInput     = page.locator('#currentPassword');
    this.newPasswordInput         = page.locator('#newPassword');
    this.confirmPasswordInput     = page.locator('#confirmPassword');
    this.profileUserBtn           = page.locator('#profileUserBtn');
    this.profileLink              = page.getByRole('link', { name: /profile/i });
    this.logoutBtn                = page.locator('#btnLogout');
    this.changePasswordBtn        = page.locator('.change-password-btn');
    this.saveForFutureCheckbox    = page.getByText('Save for future authorizations');
    this.authForm                 = page.locator('app-auth-form, .auth-form');
    this.cancelLink               = page.locator('#cancelLink, .cancel-link');
    this.forgotPasswordSubmitBtn  = page.locator('#btn-submit');
    this.forgotPasswordCancelLink = page.locator('#auth-cancel, #linkCancel');
    this.forgotPasswordErrorText  = page.locator('#emailError');
  }

  /**
   * Fills the email and password fields and clicks Sign In.
   */
  async userLogIn(email: string, password: string, options: string | { urlForCheck?: string; saveForFuture?: boolean } = {}): Promise<void> {
    const opts = typeof options === 'string' ? { urlForCheck: options } : options;
    const { urlForCheck, saveForFuture = false } = opts;
    await this.page.goto(config.urlLoginPage);
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    if (saveForFuture) {
      await this.saveForFutureCheckbox.check();
    }
    await this.submitBtn.click();
    if (urlForCheck) {
      await this.page.waitForURL(url => url.href.includes(urlForCheck));
    } else {
      await this.page.waitForURL(url => !url.href.includes('/login'));
    }
  }

  /**
   * Fills the email field only.
   */
  async fillEmailInput(email: string): Promise<void> {
    await this.emailInput.fill(email);
    await expect(this.emailInput).toHaveValue(email);
  }

  /**
   * Fills the password field only.
   */
  async fillPasswordInput(password: string): Promise<void> {
    await this.passwordInput.fill(password);
    await expect(this.passwordInput).toHaveValue(password);
  }

  /**
   * Clicks the submit button and waits for the URL to contain the expected fragment.
   */
  async login(urlForCheck: string): Promise<void> {
    await this.submitBtn.click();
    await this.page.waitForURL(new RegExp(urlForCheck));
  }

  /**
   * Navigates to the forgot-password page from the login page.
   */
  async openForgotPasswordPage(): Promise<void> {
    await this.page.goto(config.urlLoginPage);
    await this.forgotPasswordBtn.click();
    await this.page.waitForURL(url => url.href.includes('/forgot-password') || url.href.includes('/login'));
  }

  /**
   * Fills email and submits the forgot-password request.
   */
  async submitForgotPasswordRequest(email: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.forgotPasswordSubmitBtn.click();
  }

  /**
   * Cancels the forgot-password flow.
   */
  async cancelForgotPassword(): Promise<void> {
    await this.forgotPasswordCancelLink.click();
  }

  /**
   * Assert that the inline form error is visible and matches expected text.
   */
  async expectForgotPasswordFormError(expectedText?: string): Promise<void> {
    await expect(this.forgotPasswordErrorText).toBeVisible();
    if (expectedText) {
      await expect(this.forgotPasswordErrorText).toHaveText(expectedText);
    }
  }

  /**
   * Checks "Save for future" checkbox.
   */
  async checkSaveForFuture(): Promise<void> {
    await this.saveForFutureCheckbox.check();
  }

  /**
   * Opens the user profile menu.
   */
  async openUserMenu(): Promise<void> {
    await this.profileUserBtn.click();
    await expect(this.profileLink).toBeVisible();
  }

  /**
   * Navigates to the user profile page.
   */
  async goToUserProfile(): Promise<void> {
    await this.openUserMenu();
    await this.profileLink.click();
  }

  /**
   * Logs the current user out.
   */
  async userLogOut(urlLogin: string): Promise<void> {
    await this.logoutBtn.click();
    await this.page.waitForURL(new RegExp(urlLogin));
  }

  /**
   * Changes the password for the currently logged-in user.
   */
  async changePasswordOwnUser(
    oldPassword: string,
    newPassword: string,
    notificationWait = true
  ): Promise<void> {
    await this.changePasswordBtn.click();
    await expect(this.modal).toBeVisible();
    await this.currentPasswordInput.fill(oldPassword);
    await this.newPasswordInput.fill(newPassword);
    await this.confirmPasswordInput.fill(newPassword);
    await this.saveBtn.click();
    if (notificationWait) await this.waitForSuccess();
  }

  /**
   * Toggles the password visibility for the specified input field and verifies the toggle.
   * @param field - which password field: 'current' | 'new' | 'confirm'
   */
  async togglePasswordInput(field: 'current' | 'new' | 'confirm' = 'current'): Promise<void> {
    const inputMap: Record<string, Locator> = {
      current: this.currentPasswordInput,
      new:     this.newPasswordInput,
      confirm: this.confirmPasswordInput,
    };
    const btnMap: Record<string, string> = {
      current: '#currentPassword ~ button',
      new:     '#newPassword ~ button',
      confirm: '#confirmPassword ~ button',
    };
    const input = inputMap[field];
    const toggleBtn = this.page.locator(btnMap[field]);

    await expect(input).toHaveAttribute('type', 'password');
    await toggleBtn.click();
    await expect(input).toHaveAttribute('type', 'text');
  }
}
