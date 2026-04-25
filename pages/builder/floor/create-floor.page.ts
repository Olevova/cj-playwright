import type { Page, Locator } from 'playwright';
import { BasePage } from '../../base.page';

export class CreateFloorPage extends BasePage {
  private readonly addFloorBtn: Locator;
  private readonly createNewFloorBtn: Locator;
  private readonly floorNameInput: Locator;
  private readonly submitBtn: Locator;
  private readonly floorItems: Locator;
  private readonly floorMenuBtn: Locator;
  private readonly floorDeleteBtn: Locator;
  private readonly floorEditBtn: Locator;
  private readonly confirmDeleteBtn: Locator;
  private readonly duplicateFloorVariantsList: Locator;
  private readonly duplicateFloorVariantItems: Locator;

  constructor(page: Page) {
    super(page);
    this.addFloorBtn                = page.locator('[data-testid="add-floor-btn"], .add-floor-btn, #addFloor').first();
    this.createNewFloorBtn          = page.locator('[data-testid="create-new-floor-btn"], .create-new-floor-btn').first();
    this.floorNameInput             = page.locator('[data-testid="floor-name-input"], [name="floorName"], #floorName').first();
    this.submitBtn                  = page.locator('[data-testid="floor-submit-btn"], #btnSubmit, [type="submit"]').first();
    this.floorItems                 = page.locator('.floor-item, [data-testid="floor-item"]');
    this.floorMenuBtn               = page.locator('.floor-menu-btn, [data-testid="floor-menu-btn"]').first();
    this.floorDeleteBtn             = page.locator('[data-testid="delete-floor-btn"], .delete-floor-btn').first();
    this.floorEditBtn               = page.locator('[data-testid="edit-floor-btn"], .edit-floor-btn').first();
    this.confirmDeleteBtn           = page.locator('.btn-delete, [data-testid="confirm-delete-btn"]');
    this.duplicateFloorVariantsList = page.locator('.duplicate-floor-variants-list');
    this.duplicateFloorVariantItems = page.locator('.duplicate-floor-variants__item');
  }

  /**
   * Creates a new floor with the provided name.
   * Handles both the inline-input form and the "Create New Floor" dropdown menu.
   */
  async createFloor(floor: string): Promise<void> {
    await this.addFloorBtn.click();
    const hasMenu = await this.createNewFloorBtn.isVisible({ timeout: 2000 }).catch(() => false);
    if (hasMenu) {
      await this.createNewFloorBtn.click();
    }
    // Both direct and menu flows end up with an inline input or modal input
    const hasModalInput = await this.floorNameInput.isVisible({ timeout: 2000 }).catch(() => false);
    if (hasModalInput) {
      await this.floorNameInput.fill(floor);
      await this.submitBtn.click();
    } else {
      await this.page.locator('input[type="text"]').last().fill(floor);
      await this.page.getByRole('button', { name: /^add$/i }).first().click();
    }
  }

  /**
   * Verifies a floor was created.
   */
  async checkFloorCreation(floor: string, notification = true): Promise<void> {
    if (notification) await this.waitForSuccess();
    await this.checkItemCreated(this.floorItems, floor);
  }

  /**
   * Deletes a floor by name.
   */
  async deleteFloor(floor: string, confirm = true): Promise<void> {
    await this.page.locator('.cdk-drag .floor-item').first().waitFor({ state: 'visible' });
    const floors = await this.page.locator('.cdk-drag .floor-item').all();
    for (const floorEl of floors) {
      const text = (await floorEl.innerText()).trim();
      if (text === floor) {
        await floorEl.click();
        await floorEl.locator('#menuListFloorOpen').click();
        break;
      }
    }
    await this.page.locator('#deleteFloorBtn').click();
    if (confirm) {
      await this.page.locator('#btnDeleteProject').waitFor({ state: 'visible' });
      await this.page.locator('#btnDeleteProject').click();
      await this.waitForSuccess();
    }
  }

  /**
   * Renames a floor. If oldName is not found but newName already exists, re-saves it
   * (idempotent — handles dirty state from a previous failed run, still fires notification).
   */
  async renameFloor(oldName: string, newName: string, notification = true): Promise<void> {
    await this.page.locator('.cdk-drag .floor-item').first().waitFor({ state: 'visible' });
    const floors = await this.page.locator('.cdk-drag .floor-item').all();
    let found = false;
    for (const floorEl of floors) {
      if ((await floorEl.innerText()).trim() === oldName) {
        await floorEl.click();
        await floorEl.locator('#menuListFloorOpen').click();
        found = true;
        break;
      }
    }
    if (!found) {
      let fallbackFound = false;
      for (const floorEl of floors) {
        if ((await floorEl.innerText()).trim() === newName) {
          await floorEl.click();
          await floorEl.locator('#menuListFloorOpen').click();
          fallbackFound = true;
          break;
        }
      }
      if (!fallbackFound) throw new Error(`Floor "${oldName}" (or "${newName}") not found`);
    }
    await this.page.locator('#editFloorBtn').click();
    await this.page.locator('form.form-edit-floor').waitFor({ state: 'visible' });
    const input = this.page.locator('form.form-edit-floor .input-create-item');
    await input.clear();
    await input.fill(newName);
    await this.page.locator('#saveEditFloorBtn').click();
    if (notification) await this.waitForSuccess();
  }

  /**
   * Returns all floor item texts.
   */
  async getFloorNames(): Promise<string[]> {
    return this.floorItems.allInnerTexts();
  }

  /**
   * Returns the count of floor items.
   */
  async getFloorCount(): Promise<number> {
    return this.floorItems.count();
  }

  /**
   * Verifies a floor was deleted.
   */
  async checkFloorDeleted(floor: string): Promise<void> {
    await this.checkItemDeleted(this.floorItems, floor);
  }

  /**
   * Duplicates a floor. Clicks Add Floor, selects the floor variant to duplicate.
   * @param floor - Floor name to duplicate, or 'default' to duplicate the first available.
   * @returns The duplicated floor title (original name + ' #2').
   */
  async duplicateFloor(floor = 'default'): Promise<string> {
    await this.addFloorBtn.click();
    try {
      await this.duplicateFloorVariantsList.waitFor({ state: 'visible', timeout: 5000 });
    } catch {
      throw new Error('The project has no Floor for duplicate');
    }
    let duplicateTitle: string;
    if (floor === 'default') {
      const firstItemText = (await this.duplicateFloorVariantItems.first().innerText()).trim();
      duplicateTitle = firstItemText + ' #2';
      await this.duplicateFloorVariantItems.first().click();
    } else {
      duplicateTitle = floor + ' #2';
      await this.duplicateFloorVariantItems.filter({ hasText: floor }).first().click();
    }
    await this.waitForSuccess();
    await this.checkItemCreated(this.floorItems, duplicateTitle);
    return duplicateTitle;
  }

  /** Edits a floor name — alias for renameFloor. Notification is handled by the caller. */
  async editFloor(floor: string, newFloor: string, save = true): Promise<void> {
    await this.renameFloor(floor, newFloor, false);
  }

  /** Waits for success notification and checks floor is deleted. */
  async checkDeleteFloor(floor: string): Promise<void> {
    await this.waitForSuccess();
    await this.checkFloorDeleted(floor);
  }

  /**
   * Opens a floor in the builder tab by clicking its item.
   */
  async openFloorInBuilderTab(floor: string): Promise<void> {
    await this.floorItems.first().waitFor({ state: 'visible' });
    await this.floorItems.filter({ hasText: floor }).first().click();
  }
}
