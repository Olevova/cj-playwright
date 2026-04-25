import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';
import { BasePage } from '../../base.page';

export class CreateRoomTemplatePage extends BasePage {
  private readonly templateItems: Locator;
  private readonly roomNameInput: Locator;
  private readonly submitBtn: Locator;
  private readonly createNewRoomBtn: Locator;
  private readonly addAreaFieldBtn: Locator;
  private readonly areaNameInputs: Locator;
  private readonly addRoomBtn: Locator;
  private readonly detachBtn: Locator;
  private readonly updateThisRoomCheckbox: Locator;
  private readonly templateNameInput: Locator;
  private readonly templateSwitchEditBtn: Locator;
  private readonly deleteTemplateBtnInModal: Locator;
  private readonly deleteAreaFieldBtn: Locator;

  constructor(page: Page) {
    super(page);
    this.templateItems           = page.locator('.duplicate-floor-variants__item.rooms-variants__item');
    this.roomNameInput           = page.locator('[data-testid="room-name-input"], [name="roomName"], #roomName').first();
    this.submitBtn               = page.locator('[type="submit"], #btnSubmit, #btnSave, #btnInvite').first();
    this.createNewRoomBtn        = page.locator('#createNewRoom, [data-testid="create-new-room-btn"]').first();
    this.addAreaFieldBtn         = page.locator('#addAreaField, [data-testid="add-area-field-btn"]').first();
    this.areaNameInputs          = page.locator('input[forminput="ROOM_AREA_NAME"]');
    this.addRoomBtn              = page.locator('[data-testid="add-room-btn"], .add-room-btn').first();
    this.detachBtn               = page.locator('#roomDetachBtn, .room-detach-btn, [data-testid="detach-btn"]').first();
    this.updateThisRoomCheckbox  = page.locator('.room-form .checkbox, [data-testid="update-template-checkbox"]').first();
    this.templateNameInput       = page.locator('#templateName, [name="templateName"]').first();
    this.templateSwitchEditBtn   = page.locator('#templateSwitchBtnEdit, .template-switch-btn-edit, [data-testid="template-edit-link"]').first();
    this.deleteTemplateBtnInModal = page.locator('#btnDeleteStatus, [data-testid="delete-template-btn"], .btn-delete-status').first();
    this.deleteAreaFieldBtn      = page.locator('button#deleteAreaField, [data-testid="delete-area-field"]');
  }

  private async openAddRoomInUnit(unit: string | null): Promise<void> {
    if (unit) {
      const unitEl = this.page.locator('.unit-item, [data-testid="unit-item"]').filter({ hasText: unit });
      const count = await unitEl.count();
      if (count > 0) {
        await unitEl.locator('[data-testid="add-room-btn"], .add-room-btn').click();
      } else {
        await this.addRoomBtn.click();
      }
    } else {
      await this.addRoomBtn.click();
    }
  }

  /** Clicks Add Room for a unit and waits for the template list to appear. */
  async waitForTemplates(unit: string | null = null): Promise<void> {
    await this.openAddRoomInUnit(unit);
    await this.templateItems.first().waitFor({ state: 'visible' });
  }

  /** Finds a template by name and clicks its action icon (0 = edit, 1 = delete). */
  async findAndClickTemplateIcon(roomName: string, iconIndex: number): Promise<void> {
    await this.templateItems.first().waitFor({ state: 'visible' });
    const templates = await this.templateItems.all();
    for (const template of templates) {
      const name = (await template.innerText()).trim().toLowerCase();
      if (name === roomName.toLowerCase()) {
        const icons = await template.locator('.room-edit-icon, [data-testid="room-edit-icon"]').all();
        await icons[iconIndex].click();
        return;
      }
    }
    throw new Error(`Template "${roomName}" not found`);
  }

