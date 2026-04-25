import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

const newStatus = config.randomDate;
const errorText = 'Stored Location with such name already exists';

test.describe('Materials @S48382f8a', () => {
  test('Add custom statuses to Stored Location dropdown @T719e9910', async ({ createMaterialsPage, createProjectPage, page }) => {
    await lambdaSetName(page, 'Add custom statuses to Stored Location dropdown');
    try {
      await createProjectPage.goToProjectList(config.superAdmin, config.companyName);
      await createProjectPage.goToView(config.projectStatus);
      await createMaterialsPage.goToTab(config.materials);
      await createMaterialsPage.openMaterialsAddMaterialsForm();
      await createMaterialsPage.addCustomStatusInMaterials(false, true, false, newStatus);
      await createMaterialsPage.clickElement('#btnCancelMobile');
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('It is not possible to add Stored Location with duplicated names @Tdef27e09', async ({ createMaterialsPage, createProjectPage, page }) => {
    await lambdaSetName(page, 'It is not possible to add Stored Location with duplicated names');
    try {
      await createProjectPage.goToProjectList(config.superAdmin, config.companyName);
      await createProjectPage.goToView(config.projectStatus);
      await createMaterialsPage.goToTab(config.materials);
      await createMaterialsPage.openMaterialsAddMaterialsForm();
      await createMaterialsPage.addCustomStatusInMaterials(false, false, false, newStatus);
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

  test('Delete custom statuses from Stored Location dropdown @T7c4142a2', async ({ createMaterialsPage, createProjectPage, page }) => {
    await lambdaSetName(page, 'Delete custom statuses from Stored Location dropdown');
    try {
      await createProjectPage.goToProjectList(config.superAdmin, config.companyName);
      await createProjectPage.goToView(config.projectStatus);
      await createMaterialsPage.goToTab(config.materials);
      await createMaterialsPage.openMaterialsAddMaterialsForm();
      await createMaterialsPage.deletCustomStatusInMaterials(false, false, newStatus);
      await createMaterialsPage.clickElement('#btnCancelMobile');
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });
});
