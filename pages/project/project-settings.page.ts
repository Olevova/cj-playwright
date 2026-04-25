import type { Page, Locator } from 'playwright';
import { BasePage } from '../base.page';

interface FillResult {
  index: number;
  oldValue: string;
  newValue: string;
  isDisabled: boolean;
}

interface ProjectSettingsResult {
  fillResults: FillResult[];
  validationError: string | false;
  formSubmitted: boolean;
}

export class ProjectSettingsPage extends BasePage {
  private readonly settingsEditBtn: Locator;
  private readonly measureListItems: Locator;
  private readonly systemNameInputs: Locator;
  private readonly customNameInputs: Locator;
  private readonly projectTypeInput: Locator;
  private readonly formNotificationText: Locator;
  private readonly validationErrors: Locator;

  constructor(page: Page) {
    super(page);
    this.settingsEditBtn      = page.locator('.settings-wrapper__btn-edit, [data-testid="settings-edit-btn"]').first();
    this.measureListItems     = page.locator('.measure-list__item, app-project-measure-item');
    this.systemNameInputs     = page.locator('.system-name input, [data-testid="system-name-input"]');
    this.customNameInputs     = page.locator('.custom-name input, [data-testid="custom-name-input"]');
    this.projectTypeInput     = page.locator('#projectType, [name="projectType"]');
    this.formNotificationText = page.locator('.form-notification, .area-weight-text');
    this.validationErrors     = page.locator('.error-message, .field-error');
  }

  /** Opens the project settings form by clicking the Edit button. */
  async openProjectSettingsForm(): Promise<void> {
    await this.settingsEditBtn.click();
    await this.measureListItems.first().waitFor({ state: 'visible' });
  }

  /**
   * Checks the Project Settings popup for correct elements.
   */
  async checkProjectSettingsPopUp(): Promise<void> {
    await this.measureListItems.first().waitFor({ state: 'visible' });

    const projectType     = await this.projectTypeInput.inputValue();
    const isTypeDisabled  = await this.projectTypeInput.isDisabled();
    const notification    = await this.formNotificationText.innerText();

    if (!['multi', 'single'].includes(projectType) || !isTypeDisabled) {
      throw new Error(`Project type invalid or not disabled: ${projectType}`);
    }
    if (!notification.includes('The project type cannot be changed')) {
      throw new Error(`Form notification missing: ${notification}`);
    }

    await this.cancelBtn.isEnabled();
    await this.saveBtn.isEnabled();

    console.log('Project Settings popup validation passed!');
  }

  /**
   * Fills custom name inputs (area, room, unit, floor order).
   */
  async fillFormsInput(obj: {
    area?: string | false;
    room?: string | false;
    unit?: string | false;
    floor?: string | false;
  } = {}): Promise<FillResult[]> {
    const { area = false, room = false, unit = false, floor = false } = obj;
    const valuesToFill = [area, room, unit, floor];
    const inputs = await this.customNameInputs.all();
    const results: FillResult[] = [];

    for (let i = 0; i < inputs.length; i++) {
      const input      = inputs[i];
      const newValue   = valuesToFill[i];
      const oldValue   = (await input.inputValue()) ?? '';
      const isDisabled = await input.isDisabled();

      if (newValue !== false && !isDisabled) {
        await input.fill('');
        if (newValue !== '') await input.fill(newValue);
      }

      results.push({ index: i, oldValue, newValue: (!isDisabled && newValue !== false ? newValue : oldValue) as string, isDisabled });
    }

    return results;
  }

  /**
   * Checks for validation errors in Project Settings inputs.
   */
  async projectSettingsInputValidation(): Promise<string | false> {
    const errors = await this.validationErrors.allInnerTexts();
    const expected = ['This field is required', 'Measure error'];
    const res = errors.find(msg => expected.some(e => msg.includes(e)));
    return res ?? false;
  }

  /**
   * Handles the Project Settings form workflow.
   */
  async handleProjectSettingsForm(options: {
    formAlreadyOpen?: boolean;
    values?: { area?: string | false; room?: string | false; unit?: string | false; floor?: string | false };
    submit?: boolean;
    cancel?: boolean;
    notification?: boolean;
    checkValidation?: boolean;
  } = {}): Promise<ProjectSettingsResult> {
    const {
      formAlreadyOpen = false, values = {},
      submit = false, cancel = false,
      notification = false, checkValidation = false,
    } = options;

    if (!formAlreadyOpen) {
      await this.openProjectSettingsForm();
    }

    const fillResults = await this.fillFormsInput(values);

    if (submit) {
      await this.saveBtn.click();
      if (notification) await this.waitForSuccess();
    }

    if (cancel) {
      await this.cancelBtn.click();
    }

    const validationError = checkValidation ? await this.projectSettingsInputValidation() : false;

    return { fillResults, validationError, formSubmitted: submit };
  }
}
