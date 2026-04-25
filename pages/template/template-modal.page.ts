import type { Page, Locator } from 'playwright';
import { TemplatePage } from './template.page';

export class TemplateModalPage extends TemplatePage {
  private modalType: 'import' | 'export' | null = null;

  private readonly modalForm: Locator;
  private readonly modalTitle: Locator;
  private readonly modalSubmitBtn: Locator;
  private readonly modalCancelBtn: Locator;
  private readonly templateModalCloseBtn: Locator;
  private readonly selectAllBtn: Locator;
  private readonly unselectBtn: Locator;
  private readonly importSearchInput: Locator;
  private readonly templateListItems: Locator;
  private readonly templateCardNames: Locator;
  private readonly templateCheckboxes: Locator;
  private readonly templateArrows: Locator;

  constructor(page: Page) {
    super(page);
    this.modalForm        = page.locator('app-template-modal, .template-modal-form');
    this.modalTitle       = page.locator('.modal-title, .template-modal__title');
    this.modalSubmitBtn   = page.locator('[data-testid="modal-submit-btn"], .modal-submit-btn').first();
    this.modalCancelBtn   = page.locator('[data-testid="modal-cancel-btn"], .modal-cancel-btn').first();
    this.templateModalCloseBtn = page.locator('#btnCloseModal');
    this.selectAllBtn     = page.locator('[data-testid="select-all-btn"], .select-all-btn').first();
    this.unselectBtn      = page.locator('[data-testid="unselect-btn"], .unselect-btn').first();
    this.importSearchInput = page.locator('[data-testid="import-search-input"], .import-search-input').first();
    this.templateListItems = page.locator('.template-list__item, [data-testid="template-item"]');
    this.templateCardNames = page.locator('.template-card__name, [data-testid="template-name"]');
    this.templateCheckboxes = page.locator('.template-checkbox input[type="checkbox"]');
    this.templateArrows   = page.locator('.template-arrow, [data-testid="template-arrow"]');
  }

  /** Waits for the modal and detects its type (import | export). */
  async waitForModalAndDetectType(): Promise<'import' | 'export'> {
    await this.modalForm.waitFor({ state: 'visible' });
    await this.modalTitle.waitFor({ state: 'visible' });
    const title = await this.modalTitle.innerText();
    if (title.includes('Import')) {
      this.modalType = 'import';
    } else if (title.includes('Export')) {
      this.modalType = 'export';
    } else {
      throw new Error(`Unknown modal type. Title: "${title}"`);
    }
    return this.modalType;
  }

  /** Returns the current detected modal type. */
  getModalType(): 'import' | 'export' {
    if (!this.modalType) throw new Error('Modal type not detected. Call waitForModalAndDetectType() first.');
    return this.modalType;
  }

  /** Selects source project (Import only). */
  async selectSourceProject(projectName: string): Promise<void> {
    if (this.modalType !== 'import') throw new Error('Source Project is only available in Import modal');
    await this.selectFromDropdown('Source Project', projectName);
  }

  /** Selects created-by user (Import only). */
  async selectCreatedBy(userName: string): Promise<void> {
    if (this.modalType !== 'import') throw new Error('Created By is only available in Import modal');
    await this.selectFromDropdown('Select User', userName);
  }

  /** Searches templates by name (Import only). */
  async searchTemplatesByName(searchText: string): Promise<void> {
    if (this.modalType !== 'import') throw new Error('Search is only available in Import modal');
    await this.importSearchInput.fill(searchText);
  }

  /** Clears the search input (Import only). */
  async clearSearch(): Promise<void> {
    if (this.modalType !== 'import') throw new Error('Search clear is only available in Import modal');
    await this.importSearchInput.fill('');
  }

  /** Clicks "Select All" button. */
  async selectAllTemplates(): Promise<void> {
    await this.selectAllBtn.click();
  }

  /** Clicks "Unselect All" button. */
  async unselectAllTemplates(): Promise<void> {
    await this.unselectBtn.click();
  }

  /** Selects a template by name. */
  async selectTemplateByName(templateName: string): Promise<void> {
    await this.templateListItems.first().waitFor({ state: 'visible' });
    const items = await this.templateListItems.all();
    for (const item of items) {
      const name = (await item.locator('.template-card__name, [data-testid="template-name"]').innerText()).trim();
      if (name === templateName.trim()) {
        await item.locator('.template-checkbox span, input[type="checkbox"]').first().click();
        return;
      }
    }
    throw new Error(`Template "${templateName}" not found`);
  }

  /** Selects multiple templates by name. */
  async selectTemplatesByNames(templateNames: string[]): Promise<void> {
    for (const name of templateNames) {
      await this.selectTemplateByName(name);
    }
  }

