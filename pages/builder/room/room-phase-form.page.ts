import type { Page, Locator } from 'playwright';
import { BasePage } from '../../base.page';

export class RoomPhaseFormPage extends BasePage {
  private readonly addPhaseBtn: Locator;
  private readonly phaseNameInput: Locator;
  private readonly addNewBtn: Locator;
  private readonly phaseDropdownOptions: Locator;
  private readonly phaseStartDateInput: Locator;
  private readonly phaseEndDateInput: Locator;
  private readonly phaseColorBtns: Locator;
  private readonly submitBtn: Locator;
  private readonly phaseItems: Locator;
  private readonly phaseTitles: Locator;
  private readonly addMenuItems: Locator;
  private readonly addAreaFieldBtn: Locator;
  private readonly areaInputs: Locator;
  private readonly saveAsTemplateCheckbox: Locator;

  constructor(page: Page) {
    super(page);
    this.addPhaseBtn         = page.locator('[data-testid="add-phase-btn"], .add-phase-btn').first();
    this.phaseNameInput      = page.locator('[data-testid="phase-name-input"], .phase-name-input [contenteditable]').first();
    this.addNewBtn           = page.locator('[data-testid="add-new-phase-btn"], .add-new-phase-btn').first();
    this.phaseDropdownOptions = page.locator('app-custom-select-option .option');
    this.phaseStartDateInput = page.locator('[data-testid="phase-start-date"], [name="startDate"]').first();
    this.phaseEndDateInput   = page.locator('[data-testid="phase-end-date"], [name="endDate"]').first();
    this.phaseColorBtns      = page.locator('[data-testid="phase-color-btn"], .phase-color');
    this.submitBtn           = page.locator('[type="submit"], #btnSubmit, #btnSave').first();
    this.phaseItems          = page.locator('.phase-item, [data-testid="phase-item"]');
    this.phaseTitles         = page.locator('.phase-item__title, [data-testid="phase-title"]');
    this.addMenuItems        = page.locator('.add-menu__item, [data-testid="add-menu-item"]');
    this.addAreaFieldBtn     = page.locator('#addAreaField');
    this.areaInputs          = page.locator('.dragIcon-with-input-wrapper input[forminput="ROOM_AREA_NAME"]');
    this.saveAsTemplateCheckbox = page.locator('.checkbox-container input[type="checkbox"]');
  }

  /** Opens the phase popup (no unit context). */
  async openPhasePopupFirstUnit(): Promise<void> {
    await this.addPhaseBtn.click();
    await this.handleAddMenuIfPresent();
    await this.modal.waitFor({ state: 'visible' });
  }

  /**
   * Handles the "Add menu" if it appears after clicking the add button.
   * Clicks the "Phase" option in the menu if present.
   */
  async handleAddMenuIfPresent(): Promise<void> {
    try {
      const phaseOption = this.addMenuItems.filter({ hasText: /phase/i });
      await phaseOption.waitFor({ state: 'visible', timeout: 2000 });
      await phaseOption.click();
    } catch {
      // No add menu present — already opened directly
    }
  }

  /**
   * Opens the phase popup inside a specific unit.
   */
  async openPhasePopupInUnit(unitName: string | null): Promise<void> {
    if (!unitName) {
      await this.openPhasePopupFirstUnit();
      return;
    }
    const unit = this.page.locator('.unit-item, [data-testid="unit-item"]').filter({ hasText: unitName });
    await unit.locator('[data-testid="add-room-btn"], .add-room-btn').click();
    await this.handleAddMenuIfPresent();
    await this.modal.waitFor({ state: 'visible' });
  }

  /** Waits for the phase form modal. */
  async waitForForm(): Promise<void> {
    await this.modal.waitFor({ state: 'visible' });
  }

