import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';
import { BasePage } from '../../base.page';
import config from '../../../utils/config';

export class CreateAreaPage extends BasePage {
  // ── Skeleton locators ──────────────────────────────────────────────────────────────
  private readonly fileInput: Locator;
  private readonly areaTitles: Locator;
  private readonly addAreaBtn: Locator;
  private readonly areaNameInput: Locator;
  private readonly submitBtn: Locator;
  private readonly statusDropdown: Locator;
  private readonly areaStatusMenuItems: Locator;

  // ── Room modal locators ────────────────────────────────────────────────────
  private readonly roomModalShell: Locator;
  private readonly roomPhaseForm: Locator;
  private readonly templateBindingCheckbox: Locator;
  private readonly areaFormNameInput: Locator;
  private readonly areaFormAllInputs: Locator;
  private readonly templateNameInput: Locator;
  private readonly templateDetachBtn: Locator;
  private readonly areaFormRow: Locator;
  private readonly roomPhaseFormSaveBtn: Locator;

  // ── Unit / Room / Area tree locators ──────────────────────────────────────
  private readonly unitBlocks: Locator;
  private readonly roomsListItem: Locator;
  private readonly areaListItem: Locator;
  private readonly areaDetailsHeader: Locator;
  private readonly areaIdEl: Locator;

  // ── Status locators ───────────────────────────────────────────────────────
  private readonly areaStatusBtnEl: Locator;
  private readonly areaCloseModalBtn: Locator;
  private readonly areaWeightSelect: Locator;

  constructor(page: Page) {
    super(page);

    // Skeleton
    this.fileInput            = page.locator('#fileInput');
    this.areaTitles           = page.locator('.area-item__title');
    this.addAreaBtn           = page.locator('#btnAddArea');
    this.areaNameInput        = page.locator('#areaName');
    this.submitBtn            = page.locator('#btnSave');
    this.statusDropdown       = page.locator('.area__status-icon-dropdown');
    this.areaStatusMenuItems  = page.locator('.area__status-menu__item');

    // Room modal
    this.roomModalShell          = page.locator('app-modal-shell .backdrop');
    this.roomPhaseForm           = page.locator('#roomPhaseForm');
    this.templateBindingCheckbox = this.roomPhaseForm.locator('app-template-binding .checkbox');
    this.areaFormNameInput       = this.roomPhaseForm.locator('.dragIcon-with-input-wrapper .form-input-modal[placeholder="Name"]');
    this.areaFormAllInputs       = this.roomPhaseForm.locator('.dragIcon-with-input-wrapper .form-input-modal');
    this.templateNameInput       = this.roomPhaseForm.locator('input[formcontrolname="templateName"]');
    this.templateDetachBtn       = this.roomPhaseForm.locator('.detach-btn');
    this.areaFormRow             = this.roomPhaseForm.locator('.cdk-drag.pos-rel');
    this.roomPhaseFormSaveBtn    = this.roomPhaseForm.locator('#btnInvite');

    // Unit / Room / Area tree
    this.unitBlocks           = page.locator('app-unit-block');
    this.roomsListItem        = page.locator('.rooms-list__item');
    this.areaListItem         = page.locator('.room-areas-list__item.ng-star-inserted');
    this.areaDetailsHeader    = page.locator('app-area-details-header');
    this.areaIdEl             = page.locator('.area-details-way.area-code');

    // Status
    this.areaStatusBtnEl   = page.locator('.area__status-btn');
    this.areaCloseModalBtn = page.locator('app-area-form #btnCloseModal');
    this.areaWeightSelect  = page.locator('.area-weight-select');
  }

  // ── Private helpers ───────────────────────────────────────────────────────

  /** Closes the area form modal. */
  async closeAreaModalWindow(): Promise<void> {
    await this.areaCloseModalBtn.click();
    await this.areaDetailsHeader.waitFor({ state: 'detached' });
  }

  /** Verifies the area status button shows the expected text. */
  private async checkAreaStatus(status: string): Promise<void> {
    await expect(this.areaStatusBtnEl).toHaveText(status, { useInnerText: true });
  }

