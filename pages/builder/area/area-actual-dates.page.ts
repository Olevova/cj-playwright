import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';
import { BasePage } from '../../base.page';

export class AreaActualDatesPage extends BasePage {
  // ── Actual date locators ──────────────────────────────────────────────────
  private readonly actualDateSection: Locator;
  private readonly actualDateItems: Locator;
  private readonly deleteDateModal: Locator;
  private readonly deleteDateConfirmBtn: Locator;

  constructor(page: Page) {
    super(page);

    this.actualDateSection    = page.locator('app-actual-date');
    this.actualDateItems      = this.actualDateSection.locator('.actual-date');
    this.deleteDateModal      = page.locator('app-deleting-modal-actual-date .modal');
    this.deleteDateConfirmBtn = page.locator('#btnDeleteProject');
  }

  // ── Public methods ────────────────────────────────────────────────────────

  /** Returns the current actual start/end dates from the area popup. */
  async getActualDates(time = 3000): Promise<Array<{
    element: Locator;
    data: string;
    type: 'startDate' | 'endDate';
  }>> {
    await expect(this.actualDateSection).toBeVisible({ timeout: time });
    const dateArray: Array<{ element: Locator; data: string; type: 'startDate' | 'endDate' }> = [];
    const count = await this.actualDateItems.count();
    for (let i = 0; i < count; i++) {
      const item  = this.actualDateItems.nth(i);
      const attr  = await item.locator('app-custom-datepicker').getAttribute('formcontrolname');
      const value = (await item.locator('input.form-input-modal').getAttribute('value') ?? '').trim();
      if (attr === 'startDate') dateArray.push({ element: item, data: value, type: 'startDate' });
      else if (attr === 'endDate') dateArray.push({ element: item, data: value, type: 'endDate' });
    }
    return dateArray;
  }

  /** Deletes actual start/end dates from the area popup with optional confirmation. */
  async deleteActualDateOnPopUp(
    startDate        = true,
    endDate          = true,
    confirmDeletion  = true,
    waitNotification = true
  ): Promise<void> {
    const dateArray     = await this.getActualDates();
    const datesToDelete = dateArray.filter(d => {
      if (startDate && d.type === 'startDate' && d.data !== '-') return true;
      if (endDate   && d.type === 'endDate'   && d.data !== '-') return true;
      return false;
    });
    if (datesToDelete.length === 0) return;
    datesToDelete.sort((a, b) => {
      if (a.type === 'endDate'   && b.type === 'startDate') return -1;
      if (a.type === 'startDate' && b.type === 'endDate')   return  1;
      return 0;
    });
    for (const dateObj of datesToDelete) {
      const deleteBtn = dateObj.element.locator('.trash-icon');
      await expect(deleteBtn).not.toBeDisabled({ timeout: 5000 });
      await deleteBtn.click();
      await expect(this.deleteDateModal).toBeVisible();
      if (confirmDeletion) {
        await expect(this.deleteDateConfirmBtn).toBeVisible({ timeout: 5000 });
        await this.deleteDateConfirmBtn.click();
        await this.deleteDateModal.waitFor({ state: 'detached' });
      }
      if (waitNotification) await this.waitForSuccess();
    }
  }
}
