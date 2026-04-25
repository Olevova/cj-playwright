import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';
import { BasePage } from '../base.page';

export class NotificationsPage extends BasePage {
  private readonly notificationsBtn: Locator;
  private readonly notificationsListWrapper: Locator;
  private readonly notificationItems: Locator;
  private readonly notificationDotsBtn: Locator;
  private readonly notificationSettingsItem: Locator;
  private readonly notificationModal: Locator;
  private readonly notificationElements: Locator;
  private readonly notificationCheckboxes: Locator;
  private readonly profileUserBtn: Locator;
  private readonly profileLink: Locator;
  private readonly notificationSettingsBtn: Locator;
  private readonly closePopupBtn: Locator;
  private readonly notificationSaveBtn: Locator;

  constructor(page: Page) {
    super(page);
    this.notificationsBtn        = page.getByTestId('notifications-btn').or(page.locator('.notifications-btn')).first();
    this.notificationsListWrapper = page.getByTestId('notifications-list').or(page.locator('.notifications-list-wrapper'));
    this.notificationItems       = page.getByTestId('notification-item').or(page.locator('.notification-item'));
    this.notificationDotsBtn     = page.getByTestId('notifications-dots-btn').or(page.locator('.notifications-dots-btn')).first();
    this.notificationSettingsItem = page.getByTestId('notifications-settings-item').or(page.locator('.notifications-settings-item')).first();
    this.notificationModal       = page.getByTestId('notification-modal').or(page.locator('.notification-modal'));
    this.notificationElements    = page.getByTestId('notification-element').or(page.locator('.notification-setting-item'));
    this.notificationCheckboxes  = page.getByTestId('notification-checkbox').or(page.locator('.notification-toggle input[type="checkbox"]'));
    this.profileUserBtn          = page.locator('#profileUserBtn, .profile-user-btn').first();
    this.profileLink             = page.getByRole('link', { name: /profile/i }).first();
    this.notificationSettingsBtn = page.getByTestId('notification-btn').or(page.locator('.notification-btn')).first();
    this.closePopupBtn           = page.getByTestId('close-popup-btn').or(page.locator('.close-popup-btn')).first();
    this.notificationSaveBtn     = page.locator('#btnSave').first();
  }

  /**
   * Converts notification time string to seconds.
   */
  lastNotificationInSeconds(timeStr: string): number {
    const parts = timeStr.trim().split(/\s+/);
    const value = Number(parts[0]);
    const unit  = parts[1];
    if (unit === 'seconds') return value;
    if (unit === 'minutes') return value * 60;
    throw new Error(`Unrecognized time unit: "${unit}"`);
  }

  /** Opens the notification list from the bell icon. */
  async goToNotificationList(): Promise<void> {
    await this.notificationsBtn.click();
    await this.notificationsListWrapper.waitFor({ state: 'visible' });
  }

  /**
   * Finds and clicks a notification in the bell menu by partial text match.
   */
  async findNotificationInBellMenuAndClick(notificationText: string): Promise<void> {
    await this.notificationItems.first().waitFor({ state: 'visible' });
    const items = await this.notificationItems.all();
    for (const item of items) {
      const text = await item.innerText();
      if (text.includes(notificationText)) {
        await item.click();
        return;
      }
    }
    throw new Error(`Notification with text "${notificationText}" not found`);
  }

  /**
   * Verifies the last notification matches the expected text and was received < 60 seconds ago.
   */
  async checkLastNotification(notificationText: string): Promise<void> {
    await this.notificationItems.first().waitFor({ state: 'visible' });
    const firstItem     = this.notificationItems.first();
    const idEl          = firstItem.locator('[data-testid="public-id"], .notification-id');
    const timeEl        = firstItem.locator('[data-testid="notification-time"], .notification-time');
    const idText        = (await idEl.innerText()).trim();
    const timeText      = (await timeEl.innerText()).trim();
    const seconds       = this.lastNotificationInSeconds(timeText);

    if (seconds >= 60 || idText !== notificationText) {
      throw new Error(`Notification check failed: id="${idText}", time="${timeText}"`);
    }
  }

  /** Navigates to the notifications settings via user profile. */
  async goToNotificationUserMenu(clickNotificationBtn = true): Promise<void> {
    await this.profileUserBtn.click();
    await this.profileLink.click();
    if (clickNotificationBtn) {
      await this.notificationSettingsBtn.click();
      await this.notificationModal.waitFor({ state: 'visible' });
    }
  }

  /** Opens notification settings from the bell icon menu. */
  async goToNotificationFromNotificationWindow(clickNotificationBtn = true): Promise<void> {
    await this.notificationsBtn.click();
    if (clickNotificationBtn) {
      await this.notificationDotsBtn.click();
      await this.notificationSettingsItem.click();
      await this.notificationModal.waitFor({ state: 'visible' });
    }
  }

  /**
   * Returns all notification toggle states as array of {label: checked} objects.
   */
  async checkOnNotification(): Promise<Record<string, string | null>[]> {
    await this.notificationElements.first().waitFor({ state: 'visible' });
    const items   = await this.notificationElements.all();
    const results: Record<string, string | null>[] = [];
    for (const item of items) {
      const text = (await item.innerText()).split('\n')[0]?.trim();
      if (!text) continue;
      const checkbox = item.locator('input[type="checkbox"]');
      const checked  = await checkbox.getAttribute('checked');
      results.push({ [text]: checked });
    }
    return results;
  }

  /**
   * Toggles a notification switch by name. Optionally saves.
   */
  async notificationToggle(name: string, saveChanging = false): Promise<void> {
    await this.notificationElements.first().waitFor({ state: 'visible' });
    const items = await this.notificationElements.all();
    for (const item of items) {
      const title = await item.innerText();
      if (title.includes(name)) {
        await item.locator('input[type="checkbox"]').click();
        if (saveChanging) {
          await this.notificationSaveBtn.click();
          await this.waitForSuccess();
        }
        return;
      }
    }
    throw new Error(`Notification setting "${name}" not found`);
  }

  /** Validates all switchers are ON (checked). */
  async checkAllSwitcherOn(switchersArray: Record<string, string | null>[]): Promise<void> {
    const off = switchersArray.filter(item => Object.values(item).some(v => v !== 'true'));
    if (off.length > 0) throw new Error('Some notifications are off');
  }

  /** Validates exactly N switchers are OFF. */
  async checkNumberSwitcherOn(switchersArray: Record<string, string | null>[], number: number): Promise<void> {
    const off = switchersArray.filter(item => Object.values(item).some(v => v !== 'true'));
    if (off.length !== number) throw new Error(`Expected ${number} notifications off, got ${off.length}`);
  }

  /** Closes the notification popup. */
  async closeNotificationPopUp(): Promise<void> {
    await this.closePopupBtn.click();
  }
}
