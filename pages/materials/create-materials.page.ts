import type { Page, Locator } from 'playwright';
import { expect } from '@playwright/test';
import { BasePage } from '../base.page';
import { TableComponent } from '../components/table.component';
import { FilterComponent } from '../components/filter.component';
import { SortComponent } from '../components/sort.component';

export class CreateMaterialsPage extends BasePage {
  readonly table: TableComponent;
  readonly filter: FilterComponent;
  readonly sort: SortComponent;

  readonly materialTagCells: Locator;
  readonly materialIdCells: Locator;

  private readonly materialsLink: Locator;
  private readonly createMaterialBtn: Locator;
  private readonly materialSubmitBtn: Locator;
  private readonly cancelMobileBtn: Locator;
  private readonly closeMobileBtn: Locator;
  private readonly confirmDeleteBtn: Locator;
  private readonly materialTagInput: Locator;
  private readonly materialDescInput: Locator;
  private readonly materialSupplierInput: Locator;
  private readonly materialAreaInput: Locator;
  private readonly materialEtaInput: Locator;
  private readonly materialGrossQtyInput: Locator;
  private readonly materialOrderQtyInput: Locator;
  private readonly materialOrderDateInput: Locator;
  private readonly materialReceivedQtyInput: Locator;
  private readonly materialNotesInput: Locator;
  private readonly materialFileInput: Locator;
  private readonly materialSubmittalStatusCells: Locator;
  private readonly materialOrderStatusCells: Locator;
  private readonly materialStatusMenuItems: Locator;
  private readonly materialCreateOptionInput: Locator;
  private readonly materialCreateOptionSaveBtn: Locator;
  private readonly materialCustomStatusOptions: Locator;
  private readonly materialDeleteItemBtns: Locator;
  private readonly materialAddNewOptionBtns: Locator;
  private readonly uploadErrorCells: Locator;
  private readonly materialTableRows: Locator;
  private readonly firstTableRow: Locator;

  constructor(page: Page) {
    super(page);
    this.table  = new TableComponent(page);
    this.filter = new FilterComponent(page);
    this.sort   = new SortComponent(page);

    this.materialsLink              = page.getByRole('link', { name: /materials/i }).first();
    this.createMaterialBtn          = page.locator('button[data-testid="create-material"]').or(page.locator('#btnCreate')).first();
    this.materialSubmitBtn          = page.locator('#btnSubmitMobile');
    this.cancelMobileBtn            = page.locator('#btnCancelMobile');
    this.closeMobileBtn             = page.locator('#btnCloseMobile');
    this.confirmDeleteBtn           = page.locator('app-confirm-action-modal .btn-delete, app-confirm-delete-modal .btn-delete').first();

    this.materialTagInput           = page.locator('#tagNameMobile');
    this.materialDescInput          = page.locator('#materialDescription');
    this.materialSupplierInput      = page.locator('#supplierName');
    this.materialAreaInput          = page.locator('#areaName');
    this.materialEtaInput           = page.locator('#materialEtaDate');
    this.materialGrossQtyInput      = page.locator('#grossQtyName');
    this.materialOrderQtyInput      = page.locator('#orderQtyName');
    this.materialOrderDateInput     = page.locator('#materialOrderDate');
    this.materialReceivedQtyInput   = page.locator('#receivedQtyName');
    this.materialNotesInput         = page.locator('#materialNotes');
    this.materialFileInput          = page.locator('#fileInputMobile');

    this.materialTagCells           = page.locator('td[data-testid="data-tag"]');
    this.materialIdCells            = page.locator('td[data-testid="data-id"]');
    this.materialSubmittalStatusCells = page.locator('td[data-testid="data-submittalStatus"]');
    this.materialOrderStatusCells   = page.locator('td[data-testid="data-orderStatus"]');
    this.materialStatusMenuItems    = page.locator('.status-selector__item-label');
    this.materialCreateOptionInput  = page.locator('app-create-option-form .form-create-instead-btn input');
    this.materialCreateOptionSaveBtn = page.locator('#createUnitBtnDesk');
    this.materialCustomStatusOptions = page.locator('app-custom-select-option .option .material-unit-option');
    this.materialDeleteItemBtns     = page.locator('.select-option-hide-in-preview');
    this.materialAddNewOptionBtns   = page.locator('.select-dropdown-wrapper .add-all-container p');
    this.uploadErrorCells           = page.locator('.upload-file-error-text');
    this.materialTableRows          = page.locator('app-project-materials .data-table__row');
    this.firstTableRow              = page.locator('tr.data-table__row').first();
  }

