 
import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';
import { AreaPopupBase } from './area-popup.base';

export class AreaWeightSettingsPage extends AreaPopupBase {
  // ── Weight settings locators ──────────────────────────────────────────────
  private readonly weightSettingsForm: Locator;
  private readonly weightResetBtn: Locator;
  private readonly weightRoomSelect: Locator;
  private readonly weightAreaRow: Locator;
  private readonly weightAreaItem: Locator;
  private readonly weightConfirmBtn: Locator;
  private readonly weightSettingsSaveBtn: Locator;
  private readonly closeBtnInPopup: Locator;

  constructor(page: Page) {
    super(page);
    this.weightSettingsForm    = page.locator('app-area-weight-settings-form');
    this.weightResetBtn        = page.locator('#btnResetChangesConfirm');
    this.weightRoomSelect      = page.locator("app-custom-select[placeholder='Name']");
    this.weightAreaRow         = page.locator('.area-row');
    this.weightAreaItem        = page.locator('.option .area-weight-option');
    this.weightConfirmBtn      = page.locator('#btnInviteConfirm');
    this.weightSettingsSaveBtn = page.locator('#btnInvite');
    this.closeBtnInPopup       = page.locator('#btnClose');
  }

  // ── Public methods ────────────────────────────────────────────────────────

  /** Opens the Area / Floor / Unit / Room Weight Settings popup from the three-dots menu. */
  async openAreaWeightSettings(
    options: { close?: boolean; cancel?: boolean; area?: string } = {}
  ): Promise<void> {
    const { close = false, cancel = false, area = 'Area' } = options;
    await this.openThreeDotsMenuInTab(`${area} Weight Settings`);
    await expect(this.weightSettingsForm).toBeVisible();
    if (cancel) await this.cancelBtn.click();
    if (close)  await this.closeBtnInPopup.click();
  }

  /** Finds the given area row and changes its weight via the dropdown. */
  async changeAreaWeightInAreaWeightSettings(area: string, weight: string): Promise<void> {
    await expect(this.weightAreaRow.first()).toBeVisible();
    const targetRow = this.weightAreaRow.filter({ has: this.page.locator('.area-name-box', { hasText: area }) });
    await expect(targetRow).toBeVisible();
    await targetRow.locator('app-custom-select .area-weight-option').click();
    await expect(this.weightAreaItem.first()).toBeVisible();
    const targetItem = this.weightAreaItem.filter({ hasText: new RegExp(`^${weight}$`, 'i') });
    await expect(targetItem.first()).toBeVisible();
    await targetItem.first().click();
    await expect(this.weightResetBtn).not.toBeDisabled();
  }

  /** Selects a room, changes area weight, and optionally saves or resets. */
  async selectRoomAndChangeWeightInAreaWeightSettings(options: {
    room?: string;
    area?: string;
    weight?: string;
    save?: boolean;
    reset?: boolean;
    confirmSave?: boolean;
  } = {}): Promise<void> {
    const {
      room, area, weight,
      save = false, reset = false, confirmSave = true,
    } = options;
    if (room) {
      await this.weightRoomSelect.click();
      await expect(this.page.locator('app-custom-select-option .option').first()).toBeVisible();
      await this.page
        .locator('app-custom-select-option .option')
        .filter({ hasText: room })
        .click();
      await expect(this.weightSettingsSaveBtn).not.toBeDisabled();
    }
    if (area && weight) {
      await this.changeAreaWeightInAreaWeightSettings(area, weight);
    }
    if (save) {
      await this.weightSettingsSaveBtn.click();
      await expect(this.weightConfirmBtn).toBeVisible();
      if (confirmSave) {
        await expect(this.weightConfirmBtn).not.toBeDisabled();
        await this.weightConfirmBtn.click();
        await this.waitForSuccess();
      }
    }
    if (reset) {
      await this.weightResetBtn.click();
      await expect(this.weightResetBtn).toBeDisabled();
    }
  }
}
