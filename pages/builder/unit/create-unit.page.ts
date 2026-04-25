import type { Page, Locator } from 'playwright';
import { BasePage } from '../../base.page';

export class CreateUnitPage extends BasePage {
  private readonly unitDragContainers: Locator;
  private readonly floorItems: Locator;
  private readonly unitNameWrappers: Locator;
  private readonly roomListItems: Locator;
  private readonly floorDuplicateItems: Locator;
  private readonly duplicateUnitVariants: Locator;
  private readonly addUnitBtn: Locator;
  private readonly unitNameInput: Locator;
  private readonly submitBtn: Locator;
  private readonly unitItems: Locator;
  private readonly unitTitles: Locator;
  private readonly unitMenuBtn: Locator;
  private readonly unitDeleteBtn: Locator;
  private readonly unitEditBtn: Locator;
  private readonly unitDuplicateBtn: Locator;
  private readonly confirmDeleteBtn: Locator;

  // State collected during duplication
  duplicateUnitName = '';
  duplicateUnitRoomsNumber = 0;
  firstFloorName = '';
  secondFloorName = '';

  constructor(page: Page) {
    super(page);
    this.unitDragContainers   = page.locator('.unit-drag-container, [data-testid="unit-drag-container"]');
    this.floorItems           = page.locator('.floor-item, [data-testid="floor-item"]');
    this.unitNameWrappers     = page.locator('.unit-name-wrapper, [data-testid="unit-name"]');
    this.roomListItems        = page.locator('.rooms-list__item, [data-testid="room-list-item"]');
    this.floorDuplicateItems  = page.locator('.floor-duplicate-item, [data-testid="floor-duplicate-item"]');
    this.duplicateUnitVariants = page.locator('.duplicate-unit-variant, [data-testid="duplicate-unit-variant"]');
    this.addUnitBtn           = page.locator('[data-testid="add-unit-btn"], .add-unit-btn').first();
    this.unitNameInput        = page.locator('[data-testid="unit-name-input"], [name="unitName"], #unitName').first();
    this.submitBtn            = page.locator('[type="submit"], #btnSubmit, #btnSave').first();
    this.unitItems            = page.locator('.unit-item, [data-testid="unit-item"]');
    this.unitTitles           = page.locator('.unit-name-wrapper');
    this.unitMenuBtn          = page.locator('.unit-menu-btn, [data-testid="unit-menu-btn"]').first();
    this.unitDeleteBtn        = page.locator('[data-testid="delete-unit-btn"], .delete-unit-btn').first();
    this.unitEditBtn          = page.locator('[data-testid="edit-unit-btn"], #edit-unit-btn').first();
    this.unitDuplicateBtn     = page.locator('[data-testid="duplicate-unit-btn"], .duplicate-unit-btn').first();
    this.confirmDeleteBtn     = page.locator('.btn-delete, [data-testid="confirm-delete-btn"]');
  }

  /**
   * Collects the initial data of the first unit and floors for duplication.
   */
  async duplicateUnitInformation(): Promise<void> {
    await this.unitDragContainers.first().waitFor({ state: 'visible' });
    const units  = await this.unitDragContainers.all();
    const floors = await this.floorItems.all();

    if (units.length === 0 || floors.length < 2) {
      throw new Error('Insufficient number of Units or floors');
    }

    this.duplicateUnitName = (await units[0].locator('.unit-name-wrapper, [data-testid="unit-name"]').getAttribute('title')) ?? '';
    const rooms = await units[0].locator('.rooms-list__item, [data-testid="room-list-item"]').count();
    this.duplicateUnitRoomsNumber = rooms;
    this.firstFloorName  = (await floors[0].getAttribute('title')) ?? '';
    this.secondFloorName = (await floors[1].getAttribute('title')) ?? '';
    await floors[1].click();
  }

  /**
   * Finds and clicks a duplicate unit by floor name and unit title.
   */
  async findAndClickDuplicate(floorName: string, unitTitle: string): Promise<void> {
    await this.floorDuplicateItems.first().waitFor({ state: 'visible' });
    const duplicates = await this.floorDuplicateItems.all();
    for (const dup of duplicates) {
      const name = (await dup.innerText()).trim();
      if (name === floorName) {
        await dup.click();
        await this.duplicateUnitVariants.first().waitFor({ state: 'visible' });
        const variants = await this.duplicateUnitVariants.all();
        for (const variant of variants) {
          if ((await variant.innerText()).trim() === unitTitle) {
            await variant.click();
            return;
          }
        }
      }
    }
    throw new Error(`Duplicate "${unitTitle}" in floor "${floorName}" not found`);
  }