  async goToMaterialsList(): Promise<void> {
    await this.materialsLink.click();
    await this.page.waitForURL(/materials/);
    await this.table.ensurePaginationSize('100');
  }

  async openMaterialsAddMaterialsForm(): Promise<void> {
    await this.createMaterialBtn.click();
    await this.materialSubmitBtn.waitFor({ state: 'visible' });
  }

  async fillOrUpdateMaterialsFields(options: {
    save?: boolean;
    notification?: boolean;
    tag?: string;
    description?: string | false;
    unit?: string;
    supplier?: string;
    area?: string;
    submittalStatus?: string;
    file?: string | false;
    orderStatus?: string;
    eta?: string | false;
    grossQty?: string | false;
    orderQty?: string | false;
    orderDate?: string | false;
    paymentStatus?: string | false;
    receivedQty?: string | false;
    location?: string | false;
    materialNotes?: string | false;
    fileSecondInput?: string | false;
    isUpdate?: boolean;
  } = {}): Promise<void> {
    const {
      save = false,
      notification = true,
      tag,
      description = false,
      unit,
      supplier,
      area,
      submittalStatus,
      file = false,
      orderStatus,
      eta = false,
      grossQty = false,
      orderQty = false,
      orderDate = false,
      paymentStatus = false,
      receivedQty = false,
      location = false,
      materialNotes = false,
      fileSecondInput = false,
      isUpdate = false,
    } = options;

    if (tag) {
      if (isUpdate) await this.clearInputAndWait(this.materialTagInput);
      await this.materialTagInput.fill(tag);
    }
    if (description) {
      if (isUpdate) await this.clearInputAndWait(this.materialDescInput);
      await this.materialDescInput.fill(description);
    }
    if (unit) {
      await this.selectFromDropdown('Select Unit', unit);
    }
    if (supplier) {
      if (isUpdate) await this.clearInputAndWait(this.materialSupplierInput);
      await this.materialSupplierInput.fill(supplier);
    }
    if (area) {
      if (isUpdate) await this.clearInputAndWait(this.materialAreaInput);
      await this.materialAreaInput.fill(area);
    }
    if (submittalStatus) {
      await this.selectFromDropdown('Select Submittal Status', submittalStatus);
    }
    if (eta) {
      if (isUpdate) await this.clearInputAndWait(this.materialEtaInput);
      await this.materialEtaInput.fill(eta);
    }
    if (grossQty) {
      if (isUpdate) await this.clearInputAndWait(this.materialGrossQtyInput);
      await this.materialGrossQtyInput.fill(grossQty);
    }
    if (orderQty) {
      if (isUpdate) await this.clearInputAndWait(this.materialOrderQtyInput);
      await this.materialOrderQtyInput.fill(orderQty);
    }
    if (orderDate) {
      if (isUpdate) await this.clearInputAndWait(this.materialOrderDateInput);
      await this.materialOrderDateInput.fill(orderDate);
    }
    if (orderStatus) {
      await this.selectFromDropdown('Select Order Status', orderStatus);
    }
    if (paymentStatus) {
      await this.selectFromDropdown('Select Payment Status', paymentStatus as string);
    }
    if (receivedQty) {
      if (isUpdate) await this.clearInputAndWait(this.materialReceivedQtyInput);
      await this.materialReceivedQtyInput.fill(receivedQty as string);
    }
    if (location && location !== 'No Location') {
      await this.selectFromDropdown('Select Location', location as string);
    }
    if (materialNotes) {
      if (isUpdate) await this.clearInputAndWait(this.materialNotesInput);
      await this.materialNotesInput.fill(materialNotes as string);
    }
    if (file) {
      await this.attachFile(this.materialFileInput, file as string);
    }
    if (fileSecondInput) {
      await this.attachFile(this.materialFileInput, fileSecondInput as string);
    }
    if (save) {
      await this.materialSubmitBtn.click();
      if (notification) await this.waitForSuccess();
    }
  }