  /** Creates a room and saves it as a template (checks "Update this room" checkbox). */
  async createTemplateRoomWithAreas(unit: string | null = null, room: string, first = false, areasNumber = 1): Promise<void> {
    await this.openAddRoomInUnit(unit);
    if (!first) {
      await this.createNewRoomBtn.waitFor({ state: 'visible' });
      await this.createNewRoomBtn.click();
    }
    await this.modal.waitFor({ state: 'visible' });
    await this.roomNameInput.fill(room);
    for (let i = 0; i < areasNumber; i++) {
      await this.areaNameInputs.last().fill(i + 'area');
      await this.addAreaFieldBtn.click();
    }
    await this.updateThisRoomCheckbox.click();
    await this.submitBtn.click();
    await this.waitForSuccess();
  }

  /** Creates a unique room from a template and detaches it (no template link). */
  async createUniqueRoomViaTemplate(unit: string | null = null, templateName: string, newRoom: string): Promise<void> {
    await this.openAddRoomInUnit(unit);
    await this.templateItems.filter({ hasText: templateName }).first().waitFor({ state: 'visible' });
    await this.templateItems.filter({ hasText: templateName }).first().click();
    await this.modal.waitFor({ state: 'visible' });
    await this.roomNameInput.clear();
    await this.roomNameInput.fill(newRoom);
    await this.detachBtn.click();
    await this.submitBtn.click();
    await this.waitForSuccess();
  }

  /** Creates a room from a template (keeps template link). */
  async createRoomViaTemplate(unit: string | null = null, templateName: string, newRoom: string): Promise<void> {
    await this.openAddRoomInUnit(unit);
    await this.templateItems.filter({ hasText: templateName }).first().waitFor({ state: 'visible' });
    await this.templateItems.filter({ hasText: templateName }).first().click();
    await this.modal.waitFor({ state: 'visible' });
    await this.roomNameInput.clear();
    await this.roomNameInput.fill(newRoom);
    await this.submitBtn.click();
    await this.waitForSuccess();
  }

  /** Detaches the currently open template room form and optionally saves. */
  async createUniqueRoomByDetachingTemplate(save = true): Promise<void> {
    await this.modal.waitFor({ state: 'visible' });
    await this.detachBtn.click();
    if (save) {
      await this.submitBtn.click();
      await this.waitForSuccess();
    }
  }

  /** Opens the template edit form by clicking the edit icon (index 0). */
  async openEditTemplateForm(unit: string | null = null, roomName: string): Promise<void> {
    await this.waitForTemplates(unit);
    await this.findAndClickTemplateIcon(roomName, 0);
    await this.modal.waitFor({ state: 'visible' });
    await this.roomNameInput.waitFor({ state: 'visible' });
  }

  async saveTemplateChanges(): Promise<void> {
    await this.submitBtn.click();
    await this.waitForSuccess();
  }

  async editAndSaveTemplate(newName: string): Promise<void> {
    await this.roomNameInput.clear();
    await this.roomNameInput.fill(newName);
    await this.saveTemplateChanges();
  }

  async editTemplate(unit: string | null = null, roomName: string, newName: string): Promise<void> {
    await this.openEditTemplateForm(unit, roomName);
    await this.editAndSaveTemplate(newName);
  }

  async editAreaInOpenForm(areaIndex: number, newAreaName: string): Promise<void> {
    const inputs = await this.areaNameInputs.all();
    expect(areaIndex, `Area index ${areaIndex} out of range (total: ${inputs.length})`).toBeLessThan(inputs.length);
    await inputs[areaIndex].clear();
    await inputs[areaIndex].fill(newAreaName);
  }

  async deleteAreaInOpenForm(areaIndex: number): Promise<void> {
    const buttons = await this.deleteAreaFieldBtn.all();
    expect(areaIndex, `Area index ${areaIndex} out of range (total: ${buttons.length})`).toBeLessThan(buttons.length);
    await buttons[areaIndex].click();
  }

  async addAreaInOpenForm(areaName: string): Promise<void> {
    await this.addAreaFieldBtn.click();
    await this.areaNameInputs.last().fill(areaName);
  }