  private async _getAreaAttribute(
    unit: string,
    room: string,
    area: string,
    attr: 'color' | 'status' | 'weight',
    waitUnit: boolean
  ): Promise<string | null | undefined> {
    if (waitUnit) {
      await expect(
        this.page.locator(`app-unit-block .unit-name-wrapper[title="${unit}"]`)
      ).toBeVisible();
    } else {
      await expect(this.unitBlocks).toHaveCount(2);
    }
    const units = await this.unitBlocks.all();
    for (const unitEl of units) {
      const titleAttr = await unitEl.locator('.unit-name-wrapper').getAttribute('title');
      if (titleAttr?.toLowerCase() !== unit.toLowerCase()) continue;
      const roomBlocks = await unitEl.locator('app-room-block').all();
      for (const roomEl of roomBlocks) {
        const roomTitle = await roomEl
          .locator('.room-arrow-with-name-wrapper span[title]')
          .getAttribute('title');
        if (roomTitle !== room) continue;
        const areaEls = await roomEl.locator('.room-areas-list__item').all();
        for (const areaEl of areaEls) {
          const areaName = await areaEl.locator('.area-box-with-name-wrapper').innerText();
          if (areaName.trim() !== area) continue;
          const statusEl = areaEl.locator('.area-box-with-name-wrapper .area-box-status');
          if (attr === 'color')  return statusEl.getAttribute('style');
          if (attr === 'status') return statusEl.getAttribute('areastatus');
          // weight
          await statusEl.click();
          await expect(this.areaWeightSelect).toBeVisible();
          const weightText = await this.areaWeightSelect
            .locator('app-custom-select .area-weight-option')
            .innerText();
          await this.closeAreaModalWindow();
          return weightText;
        }
      }
    }
    return undefined;
  }

  // ── Skeleton methods ──────────────────────────────────────────────────────

  async attachFileToArea(file: string): Promise<void> {
    await this.attachFile(this.fileInput, file);
  }

  async clickAddAreaBtn(): Promise<void> {
    await this.addAreaBtn.click();
    await expect(this.modal).toBeVisible();
  }

  async fillAreaName(name: string): Promise<void> {
    await this.areaNameInput.fill(name);
  }

  async createArea(name: string, notification = true): Promise<void> {
    await this.clickAddAreaBtn();
    await this.fillAreaName(name);
    await this.submitBtn.click();
    if (notification) await this.waitForSuccess();
  }

  async checkAreaCreated(name: string): Promise<void> {
    await this.checkItemCreated(this.areaTitles, name);
  }

  async checkAreaDeleted(name: string): Promise<void> {
    await this.checkItemDeleted(this.areaTitles, name);
  }

  async changeAreaStatus(status: string): Promise<void> {
    const current = (await this.areaStatusBtnEl.innerText()).trim();
    if (current.toLowerCase() === status.toLowerCase()) return;
    await this.statusDropdown.click();
    await this.areaStatusMenuItems.filter({ hasText: status }).click();
    await this.waitForSuccess();
  }

  async getAllAreaTitles(): Promise<string[]> {
    return this.areaTitles.allInnerTexts();
  }

  async openArea(areaName: string): Promise<void> {
    await this.findAndClickInList(areaName, this.areaTitles);
    await expect(this.modal).toBeVisible();
  }

  // ── Room modal methods ────────────────────────────────────────────────────

  /** Adds an area inside the room modal without updating the template. */
  async addAreaInRoomWithoutCreatingTemplate(area: string): Promise<void> {
    await expect(this.roomModalShell).toBeVisible();
    const addBtn     = this.roomModalShell.locator('#addAreaField');
    const areaInputs = this.roomModalShell.locator('input.form-input-modal[forminput="ROOM_AREA_NAME"]');
    const countBefore = await areaInputs.count();
    await addBtn.click();
    await expect(areaInputs).toHaveCount(countBefore + 1);
    await areaInputs.last().fill(area);
    await this.roomModalShell.locator('#btnInvite').click();
  }

  /** Adds an area inside the room modal and updates the template. */
  async addAreaInRoom(area: string): Promise<void> {
    await expect(this.roomPhaseForm).toBeVisible();
    await this.templateBindingCheckbox.click();
    await this.areaFormNameInput.first().fill(area);
    await this.clearInputAndWait(this.templateNameInput);
    await this.templateNameInput.fill(area);
    await this.roomPhaseFormSaveBtn.click();
  }