  async deleteMaterials(tag: string): Promise<void> {
    await this.waitListDate(this.materialTagCells, 1);
    await this.table.openRowMenuAndSelect(tag, 'Delete');
    await this.confirmDeleteBtn.click();
    await this.notificationCheck();
  }

  async addCustomStatusInMaterials(
    unit: string | false = false,
    notification = true,
    payment: string | false = false,
    location: string | false = false,
    save = true
  ): Promise<void> {
    await this.materialSubmitBtn.waitFor({ state: 'visible' });
    const placeholder = unit
      ? 'Select Unit'
      : payment
        ? 'Select Payment Status'
        : 'Select Location';
    const text = (unit || payment || location) as string;
    await this.openDropdown(placeholder);
    const addBtn = this.materialAddNewOptionBtns.first();
    await addBtn.waitFor({ state: 'visible' });
    await addBtn.click();
    await this.materialCreateOptionInput.waitFor({ state: 'visible' });
    await this.materialCreateOptionInput.fill(text);
    if (save) {
      await this.materialCreateOptionSaveBtn.click();
    }
    if (notification) {
      await this.notificationCheck();
    }
  }

  async deletCustomStatusInMaterials(
    unit: string | false = false,
    payment: string | false = false,
    location: string | false = false
  ): Promise<void> {
    await this.materialSubmitBtn.waitFor({ state: 'visible' });
    const placeholder = unit
      ? 'Select Unit'
      : payment
        ? 'Select Payment Status'
        : 'Select Location';
    const text = (unit || payment || location) as string;
    await this.openDropdown(placeholder);
    await this.waitListDate(this.materialCustomStatusOptions, 2);
    const option = this.materialCustomStatusOptions.filter({ hasText: text }).first();
    await option.locator('.select-option-hide-in-preview').click();
    await this.notificationCheck();
  }

  async openMaterialFormViaThreeDotsMenu({ id = false, tag = false }: { id?: string | false; tag?: string | false } = {}): Promise<void> {
    await this.waitListDate(this.materialTagCells, 1);
    const identifier = (id || tag) as string;
    await this.table.openRowMenuAndSelect(identifier, 'Edit');
    await this.materialSubmitBtn.waitFor({ state: 'visible' });
  }

  async openMaterialFormBy({ id = false, tag = false }: { id?: string | boolean; tag?: string | boolean } = {}): Promise<void> {
    if (id === true) {
      await this.materialIdCells.first().click();
    } else if (typeof id === 'string') {
      await this.materialIdCells.filter({ hasText: id }).first().click();
    } else if (tag === true) {
      await this.materialTagCells.first().click();
    } else if (typeof tag === 'string') {
      await this.materialTagCells.filter({ hasText: tag }).first().click();
    }
  }

  async changeMaterialsStatusInTable({
    materials = false,
    submittalStatus,
    orderStatus,
  }: {
    materials?: string | false;
    submittalStatus?: string;
    orderStatus?: string;
  } = {}): Promise<void> {
    await this.waitListDate(this.materialTagCells, 1);
    const isSubmittal = !!submittalStatus;
    const targetStatus = (submittalStatus || orderStatus) as string;
    const statusTestId = isSubmittal ? 'data-submittalStatus' : 'data-orderStatus';

    let row: Locator;
    if (materials) {
      row = this.materialTableRows.filter({
        has: this.page.locator('td[data-testid="data-tag"]', { hasText: materials }),
      }).first();
    } else {
      row = this.materialTableRows.first();
    }
    await row.locator(`td[data-testid="${statusTestId}"]`).click();
    await this.materialStatusMenuItems.filter({ hasText: targetStatus }).first().click();
    await this.notificationCheck();
  }

  async checkMaterialsStatusInTable(materials: string): Promise<{ Submittal: string | null; Order: string | null }> {
    await this.waitListDate(this.materialTableRows, 1);
    const row = this.materialTableRows.filter({
      has: this.page.locator('td[data-testid="data-tag"]', { hasText: materials }),
    }).first();
    const submittal = await row.locator('td[data-testid="data-submittalStatus"]').innerText().catch(() => null);
    const order = await row.locator('td[data-testid="data-orderStatus"]').innerText().catch(() => null);
    return { Submittal: submittal, Order: order };
  }