  async getAreasFromOpenForm(): Promise<string[]> {
    await this.modal.waitFor({ state: 'visible' });
    const inputs = await this.areaNameInputs.all();
    const names: string[] = [];
    for (const input of inputs) {
      const value = await input.inputValue();
      if (value) names.push(value);
    }
    return names;
  }

  async manageAreasInOpenForm(operations: { type: 'edit' | 'delete' | 'add'; index?: number; name?: string }[]): Promise<void> {
    await this.modal.waitFor({ state: 'visible' });
    for (const op of operations) {
      if (op.type === 'edit') {
        await this.editAreaInOpenForm(op.index!, op.name!);
      } else if (op.type === 'delete') {
        await this.deleteAreaInOpenForm(op.index! - 1);
      } else if (op.type === 'add') {
        await this.addAreaInOpenForm(op.name!);
      }
    }
  }

  /** Checks that a template with the given name appears in the Add Room dropdown. */
  async checkTemplateInList(unit: string | null = null, name: string): Promise<void> {
    await this.waitForTemplates(unit);
    await expect(this.templateItems.filter({ hasText: name })).toBeVisible();
  }

  /** Deletes a template via its delete icon (index 1). */
  async deleteTemplate(unit: string | null = null, name: string, clickAddRoom = true, notification = true): Promise<void> {
    if (clickAddRoom) {
      await this.waitForTemplates(unit);
      await this.findAndClickTemplateIcon(name, 1);
    }
    await this.modal.waitFor({ state: 'visible' });
    await this.deleteTemplateBtnInModal.click();
    if (notification) await this.waitForSuccess();
  }

  /** Verifies a template no longer appears in the Add Room dropdown. */
  async checkDeleteTemplate(unit: string | null = null, name: string): Promise<void> {
    await this.waitForTemplates(unit);
    await expect(this.templateItems.filter({ hasText: name })).toHaveCount(0);
  }

  /** Opens Create Room form and verifies the template name is pre-filled from the room name. */
  async checkSuggestedTemplateName(unit: string | null = null, room: string): Promise<void> {
    await this.openAddRoomInUnit(unit);
    await this.createNewRoomBtn.waitFor({ state: 'visible' });
    await this.createNewRoomBtn.click();
    await this.modal.waitFor({ state: 'visible' });
    await this.roomNameInput.fill(room);
    await this.updateThisRoomCheckbox.click();
    await expect(this.templateNameInput).toHaveValue(room);
  }

  /** Opens a template from the dropdown and verifies the room name is pre-filled from the template name. */
  async checkSuggestedRoomName(unit: string | null = null, templateName: string): Promise<void> {
    await this.openAddRoomInUnit(unit);
    await this.templateItems.filter({ hasText: templateName }).first().waitFor({ state: 'visible' });
    await this.templateItems.filter({ hasText: templateName }).first().click();
    await this.modal.waitFor({ state: 'visible' });
    await expect(this.roomNameInput).toHaveValue(templateName);
  }

  /**
   * Switches to the template edit form via the link inside the Add Room form,
   * edits the area at areaIndex (-1 = last), saves, verifies the disabled list updated,
   * then saves the outer form.
   */
  async editAreaInTemplateViaLinkInAddRoomForm(newAreaName: string, areaIndex = -1): Promise<void> {
    await this.templateSwitchEditBtn.click();
    await this.modal.waitFor({ state: 'visible' });
    const inputs = await this.areaNameInputs.all();
    const targetIndex = areaIndex < 0 ? inputs.length - 1 : areaIndex;
    expect(targetIndex, `Area index ${areaIndex} out of range`).toBeLessThan(inputs.length);
    await inputs[targetIndex].clear();
    await inputs[targetIndex].fill(newAreaName);
    await this.submitBtn.click();
    await this.waitForSuccess();
    const disabledInputs = await this.page.locator('ul.list input').all();
    const disabledIndex = areaIndex < 0 ? disabledInputs.length - 1 : areaIndex;
    await expect(disabledInputs[disabledIndex]).toHaveValue(newAreaName);
    await this.submitBtn.click();
  }
}