  /** Verifies an area was created inside the given room. */
  async checkCreateArea(room: string, area: string): Promise<void> {
    await this.waitForSuccess();
    await expect(this.roomsListItem.first()).toBeVisible();
    // Знайти кімнату по title
    const roomLocator = this.roomsListItem.filter({
      has: this.page.locator('.room-name span[title]', { hasText: new RegExp(`^\\s*${room}\\s*$`) }),
    });
    // Знайти area по вкладеному span
    const areaLocator = roomLocator
      .locator('.room-areas-list__item .area-box-with-name-wrapper > span')
      .filter({ hasText: new RegExp(`^\\s*${area}\\s*$`) });
    await expect(areaLocator.first()).toBeVisible();
  }

  /** Edits an area name inside the open room edit form. If area is already renamed (dirty state), saves as-is to fire the notification. */
  async editAreaInOpenEditRoomForm(area: string, editArea: string, save = true): Promise<void> {
    await expect(this.areaFormAllInputs.first()).toBeVisible();
    const count = await this.areaFormAllInputs.count();
    let found = false;
    for (let i = 0; i < count; i++) {
      const value = await this.areaFormAllInputs.nth(i).inputValue();
      if (value === area) {
        await this.areaFormAllInputs.nth(i).fill(editArea);
        found = true;
        break;
      }
    }
    if (!found) {
      let alreadyRenamed = false;
      for (let i = 0; i < count; i++) {
        if ((await this.areaFormAllInputs.nth(i).inputValue()) === editArea) {
          alreadyRenamed = true;
          break;
        }
      }
      expect(alreadyRenamed, `Area "${area}" not found in form`).toBe(true);
    }
    if (save) await this.roomPhaseFormSaveBtn.click();
  }

  /** Returns the style attribute (color) of an area in the Builder view. */
  async getAreaColorStyle(unit: string, room: string, area: string, waitUnit = true): Promise<string | null | undefined> {
    return this._getAreaAttribute(unit, room, area, 'color', waitUnit);
  }

  /** Returns the status attribute of an area in the Builder view. */
  async getAreaStatus(unit: string, room: string, area: string, waitUnit = true): Promise<string | null | undefined> {
    return this._getAreaAttribute(unit, room, area, 'status', waitUnit);
  }

  /** Returns the weight text of an area in the Builder view (opens and closes the popup). */
  async getAreaWeightText(unit: string, room: string, area: string, waitUnit = true): Promise<string | null | undefined> {
    return this._getAreaAttribute(unit, room, area, 'weight', waitUnit);
  }

  /** Deletes an area from the open room edit form, optionally detaching the template first. */
  async deleteArea(area: string, detach = true): Promise<void> {
    await expect(this.roomPhaseForm).toBeVisible();
    if (detach) {
      await this.templateDetachBtn.click();
    }
    await expect(this.areaFormRow.first()).toBeVisible();
    const count = await this.areaFormRow.count();
    let found = false;
    for (let i = 0; i < count; i++) {
      const row = this.areaFormRow.nth(i);
      const nameInput = row.locator('.dragIcon-with-input-wrapper .form-input-modal[placeholder="Name"]');
      const currentName = await nameInput.inputValue();
      if (currentName === area) {
        await row.locator('#deleteAreaField').click();
        found = true;
        break;
      }
    }
    expect(found, `Area "${area}" not found`).toBe(true);
    await this.roomPhaseFormSaveBtn.click();
  }

  /** Returns the names of all areas in the open room modal. */
  async getAreasInRoomModal(): Promise<string[]> {
    await expect(this.roomModalShell).toBeVisible();
    const inputs = this.roomModalShell.locator('input.form-input-modal[forminput="ROOM_AREA_NAME"]');
    return inputs.evaluateAll(
      (els: HTMLInputElement[]) => els.map(el => el.value.trim()).filter(v => v !== '')
    );
  }

  /** Changes the area status to a custom (non-standard) value. */
  async changeStatusOnCustomStatus(customyStatus: string): Promise<void> {
    await this.statusDropdown.click();
    await this.areaStatusMenuItems.filter({ hasText: new RegExp(`^\\s*${customyStatus}\\s*$`, 'i') }).click();
    await this.waitForSuccess();
    await this.checkAreaStatus(customyStatus);
  }