  /**
   * Fills the Phase Name field using a custom select with typeahead.
   */
  async fillPhaseName(name: string): Promise<void> {
    await this.phaseNameInput.fill(name);
    // Try to select existing option first, otherwise click "Add New"
    try {
      const exactMatch = this.phaseDropdownOptions.filter({ hasText: new RegExp(`^\\s*${name}\\s*$`, 'i') });
      await exactMatch.waitFor({ state: 'visible', timeout: 1000 });
      await exactMatch.click();
    } catch {
      // Option not found — click "Add New"
      await this.addNewBtn.click();
    }
  }

  /** Fills the phase start date. */
  async fillPhaseStartDate(date: string): Promise<void> {
    await this.clearInputAndWait(this.phaseStartDateInput);
    await this.phaseStartDateInput.fill(date);
  }

  /** Fills the phase end date. */
  async fillPhaseEndDate(date: string): Promise<void> {
    await this.clearInputAndWait(this.phaseEndDateInput);
    await this.phaseEndDateInput.fill(date);
  }

  /** Selects a phase color by index (1-based). */
  async selectPhaseColor(colorIndex = 1): Promise<string | null> {
    const colors = await this.phaseColorBtns.all();
    if (colors.length >= colorIndex) {
      await colors[colorIndex - 1].click();
      return colors[colorIndex - 1].getAttribute('style');
    }
    return null;
  }

  /**
   * Fills and submits the phase form.
   */
  async fillAndSubmitPhaseForm(obj: {
    name?: string;
    startDate?: string;
    endDate?: string;
    colorIndex?: number;
  } = {}): Promise<void> {
    const { name, startDate, endDate, colorIndex } = obj;
    if (name)       await this.fillPhaseName(name);
    if (startDate)  await this.fillPhaseStartDate(startDate);
    if (endDate)    await this.fillPhaseEndDate(endDate);
    if (colorIndex) await this.selectPhaseColor(colorIndex);
    await this.submitBtn.click();
    await this.waitForSuccess();
  }

  /** Selects a trade from the Trade dropdown. */
  async selectTrade(tradeName: string): Promise<void> {
    await this.selectFromDropdown('Select Trade', tradeName);
  }

  /** Fills area name inputs, adding new rows as needed. */
  async fillAreas(areas: string[]): Promise<void> {
    if (!areas.length) return;
    for (let i = 0; i < areas.length; i++) {
      const inputs = await this.areaInputs.all();
      await inputs[i].fill(areas[i]);
      if (i < areas.length - 1) {
        await this.addAreaFieldBtn.click();
        await this.page.waitForTimeout(300);
      }
    }
  }

  /** Toggles "Save as a template" checkbox. */
  async toggleSaveAsTemplate(enable = false): Promise<void> {
    const isChecked = await this.saveAsTemplateCheckbox.isChecked();
    if (enable !== isChecked) {
      await this.page.locator('.checkbox-container .checkbox').click();
    }
  }

  /**
   * Fills the phase form and submits it (mirrors selenium RoomPhaseForm.fillPhaseForm).
   */
  async fillPhaseForm(
    obj: { name: string; trade?: string | null; areas?: string[]; saveAsTemplate?: boolean },
    notificationCheck = true
  ): Promise<string> {
    await this.waitForForm();
    await this.fillPhaseName(obj.name);
    if (obj.trade) await this.selectTrade(obj.trade);
    if (obj.areas?.length) await this.fillAreas(obj.areas);
    if (obj.saveAsTemplate) await this.toggleSaveAsTemplate(true);
    await this.submitBtn.click();
    if (notificationCheck) await this.waitForSuccess();
    return obj.name;
  }

  /** Verifies a phase exists. */
  async checkPhaseCreated(phaseName: string): Promise<void> {
    await this.checkItemCreated(this.phaseTitles, phaseName);
  }

  /** Returns all phase titles. */
  async getAllPhaseNames(): Promise<string[]> {
    return this.phaseTitles.allInnerTexts();
  }
}