  /**
   * Creates a unit (opens form, fills name, submits).
   */
  async createUnit(name: string, notification = true): Promise<void> {
    await this.addUnitBtn.click();
    // Inline form: plain textbox without data-testid/name/id attributes
    const nameInput = this.unitNameInput.or(this.page.getByRole('textbox').first()).first();
    await nameInput.waitFor({ state: 'visible' });
    await nameInput.fill(name);
    await this.page.getByRole('button', { name: /^add$/i }).click();
    if (notification) await this.waitForSuccess();
  }

  /** Verifies a unit exists. */
  async checkUnitCreated(name: string): Promise<void> {
    await this.checkItemCreated(this.unitTitles, name);
  }

  /** Verifies a unit was deleted. */
  async checkUnitDeleted(name: string): Promise<void> {
    await this.checkItemDeleted(this.unitTitles, name);
  }

  /** Returns all unit titles. */
  async getUnitNames(): Promise<string[]> {
    return this.unitTitles.allInnerTexts();
  }

  /**
   * Deletes a unit via the three-dots menu.
   */
  async deleteUnit(unitName: string, confirm = true): Promise<void> {
    await this.page.locator('.unit-name-with-btn-wrapper').first().waitFor({ state: 'visible' });
    const units = await this.page.locator('.unit-name-with-btn-wrapper').all();
    for (const unitEl of units) {
      const text = (await unitEl.locator('.unit-name-wrapper p').innerText()).trim();
      if (text === unitName) {
        await unitEl.locator('#menuListAddRoomOpen').click();
        break;
      }
    }
    await this.page.locator('#deleteUnitBtn').click();
    if (confirm) {
      await this.modal.waitFor({ state: 'visible' });
      await this.confirmDeleteBtn.click();
      await this.waitForSuccess();
    }
  }

  /** Edits a unit name via the three-dots menu. */
  async editUnit(unitName: string, newName: string): Promise<void> {
    await this.page.locator('.unit-name-with-btn-wrapper').first().waitFor({ state: 'visible' });
    const units = await this.page.locator('.unit-name-with-btn-wrapper').all();
    for (const unitEl of units) {
      const text = (await unitEl.locator('.unit-name-wrapper p').innerText()).trim();
      if (text === unitName) {
        await unitEl.locator('#menuListAddRoomOpen').click();
        break;
      }
    }
    await this.page.locator('#editUnitBtn').click();
    await this.page.locator('.form-create-unit-instead-btn').waitFor({ state: 'visible' });
    await this.unitEditBtn.clear();
    await this.unitEditBtn.fill(newName);
    await this.page.locator('#editUnitBtnSave').click();
    await this.waitForSuccess();
  }

    /**
   * Edits a unit by double-clicking its name, entering a new name, and saving.
   * @param {string} unitName - The current name of the unit.
   * @param {string} newName - The new name to assign to the unit.
   */
  async editUnitByDoubleClick(unitName: string, newName: string): Promise<void> {
    const wrapper = this.page.locator(`.unit-name-wrapper[title="${unitName}"]`);
    await wrapper.waitFor({ state: 'visible' });
    await wrapper.dblclick();
    const editInput = this.page.getByRole('textbox').first();
    await editInput.waitFor({ state: 'visible' });
    await editInput.clear();
    await editInput.fill(newName);
    await this.page.locator('#editUnitBtnSave').click();
    await this.waitForSuccess();
  }

  /** Verifies a unit exists — alias for checkUnitCreated. */
  async checkCreateUnit(name: string): Promise<void> {
    await this.checkUnitCreated(name);
  }

  async notificationCheck(): Promise<void> {
    await this.waitForSuccess();
  }

  /**
   * Duplicates a unit via the three-dots menu.
   */
  async duplicateUnit(unitName: string): Promise<void> {
    const unit = this.unitItems.filter({ hasText: unitName });
    await unit.locator('.unit-menu-btn, [data-testid="unit-menu-btn"]').click();
    await this.unitDuplicateBtn.click();
    await this.waitForSuccess();
  }
}
