import type { Page, Locator } from 'playwright';
import { BasePage } from '../base.page';

export class CreateCustomStatusPage extends BasePage {
  private readonly statusForm: Locator;
  private readonly addStatusBtn: Locator;
  private readonly statusNewItems: Locator;
  private readonly statusInputs: Locator;
  private readonly colorBoxBtns: Locator;
  private readonly colorList: Locator;
  private readonly colorOptions: Locator;
  private readonly saveStatusBtn: Locator;
  private readonly statusItems: Locator;
  private readonly statusNames: Locator;
  private readonly statusDeleteBtns: Locator;
  private readonly confirmDeleteBtn: Locator;

  constructor(page: Page) {
    super(page);
    this.statusForm      = page.locator('.status-form, [data-testid="status-form"]');
    this.addStatusBtn    = page.locator('[data-testid="add-status-btn"], .add-status-btn, #btnAddArea').first();
    this.statusNewItems  = page.locator('.status-new-item, [data-testid="status-new-item"]');
    this.statusInputs    = page.locator('.status-input, [data-testid="status-input"]');
    this.colorBoxBtns    = page.locator('.status-color-box, [data-testid="color-box"]');
    this.colorList       = page.locator('.status-color-list, [data-testid="color-list"]');
    this.colorOptions    = page.locator('.status-custom-color, [data-testid="color-option"]');
    this.saveStatusBtn   = page.locator('#btnSave, [data-testid="save-status-btn"]').first();
    this.statusItems     = page.locator('.status-item, [data-testid="status-item"]');
    this.statusNames     = page.locator('.status-item__name, [data-testid="status-name"]');
    this.statusDeleteBtns = page.locator('[data-testid="delete-status-btn"], .delete-status-btn');
    this.confirmDeleteBtn  = page.locator('.btn-delete, [data-testid="confirm-delete-btn"]');
  }

  /**
   * Creates a custom status with a given name and color index.
   * @param name - Status name
   * @param colorIndex - 1-based color index
   * @returns The CSS style string of the selected color
   */
  async createCustomStatus(name: string, colorIndex = 1): Promise<string> {
    await this.statusForm.waitFor({ state: 'visible' });
    await this.addStatusBtn.click();

    // Find the new (empty) status input and fill it
    const inputs = await this.statusInputs.all();
    let checkColor = '';

    for (const inputEl of inputs) {
      const val = await inputEl.inputValue();
      if (!val) {
        await inputEl.fill(name);

        // Click color picker for this row
        const colorBox = inputEl.locator('xpath=ancestor::*[contains(@class,"status")]').locator('.status-color-box, [data-testid="color-box"]').first();
        await colorBox.click();
        await this.colorList.waitFor({ state: 'visible' });

        const colors = await this.colorOptions.all();
        if (colors.length > colorIndex) {
          await colors[colorIndex].click();
          checkColor = (await colors[colorIndex].getAttribute('style')) ?? '';
        } else if (colors.length > 0) {
          await colors[0].click();
          checkColor = (await colors[0].getAttribute('style')) ?? '';
        }
        break;
      }
    }

    await this.saveStatusBtn.click();
    await this.waitForSuccess();
    return checkColor;
  }

  /**
   * Deletes a custom status by name.
   */
  async deleteCustomStatus(statusName: string, confirm = true): Promise<void> {
    const item = this.statusItems.filter({ hasText: statusName });
    await item.locator('[data-testid="delete-status-btn"], .delete-status-btn').click();
    if (confirm) {
      await this.modal.waitFor({ state: 'visible' });
      await this.confirmDeleteBtn.click();
      await this.waitForSuccess();
    }
  }

  /** Returns all custom status names. */
  async getAllStatusNames(): Promise<string[]> {
    return this.statusNames.allInnerTexts();
  }

  /** Verifies a status exists. */
  async checkStatusCreated(statusName: string): Promise<void> {
    await this.checkItemCreated(this.statusNames, statusName);
  }

  /** Verifies a status was deleted. */
  async checkStatusDeleted(statusName: string): Promise<void> {
    await this.checkItemDeleted(this.statusNames, statusName);
  }
}
