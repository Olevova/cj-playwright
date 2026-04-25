import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';
import { createMaterial } from '../../utils/materialsHelper';

const firstMaterials = config.randomDateFunc();
const secondMaterials = config.randomDateFunc();
const thirdMaterials = config.randomDateFunc();
const arrayMaterials = [firstMaterials, secondMaterials, thirdMaterials];

test.describe('Materials @S48382f8a', () => {
  test.use({ storageState: 'auth-storage/pm.json' });

  test('Verify that materials can be added successfully by SA, CA, or Manager roles @Ta1b9539d', async ({ createMaterialsPage, createProjectPage, page }) => {
    await lambdaSetName(page, 'Verify that materials can be added successfully by SA, CA, or Manager roles');
    try {
      await createMaterial(createMaterialsPage, createProjectPage, {
        projectName: config.projectNameForUserManager,
        user: config.projectRoleManager,
        tag: firstMaterials,
        unit: config.unit.SF,
        supplier: config.supplierManager,
        area: config.areaMT,
        submittalStatus: config.SubmittalStatus.Submitted,
        orderStatus: config.OrderStatus.POSubmitted,
      });
      await createMaterial(createMaterialsPage, createProjectPage, {
        projectName: config.projectNameForUserManager,
        user: config.projectRoleManager,
        tag: secondMaterials,
        unit: config.unit.SF,
        supplier: config.supplier,
        area: config.areaMT,
        submittalStatus: config.SubmittalStatus.ApprovedAsNoted,
        orderStatus: config.OrderStatus.PartiallyOrdered,
        paymentStatus: config.materialPaymentStatusPaid,
      });
      await createMaterial(createMaterialsPage, createProjectPage, {
        projectName: config.projectNameForUserManager,
        user: config.projectRoleManager,
        tag: thirdMaterials,
        unit: config.unit.SF,
        supplier: config.supplier,
        area: config.areaMT,
        submittalStatus: config.SubmittalStatus.Rejected,
        orderStatus: config.OrderStatus.Ordered,
        paymentStatus: config.materialPaymentStatusPaid,
      });
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Verify that filtering is performed by Submittal status @Te5bfc492', async ({ createMaterialsPage, createProjectPage, page }) => {
    await lambdaSetName(page, 'Verify that filtering is performed by Submittal status');
    try {
      await createProjectPage.goToView(config.projectNameForUserManager);
      await createMaterialsPage.goToTab(config.materials);
      const startCount = await createMaterialsPage.numberOfItemsInTheList('td[data-testid="data-tag"]');
      await createMaterialsPage.filterMaterials(config.SubmittalStatus.Submitted);
      const endCount = await createMaterialsPage.numberOfItemsInTheList('td[data-testid="data-tag"]').catch(() => null);
      expect(
        endCount === null || startCount > endCount,
        'Filtering by Submittal status should reduce the list or return empty result'
      ).toBe(true);
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Verify that filtering is performed by Order status @Ta8acc167', async ({ createMaterialsPage, createProjectPage, page }) => {
    await lambdaSetName(page, 'Verify that filtering is performed by Order status');
    try {
      await createProjectPage.goToView(config.projectNameForUserManager);
      await createMaterialsPage.goToTab(config.materials);
      const startCount = await createMaterialsPage.numberOfItemsInTheList('td[data-testid="data-tag"]');
      await createMaterialsPage.filterMaterials(false, config.OrderStatus.POSubmitted);
      const endCount = await createMaterialsPage.numberOfItemsInTheList('td[data-testid="data-tag"]').catch(() => null);
      expect(
        endCount === null || startCount > endCount,
        'Filtering by Order status should reduce the list or return empty result'
      ).toBe(true);
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Verify that filtering is performed by Payment status @T0fe6ccfc', async ({ createMaterialsPage, createProjectPage, page }) => {
    await lambdaSetName(page, 'Verify that filtering is performed by Payment status');
    try {
      await createProjectPage.goToView(config.projectNameForUserManager);
      await createMaterialsPage.goToTab(config.materials);
      const startCount = await createMaterialsPage.numberOfItemsInTheList('td[data-testid="data-tag"]');
      await createMaterialsPage.filterMaterials(false, false, config.materialPaymentStatusPaid);
      const endCount = await createMaterialsPage.numberOfItemsInTheList('td[data-testid="data-tag"]').catch(() => null);
      expect(
        endCount === null || startCount > endCount,
        'Filtering by Payment status should reduce the list or return empty result'
      ).toBe(true);
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Verify that multiple filters can be applied simultaneously @T940abe0c @Tea572264', async ({ createMaterialsPage, createProjectPage, page }) => {
    await lambdaSetName(page, 'Verify that multiple filters can be applied simultaneously');
    try {
      await createProjectPage.goToView(config.projectNameForUserManager);
      await createMaterialsPage.goToTab(config.materials);
      const startCount = await createMaterialsPage.numberOfItemsInTheList('td[data-testid="data-tag"]');
      await createMaterialsPage.filterMaterials(
        config.SubmittalStatus.ApprovedAsNoted,
        config.OrderStatus.PartiallyOrdered,
        config.materialPaymentStatusPaid
      );
      const endCount = await createMaterialsPage.numberOfItemsInTheList('td[data-testid="data-tag"]').catch(() => null);
      expect(
        endCount === null || startCount > endCount,
        'Multiple filters should reduce the list or return empty result'
      ).toBe(true);
      await createMaterialsPage.filter.clearAllFilters();
      const countAfterClear = await createMaterialsPage.numberOfItemsInTheList('td[data-testid="data-tag"]');
      expect(startCount).toBe(countAfterClear);
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Search the material by ID, Tag, Supplier @Tadf8a156', async ({ createMaterialsPage, createProjectPage, page }) => {
    await lambdaSetName(page, 'Search the material by ID, Tag, Supplier');
    try {
      await createProjectPage.goToView(config.projectNameForUserManager);
      await createMaterialsPage.goToTab(config.materials);
      const materialId = await createMaterialsPage.materialIdCells.first().innerText();
      const initialCount = await createMaterialsPage.numberOfItemsInTheList('td[data-testid="data-tag"]');
      await createMaterialsPage.searchMaterial({ tag: firstMaterials });
      await createMaterialsPage.waitListDate('td[data-testid="data-tag"]', initialCount);
      await createMaterialsPage.searchMaterial({ id: Number(materialId) });
      await createMaterialsPage.waitListDate('td[data-testid="data-tag"]', initialCount);
      await createMaterialsPage.searchMaterial({ supplier: config.supplierManager });
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Sort the material by id fields @T62f52841', async ({ createMaterialsPage, createProjectPage, page }) => {
    await lambdaSetName(page, 'Sort the material by id fields');
    try {
      await createProjectPage.goToView(config.projectNameForUserManager);
      await createMaterialsPage.goToTab(config.materials);
      await createMaterialsPage.waitListDate('td[data-testid="data-tag"]', 2);
      const sortResult = await createMaterialsPage.sortMaterialsById(true);
      expect(sortResult, 'Sorting from smaller to larger should work correctly').toBe(true);
      await createMaterialsPage.waitListDate('td[data-testid="data-tag"]', 2);
      const sortResult2 = await createMaterialsPage.sortMaterialsById(false);
      expect(sortResult2, 'Sorting from larger to smaller should work correctly').toBe(true);
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Multiple orders can be deleted by clicking Delete button from... menu @T8afaff29', async ({ createMaterialsPage, createProjectPage, page }) => {
    await lambdaSetName(page, 'Multiple orders can be deleted by clicking Delete button from... menu');
    try {
      await createProjectPage.goToView(config.projectNameForUserManager);
      await createMaterialsPage.goToTab(config.materials);
      await createMaterialsPage.waitListDate('td[data-testid="data-tag"]', 2);
      await createMaterialsPage.table.checkElFromArrayInListNewTable(arrayMaterials, 'td[data-testid="data-tag"]');
      await createMaterialsPage.table.bulkDeleteSelected();
      await createMaterialsPage.notificationCheck();
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });
});
