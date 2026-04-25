import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

const newStatus = config.randomDate;
const errorText = 'Name already in use';

test.describe('Materials @S48382f8a', () => {
  test('Add custom statuses to Unit dropdown @Tdeaf1afa', async ({ createMaterialsPage, createProjectPage, page }) => {
    await lambdaSetName(page, 'Add custom statuses to Unit dropdown');
    try {
      await createProjectPage.goToProjectList(config.superAdmin, config.companyName);
      await createProjectPage.goToView(config.projectStatus);
      await createMaterialsPage.goToTab(config.materials);
      await createMaterialsPage.openMaterialsAddMaterialsForm();
      await createMaterialsPage.addCustomStatusInMaterials(newStatus);
      await createMaterialsPage.clickElement('#btnCancelMobile');
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('It is not possible to add units with duplicated names @Tbb920db6', async ({ createMaterialsPage, createProjectPage, page }) => {
    await lambdaSetName(page, 'It is not possible to add units with duplicated names');
    try {
      await createProjectPage.goToProjectList(config.superAdmin, config.companyName);
      await createProjectPage.goToView(config.projectStatus);
      await createMaterialsPage.goToTab(config.materials);
      await createMaterialsPage.openMaterialsAddMaterialsForm();
      await createMaterialsPage.addCustomStatusInMaterials(newStatus, false);
      const errorMsgArray = await createMaterialsPage.getLocatorsTextArray('.small-error-text-field');
      expect(errorMsgArray.length).toBeGreaterThan(0);
      for (const er of errorMsgArray) {
        expect(er).toBe(errorText);
      }
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Delete custom statuses from Unit dropdown @T4fd0bfd8', async ({ createMaterialsPage, createProjectPage, page }) => {
    await lambdaSetName(page, 'Delete custom statuses from Unit dropdown');
    try {
      await createProjectPage.goToProjectList(config.superAdmin, config.companyName);
      await createProjectPage.goToView(config.projectStatus);
      await createMaterialsPage.goToTab(config.materials);
      await createMaterialsPage.openMaterialsAddMaterialsForm();
      await createMaterialsPage.deletCustomStatusInMaterials(newStatus);
      await createMaterialsPage.clickElement('#btnCancelMobile');
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });
});
