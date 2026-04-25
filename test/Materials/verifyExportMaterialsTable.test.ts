import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';
import { createMaterial, cleanupMaterial } from '../../utils/materialsHelper';

const materialTag = config.randomDateFunc();
const secondMaterials = config.randomDateFunc();

test.describe('Materials @S48382f8a', () => {
  test.use({ storageState: 'auth-storage/ca.json' });

  test('Add materials with all required fields @T8fbddcce', async ({ createMaterialsPage, createProjectPage, page }) => {
    await lambdaSetName(page, 'Add materials with all required fields');
    try {
      await createMaterial(createMaterialsPage, createProjectPage, {
        projectName: config.projectDone,
        user: config.systemRoleAdmin,
        tag: materialTag,
        unit: config.unit.SF,
        supplier: config.supplier,
        area: config.areaMT,
        submittalStatus: config.SubmittalStatus.Submitted,
        orderStatus: config.OrderStatus.POSubmitted,
      });
      await createMaterial(createMaterialsPage, createProjectPage, {
        projectName: config.projectDone,
        user: config.systemRoleAdmin,
        tag: secondMaterials,
        unit: config.unit.SF,
        supplier: config.supplier,
        area: config.areaMT,
        submittalStatus: config.SubmittalStatus.ApprovedAsNoted,
        orderStatus: config.OrderStatus.PartiallyOrdered,
        paymentStatus: config.materialPaymentStatusPaid,
      });
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Verify export for Materials table by Submittal Status, Order Status, Payment Status, and combined filters @T5c1b8464', async ({ createMaterialsPage, createProjectPage, page }) => {
    await lambdaSetName(page, 'Verify export for Materials table by Submittal Status, Order Status, Payment Status, and combined filters');
    try {
      await createProjectPage.goToView(config.projectDone);
      await createMaterialsPage.goToTab(config.materials);
      await createMaterialsPage.filterMaterials(false, config.OrderStatus.POSubmitted);
      const res = await createMaterialsPage.exportAndVerifyMaterialsTable();
      expect(res.matched, 'Exported data does not match filtered data').toBe(true);
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Verify export after sorting Materials table by ID @T7b8ebd96', async ({ createMaterialsPage, createProjectPage, page }) => {
    await lambdaSetName(page, 'Verify export after sorting Materials table by ID');
    try {
      await createProjectPage.goToView(config.projectDone);
      await createMaterialsPage.goToTab(config.materials);
      await createMaterialsPage.waitListDate('td[data-testid="data-tag"]', 2);
      await createMaterialsPage.sortMaterialsById(true);
      const res = await createMaterialsPage.exportAndVerifyMaterialsTable();
      expect(res.matched, 'Exported data does not match sorted data').toBe(true);
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Verify export for Materials table after Search by ID @Tb4a14310', async ({ createMaterialsPage, createProjectPage, page }) => {
    await lambdaSetName(page, 'Verify export for Materials table after Search by ID');
    try {
      await createProjectPage.goToView(config.projectDone);
      await createMaterialsPage.goToTab(config.materials);
      await createMaterialsPage.enterSearchText(materialTag);
      await createMaterialsPage.waitListDate('td[data-testid="data-tag"]', 1);
      const res = await createMaterialsPage.exportAndVerifyMaterialsTable();
      expect(res.matched, 'Exported data does not match filtered data').toBe(true);
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Delete materials @T4a4efcdc', async ({ createMaterialsPage, createProjectPage, page }) => {
    await lambdaSetName(page, 'Delete materials');
    try {
      await cleanupMaterial(
        createMaterialsPage,
        createProjectPage,
        config.projectDone,
        config.companyUser,
        materialTag
      );
      await cleanupMaterial(
        createMaterialsPage,
        createProjectPage,
        config.projectDone,
        config.companyUser,
        secondMaterials
      );
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });
});
