import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';
import { createMaterial, createMaterialsData } from '../../utils/materialsHelper';

const firstEditEl = config.randomDate;
const rendomMaterialData = createMaterialsData();

test.describe('Materials @S48382f8a', () => {
  test.describe('Company Admin', () => {
    test.use({ storageState: 'auth-storage/ca.json' });

    test('Add materials with all required fields @T8fbddcce @regression', async ({ createMaterialsPage, createProjectPage, page }) => {
      await lambdaSetName(page, 'Add materials with all required fields');
      try {
        await createMaterial(createMaterialsPage, createProjectPage, {
          projectName: config.projectNameForUserMember,
          user: config.companyUser,
          tag: config.tagMT,
          unit: config.unit.SF,
          supplier: config.supplier,
          area: config.areaMT,
          submittalStatus: config.SubmittalStatus.Submitted,
          orderStatus: config.OrderStatus.POSubmitted,
        });
        await lambdaSetStatus(page, 'passed');
      } catch (error) {
        await lambdaSetStatus(page, 'failed');
        throw error;
      }
    });

    test('Add material with all fields @Tdce99f75 @regression', async ({ createMaterialsPage, createProjectPage, page }) => {
      await lambdaSetName(page, 'Add material with all fields');
      try {
        await createProjectPage.goToView(config.projectNameForUserMember);
        await createMaterialsPage.goToTab(config.materials);
        await createMaterialsPage.openMaterialsAddMaterialsForm();
        const materialFormData = { save: true, ...rendomMaterialData };
        await createMaterialsPage.fillOrUpdateMaterialsFields(materialFormData);
        await createMaterialsPage.verifyMaterialFormData(rendomMaterialData.tag, materialFormData);
        await lambdaSetStatus(page, 'passed');
      } catch (error) {
        await lambdaSetStatus(page, 'failed');
        throw error;
      }
    });

    test('Verify that the Submittal Status can be changed directly from the table @Te0c57a0b @regression', async ({ createMaterialsPage, createProjectPage, page }) => {
      await lambdaSetName(page, 'Verify that the Submittal Status can be changed directly from the table');
      try {
        await createProjectPage.goToView(config.projectNameForUserMember);
        await createMaterialsPage.goToTab(config.materials);
        await createMaterialsPage.changeMaterialsStatusInTable({
          materials: config.tagMT,
          submittalStatus: config.SubmittalStatus.ApprovedAsNoted,
        });
        const status = await createMaterialsPage.checkMaterialsStatusInTable(config.tagMT);
        expect(status.Submittal).toBe(config.SubmittalStatus.ApprovedAsNoted);
        await lambdaSetStatus(page, 'passed');
      } catch (error) {
        await lambdaSetStatus(page, 'failed');
        throw error;
      }
    });

    test('Materials can be opened by ID for CA @Tea42cff5 @regression', async ({ createMaterialsPage, createProjectPage, page }) => {
      await lambdaSetName(page, 'Materials can be opened by ID for SA, CA, PM');
      try {
        await createProjectPage.goToView(config.projectNameForUserMember);
        await createMaterialsPage.goToTab(config.materials);
        await createMaterialsPage.openMaterialFormBy({ tag: true });
        const formMissing = await createMaterialsPage.checkMissingElement('.backdrop .form-invite', 2000);
        expect(formMissing, "Materials can't be opened by tag for CA").toBe(false);
        await lambdaSetStatus(page, 'passed');
      } catch (error) {
        await lambdaSetStatus(page, 'failed');
        throw error;
      }
    });

    test('Update the materials @T6a810369 @regression', async ({ createMaterialsPage, createProjectPage, page }) => {
      await lambdaSetName(page, 'Update the materials');
      try {
        await createProjectPage.goToView(config.projectNameForUserMember);
        await createMaterialsPage.goToTab(config.materials);
        await createMaterialsPage.waitListDate('td[data-testid="data-tag"]', 1);
        await createMaterialsPage.openMaterialFormViaThreeDotsMenu({ tag: rendomMaterialData.tag });
        await createMaterialsPage.fillOrUpdateMaterialsFields({ save: true, tag: firstEditEl, isUpdate: true });
        await createMaterialsPage.openMaterialFormBy({ tag: config.tagMT });
        await createMaterialsPage.fillOrUpdateMaterialsFields({ save: true, description: firstEditEl, isUpdate: true });
        const dataAfterEdit = await createMaterialsPage.getMaterialRowData(config.tagMT);
        expect(dataAfterEdit['description'], 'Description was not updated').toBe(firstEditEl);
        await lambdaSetStatus(page, 'passed');
      } catch (error) {
        await lambdaSetStatus(page, 'failed');
        throw error;
      }
    });

    test('Multiple orders can be deleted by clicking Delete button from... menu @T8afaff29 @regression', async ({ createMaterialsPage, createProjectPage, page }) => {
      await lambdaSetName(page, 'Multiple orders can be deleted by clicking Delete button from... menu');
      const checkArray = [config.tagMT, firstEditEl];
      try {
        await createProjectPage.goToView(config.projectNameForUserMember);
        await createMaterialsPage.goToTab(config.materials);
        await createMaterialsPage.waitListDate('td[data-testid="data-tag"]', 2);
        await createMaterialsPage.table.checkElFromArrayInListNewTable(checkArray, 'td[data-testid="data-tag"]');
        await createMaterialsPage.table.bulkDeleteSelected();
        await createMaterialsPage.notificationCheck();
        await lambdaSetStatus(page, 'passed');
      } catch (error) {
        await lambdaSetStatus(page, 'failed');
        throw error;
      }
    });
  });

  test.describe('Super Admin', () => {
    test('Verify that the Order Status can be changed directly from the table @Tbf4f64c8 @regression', async ({ createMaterialsPage, createProjectPage, page }) => {
      await lambdaSetName(page, 'Verify that the Order Status can be changed directly from the table');
      try {
        await createProjectPage.goToProjectList(config.superAdmin, config.companyName);
        await createProjectPage.goToView(config.projectNameForUserMember);
        await createMaterialsPage.goToTab(config.materials);
        await createMaterialsPage.changeMaterialsStatusInTable({
          materials: config.tagMT,
          orderStatus: config.OrderStatus.Ordered,
        });
        const status = await createMaterialsPage.checkMaterialsStatusInTable(config.tagMT);
        expect(status.Order).toBe(config.OrderStatus.Ordered);
        await lambdaSetStatus(page, 'passed');
      } catch (error) {
        await lambdaSetStatus(page, 'failed');
        throw error;
      }
    });
  });

  test.describe('Member', () => {
    test.use({ storageState: 'auth-storage/member.json' });

    test('Verify that the "…" menu is not visible for Member role @T0f836fec @T11da5080 @regression', async ({ createMaterialsPage, createProjectPage, page }) => {
      await lambdaSetName(page, 'Verify that the "…" menu is not visible for Member role');
      try {
        await createProjectPage.goToView(config.projectNameForUserMember);
        await createMaterialsPage.goToTab(config.materials);
        await createMaterialsPage.waitListDate('td[data-testid="data-tag"]', 2);
        const menuMissing = await createMaterialsPage.checkMissingElement('#dotsMenu');
        expect(menuMissing, '"…" menu is visible for Member').toBe(true);
        await lambdaSetStatus(page, 'passed');
      } catch (error) {
        await lambdaSetStatus(page, 'failed');
        throw error;
      }
    });

    test('Verify that the "Add material" button cannot be accessed for Member @T55841d23 @regression', async ({ createMaterialsPage, createProjectPage, page }) => {
      await lambdaSetName(page, 'Verify that the "Add material" button cannot be accessed for Member');
      try {
        await createProjectPage.goToView(config.projectNameForUserMember);
        await createMaterialsPage.goToTab(config.materials);
        await createMaterialsPage.waitListDate('td[data-testid="data-tag"]', 2);
        const btnMissing = await createMaterialsPage.checkMissingElement('#btnCreate');
        expect(btnMissing, "'Add material' button is visible for Member").toBe(true);
        await lambdaSetStatus(page, 'passed');
      } catch (error) {
        await lambdaSetStatus(page, 'failed');
        throw error;
      }
    });

    test('Materials can be opened by ID or Name for Member @T00d7aa1f @regression', async ({ createMaterialsPage, createProjectPage, page }) => {
      await lambdaSetName(page, 'Materials can be opened by ID or Name for Member');
      try {
        await createProjectPage.goToView(config.projectNameForUserMember);
        await createMaterialsPage.goToTab(config.materials);
        await createMaterialsPage.openMaterialFormBy({ id: true });
        const formMissing = await createMaterialsPage.checkMissingElement('.backdrop .form-invite', 2000);
        expect(formMissing, 'Materials can be opened by ID for member').toBe(false);
        await lambdaSetStatus(page, 'passed');
      } catch (error) {
        await lambdaSetStatus(page, 'failed');
        throw error;
      }
    });
  });
});