  /** Expands a template to show its areas. */
  async expandTemplate(templateName: string): Promise<void> {
    await this.templateListItems.first().waitFor({ state: 'visible' });
    const items = await this.templateListItems.all();
    for (const item of items) {
      const name = (await item.locator('.template-card__name, [data-testid="template-name"]').innerText()).trim();
      if (name === templateName.trim()) {
        try {
          await item.locator('.template-arrow, [data-testid="template-arrow"]').click();
        } catch {
          // No arrow / already expanded
        }
        return;
      }
    }
    throw new Error(`Template "${templateName}" not found`);
  }

  /** Returns all template names in the modal. */
  async getAllTemplateNames(): Promise<string[]> {
    await this.templateListItems.first().waitFor({ state: 'visible' });
    const items = await this.templateListItems.all();
    const names: string[] = [];
    for (const item of items) {
      const name = (await item.locator('.template-card__name, [data-testid="template-name"]').innerText()).trim();
      names.push(name);
    }
    return names;
  }

  /** Gets the count from the Unselect button text. */
  async getSelectedTemplatesCount(): Promise<number> {
    const text = await this.unselectBtn.innerText();
    const match = text.match(/Unselect\s*\((\d+)\)/);
    return match ? parseInt(match[1], 10) : 0;
  }

  /** Verifies selected templates count. */
  async verifySelectedTemplatesCount(expectedCount: number): Promise<void> {
    const actual = await this.getSelectedTemplatesCount();
    if (actual !== expectedCount) {
      throw new Error(`Expected ${expectedCount} selected templates, got ${actual}`);
    }
  }

  /** Submits the modal form. */
  async submit(): Promise<void> {
    await this.modalSubmitBtn.click();
    await this.waitForSuccess();
  }

  /** Cancels the modal form. */
  async cancel(): Promise<void> {
    await this.modalCancelBtn.click();
  }

  /** Closes modal via X button. */
  async close(): Promise<void> {
    await this.templateModalCloseBtn.click();
  }

  /** Performs a complete import workflow. */
  async performImport(options: {
    sourceProject?: string | null;
    createdBy?: string | null;
    searchText?: string | null;
    templateNames?: string[] | null;
    selectAll?: boolean;
    submit?: boolean;
    verifySelection?: boolean;
  } = {}): Promise<void> {
    const { sourceProject, createdBy, searchText, templateNames, selectAll = false, submit = true, verifySelection = true } = options;
    await this.waitForModalAndDetectType();
    if (this.modalType !== 'import') throw new Error('performImport() can only be used with Import modal');
    if (sourceProject) await this.selectSourceProject(sourceProject);
    if (createdBy)     await this.selectCreatedBy(createdBy);
    if (searchText)    await this.searchTemplatesByName(searchText);
    if (selectAll) {
      await this.selectAllTemplates();
      if (verifySelection) {
        const allNames = await this.getAllTemplateNames();
        await this.verifySelectedTemplatesCount(allNames.length);
      }
    } else if (templateNames?.length) {
      await this.selectTemplatesByNames(templateNames);
      if (verifySelection) await this.verifySelectedTemplatesCount(templateNames.length);
    }
    if (submit) await this.submit();
  }

  /** Performs a complete export workflow. */
  async performExport(options: {
    templateNames?: string[] | null;
    selectAll?: boolean;
    submit?: boolean;
    verifySelection?: boolean;
  } = {}): Promise<void> {
    const { templateNames, selectAll = false, submit = true, verifySelection = true } = options;
    await this.waitForModalAndDetectType();
    if (this.modalType !== 'export') throw new Error('performExport() can only be used with Export modal');
    if (selectAll) {
      await this.selectAllTemplates();
      if (verifySelection) {
        const allNames = await this.getAllTemplateNames();
        await this.verifySelectedTemplatesCount(allNames.length);
      }
    } else if (templateNames?.length) {
      await this.selectTemplatesByNames(templateNames);
      if (verifySelection) await this.verifySelectedTemplatesCount(templateNames.length);
    }
    if (submit) await this.submit();
  }

  /** Auto-detects modal type and calls appropriate method. */
  async perform(options: {
    sourceProject?: string | null;
    createdBy?: string | null;
    searchText?: string | null;
    templateNames?: string[] | null;
    selectAll?: boolean;
    submit?: boolean;
    verifySelection?: boolean;
  } = {}): Promise<void> {
    await this.waitForModalAndDetectType();
    if (this.modalType === 'import') {
      await this.performImport(options);
    } else {
      await this.performExport(options);
    }
  }
}
