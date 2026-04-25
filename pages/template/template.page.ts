import type { Page, Locator } from 'playwright';
import { BasePage } from '../base.page';
import { TableComponent } from '../components/table.component';

export interface TemplateRowData {
  id: string | null;
  name: string | null;
  date: string | null;
  createdBy: string | null;
  projectName: string | null;
}

export class TemplatePage extends BasePage {
  readonly table: TableComponent;

  private readonly templatesLink: Locator;
  private readonly createTemplateBtn: Locator;
  private readonly templateNameInput: Locator;
  private readonly areaInputFields: Locator;
  private readonly areaFormRows: Locator;
  private readonly addAreaBtn: Locator;
  private readonly deleteAreaBtns: Locator;
  private readonly submitBtn: Locator;
  private readonly templateTableRows: Locator;
  private readonly templateNameCells: Locator;
  private readonly importExportBtn: Locator;

  constructor(page: Page) {
    super(page);
    this.table              = new TableComponent(page);
    this.templatesLink      = page.getByRole('link', { name: /templates/i });
    this.createTemplateBtn  = page.getByTestId('create-btn').or(page.locator('.btn-create')).first();
    this.templateNameInput  = page.getByTestId('template-name-input').or(page.locator('#templateName, [name="name"]')).first();
    this.areaInputFields    = page.getByTestId('area-input').or(page.locator('.template-area-input'));
    this.areaFormRows       = page.getByTestId('area-row').or(page.locator('.template-area-row'));
    this.addAreaBtn         = page.getByTestId('add-area-btn').or(page.locator('.add-area-btn')).first();
    this.deleteAreaBtns     = page.getByTestId('delete-area-btn').or(page.locator('.delete-area-btn'));
    this.submitBtn          = page.locator('#btnSave, [data-testid="submit-btn"], [type="submit"]').first();
    this.templateTableRows  = page.locator('tr.data-table__row');
    this.templateNameCells  = page.locator('td[data-testid="data-name"], .template-list__name');
    this.importExportBtn    = page.getByTestId('import-export-btn').or(page.locator('.import-export-btn')).first();
  }

  /** Navigates to the templates page. */
  async goToTemplatesPage(): Promise<void> {
    await this.templatesLink.click();
    await this.page.waitForURL(/templates/);
  }

  /** Opens the create template modal. */
  async openCreateTemplateForm(): Promise<void> {
    await this.createTemplateBtn.click();
    await this.modal.waitFor({ state: 'visible' });
  }

  /** Fills the template name field. */
  async fillTemplateName(name: string): Promise<void> {
    await this.templateNameInput.fill(name);
  }

  /**
   * Fills an area input by index.
   */
  async fillAreaField(areaName: string, index = 0): Promise<void> {
    await this.areaInputFields.nth(index).fill(areaName);
  }

  /** Clicks the Add Area button. */
  async clickAddAreaButton(): Promise<void> {
    await this.addAreaBtn.click();
  }

  /** Adds and fills multiple area fields. */
  async addMultipleAreas(areaNames: string[]): Promise<void> {
    if (!areaNames.length) return;
    await this.fillAreaField(areaNames[0], 0);
    for (let i = 1; i < areaNames.length; i++) {
      await this.clickAddAreaButton();
      await this.fillAreaField(areaNames[i], i);
    }
  }

  /** Deletes an area field by its name value. */
  async deleteAreaField(areaName: string, saveTemplate = false): Promise<void> {
    const inputs = await this.areaInputFields.all();
    for (let i = 0; i < inputs.length; i++) {
      const val = (await inputs[i].inputValue()).trim();
      if (val.toLowerCase() === areaName.toLowerCase()) {
        await this.deleteAreaBtns.nth(i).click();
        await this.verifyAreaNotExists(areaName);
        if (saveTemplate) {
          await this.submitTemplateForm();
          await this.waitForSuccess();
        }
        return;
      }
    }
    throw new Error(`Area "${areaName}" not found`);
  }