  async filterMaterials(
    submittal?: string | false,
    order?: string | false,
    payment?: string | false
  ): Promise<void> {
    await this.filter.openFilterPanel();
    if (submittal) await this.filter.selectFilterOption('Select Submittal Status', submittal);
    if (order) await this.filter.selectFilterOption('Select Order Status', order);
    if (payment) await this.filter.selectFilterOption('Select Payment Status', payment as string);
    await this.filter.closeFilterPanel();
  }

  async sortMaterialsById(ascending = true): Promise<boolean> {
    return this.sort.sortTableItems(
      !ascending,
      false,
      'col-id',
      'td[data-testid="data-id"]'
    ) as Promise<boolean>;
  }

  async exportAndVerifyMaterialsTable(): Promise<{ tableData: string[]; exportData: unknown[]; matched: boolean }> {
    const tableData = await this.returnArrayOfItems(this.materialIdCells);
    const exportData = await this.exportMaterials();
    const matched = JSON.stringify(tableData) === JSON.stringify(exportData);
    if (!matched) throw new Error('Export verification failed: table data does not match exported data');
    return { tableData, exportData, matched };
  }

  async verifyMaterialFormData(searchValue: string, formData: Record<string, unknown>): Promise<Record<string, string>> {
    const actualData = await this.getMaterialRowData(searchValue, 'tag');
    const fieldMapping: Record<string, string> = {
      tag: 'tag', description: 'description', unit: 'unit', supplier: 'supplier',
      area: 'area', submittalStatus: 'submittalStatus', orderStatus: 'orderStatus',
      eta: 'eta', grossQty: 'grossQty', orderDate: 'orderDate',
      paymentStatus: 'paymentStatus', receivedQty: 'receivedQty',
      location: 'storedLocation', materialNotes: 'notes',
    };
    const errors: string[] = [];
    const skip = new Set(['save', 'isUpdate', 'file', 'fileSecondInput', 'orderQty', 'notification']);
    for (const formField in formData) {
      if (skip.has(formField)) continue;
      const tableField = fieldMapping[formField];
      if (!tableField) continue;
      const expected = String(formData[formField]);
      const actual = String((actualData as Record<string, string>)[tableField] ?? '');
      if (actual !== expected) errors.push(`${formField}: expected "${expected}", got "${actual}"`);
    }
    if (errors.length) throw new Error('Material form data verification failed:\n' + errors.join('\n'));
    return actualData as Record<string, string>;
  }

  async getUploadErrors(): Promise<string[]> {
    return this.returnArrayOfItems(this.uploadErrorCells);
  }

  async searchMaterial(opts: {
    id?: string | number | false;
    tag?: string | false;
    supplier?: string | false;
    clearSearching?: boolean;
  } = {}): Promise<void> {
    const { id = false, tag = false, supplier = false, clearSearching = true } = opts;
    const text = (id || tag || supplier) as string;
    if (!text) throw new Error('No search parameter provided');
    await this.enterSearchText(String(text));
    await this.firstTableRow.waitFor({ state: 'visible' });
    if (clearSearching) await this.clearSearchInput();
  }

  async getMaterialRowData(searchValue: string, searchBy: 'id' | 'name' | 'tag' = 'tag'): Promise<Record<string, string>> {
    const columnMap: Record<string, string> = { id: 'data-id', name: 'data-tag', tag: 'data-tag' };
    const searchColumn = columnMap[searchBy] ?? 'data-tag';
    const columns = [
      'data-id', 'data-tag', 'data-description', 'data-submittalStatus', 'data-orderStatus',
      'data-unit', 'data-supplier', 'data-area', 'data-eta', 'data-grossQty',
      'data-orderedQty', 'data-orderDate', 'data-paymentStatus', 'data-receivedQty',
      'data-storedLocation', 'data-notes',
    ];
    return this.table.getRowDataByColumn(searchValue, searchColumn, columns);
  }

  async exportMaterials(name = 'materials', column = 'Materials'): Promise<unknown[]> {
    return this.exportFile(name, column);
  }

  async checkMaterialCreated(name: string): Promise<void> {
    await this.checkItemCreated(this.materialTagCells, name);
  }

  async checkMaterialDeleted(name: string): Promise<void> {
    await this.checkItemDeleted(this.materialTagCells, name);
  }

  async attachLogo(fileName: string): Promise<void> {
    await this.attachFile(this.materialFileInput, fileName);
  }
}