  /** Verifies the specified area no longer appears in the room's area list. */
  async checkDeleteArea(roomName: string, area: string): Promise<void> {
    await this.waitForSuccess();
    await expect(this.roomsListItem.first()).toBeVisible();
    const roomLocator = this.roomsListItem.filter({
      has: this.page.locator('.room-name', { hasText: new RegExp(`^\\s*${roomName}\\s*$`) }),
    });
    const areaLocator = roomLocator
      .locator('.room-areas-list__item')
      .filter({ hasText: new RegExp(`^\\s*${area}\\s*$`) });
    await expect(areaLocator).toHaveCount(0);
  }

  // ── Builder tree methods ──────────────────────────────────────────────────

  /** Navigates the Builder unit tree to open the area popup for the given unit/room/area. */
  async openAreaPopUpInBuilderTab(unit: string, room: string, area: string): Promise<void> {
    await expect(this.unitBlocks.first()).toBeVisible();
    const units = await this.unitBlocks.all();
    for (const unitEl of units) {
      const unitName = await unitEl.locator('.unit-name-wrapper').getAttribute('title');
      if (unitName !== unit) continue;
      const roomBlocks = await unitEl.locator('app-room-block').all();
      for (const roomEl of roomBlocks) {
        const roomNameText = await roomEl.locator('.room-name').innerText();
        if (roomNameText !== room) continue;
        const areas = await roomEl
          .locator('.room-areas-list__item .area-box-with-name-wrapper')
          .all();
        for (const areaEl of areas) {
          if ((await areaEl.innerText()).trim() === area) {
            await areaEl.click();
            await expect(this.areaDetailsHeader).toBeVisible();
            return;
          }
        }
      }
    }
    await expect(
      this.areaDetailsHeader,
      `Unit "${unit}" / Room "${room}" / Area "${area}" not found in Builder`
    ).toBeVisible({ timeout: 0 });
  }

  /** Opens the room edit form via the three-dots menu for a room in the Builder view. */
  async openEditRoomFormViaThreeDots(room: string): Promise<void> {
    await expect(this.page.locator('.room-name').first()).toBeVisible();
    const rooms = await this.page.locator('.room-name').all();
    for (const roomEl of rooms) {
      const text = (await roomEl.innerText()).trim();
      if (text === room) {
        await roomEl.locator('.menu-list-dots-wrapper').click();
        await this.page.locator('.editMenuList[editmenuroomopen] #editRoomBtn').click();
        await expect(this.roomPhaseForm).toBeVisible();
        return;
      }
    }
    throw new Error(`Room "${room}" not found in Builder`);
  }

  /** Opens the room edit form for a room inside a specific unit in the Builder view. */
  async openEditRoomFormViaThreeDotsInSelectUnit(unit: string, room: string): Promise<void> {
    await expect(this.unitBlocks.first()).toBeVisible();
    const units = await this.unitBlocks.all();
    for (const unitEl of units) {
      const unitTitle = await unitEl.locator('.unit-name-wrapper').getAttribute('title');
      if (unitTitle === unit) {
        const rooms = await unitEl.locator('.room-name').all();
        for (const roomEl of rooms) {
          const roomNameText = (await roomEl.innerText()).trim();
          if (roomNameText === room) {
            await roomEl.locator('.menu-list-dots-wrapper').click();
            await this.page.locator('.editMenuList[editmenuroomopen] #editRoomBtn').click();
            await expect(this.roomPhaseForm).toBeVisible();
            return;
          }
        }
      }
    }
    throw new Error(`Unit "${unit}" / Room "${room}" not found in Builder`);
  }

  async notificationCheck(): Promise<void> {
    await this.waitForSuccess();
  }

  /** Returns the area ID text shown in the area popup header and optionally closes the popup. */
  async getAreaIdInAreaPopUp(close = true): Promise<string> {
    await expect(this.areaDetailsHeader).toBeVisible();
    const id = await this.areaIdEl.innerText();
    if (close) {
      await this.closeAreaModalWindow();
    }
    return id;
  }
}