  /** Verifies an area is no longer in the form. */
  async verifyAreaNotExists(areaName: string): Promise<void> {
    const values = await this.getAllAreaFieldValues();
    if (values.some(v => v.trim().toLowerCase() === areaName.trim().toLowerCase())) {
      throw new Error(`Area "${areaName}" still exists after deletion`);
    }
  }

  /** Returns count of area form rows. */
  async getAreaFieldsCount(): Promise<number> {
    return this.areaFormRows.count();
  }

  /** Returns all current area input values. */
  async getAllAreaFieldValues(): Promise<string[]> {
    const inputs = await this.areaInputFields.all();
    return Promise.all(inputs.map(i => i.inputValue()));
  }

  /** Fills the complete template form. */
  async fillTemplateForm(obj: { name?: string; areas?: string | string[] | null } = {}): Promise<void> {
    const { name, areas = null } = obj;
    if (name) await this.fillTemplateName(name);
    if (areas) {
      if (typeof areas === 'string') {
        await this.fillAreaField(areas, 0);
      } else {
        await this.addMultipleAreas(areas);
      }
    }
  }

  /** Submits the template form. */
  async submitTemplateForm(): Promise<void> {
    await this.submitBtn.click();
  }

  /** Cancels the template form. */
  async cancelTemplateForm(): Promise<void> {
    await this.cancelBtn.click();
  }

  /** Creates or edits a template. */
  async createOrEditTemplate(obj: {
    openForm?: boolean;
    templateName?: string;
    areas?: string | string[] | null;
    submit?: boolean;
    notification?: boolean;
    cancel?: boolean;
  } = {}): Promise<void> {
    const { openForm = true, templateName, areas = null, submit = true, notification = true, cancel = false } = obj;
    if (openForm) await this.openCreateTemplateForm();
    await this.fillTemplateForm({ name: templateName, areas });
    if (submit) {
      await this.submitTemplateForm();
      if (notification) await this.waitForSuccess();
    }
    if (cancel) await this.cancelTemplateForm();
  }

  /**
   * Returns row data for a template by name.
   */
  async getTemplateRowDataByName(templateName: string): Promise<TemplateRowData | null> {
    await this.templateTableRows.first().waitFor({ state: 'visible' });
    const rows = await this.templateTableRows.all();
    for (const row of rows) {
      const nameEl = row.locator('td[data-testid="data-name"], .template-list__name');
      const title = ((await nameEl.getAttribute('title')) ?? (await nameEl.innerText())).trim();
      if (title === templateName.trim()) {
        return {
          id: await row.getAttribute('id'),
          name: title,
          date: (await row.locator('td[data-testid="data-date"]').innerText().catch(() => '')).trim() || null,
          createdBy: (await row.locator('td[data-testid="data-createdBy"]').getAttribute('title').catch(() => null)),
          projectName: (await row.locator('td[data-testid="data-projectName"]').getAttribute('title').catch(() => null)),
        };
      }
    }
    return null;
  }

  /** Returns data for all templates in the table. */
  async getAllTemplatesData(): Promise<TemplateRowData[]> {
    const rows = await this.templateTableRows.all();
    const result: TemplateRowData[] = [];
    for (const row of rows) {
      const nameEl = row.locator('td[data-testid="data-name"], .template-list__name');
      result.push({
        id:          await row.getAttribute('id'),
        name:        ((await nameEl.getAttribute('title')) ?? (await nameEl.innerText())).trim() || null,
        date:        (await row.locator('td[data-testid="data-date"]').innerText().catch(() => '')).trim() || null,
        createdBy:   await row.locator('td[data-testid="data-createdBy"]').getAttribute('title').catch(() => null),
        projectName: await row.locator('td[data-testid="data-projectName"]').getAttribute('title').catch(() => null),
      });
    }
    return result;
  }
}
