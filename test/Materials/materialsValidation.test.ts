import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Materials @S48382f8a', () => {
  test('Add materials without Tag specified @T552e656d', async ({ createMaterialsPage, createProjectPage, page }) => {
    await lambdaSetName(page, 'Add materials without Tag specified');
    try {
      await createProjectPage.goToProjectList(config.superAdmin, config.companyName);
      await createProjectPage.goToView(config.projectStatus);
      await createMaterialsPage.goToTab(config.materials);
      await createMaterialsPage.openMaterialsAddMaterialsForm();
      await createMaterialsPage.fillOrUpdateMaterialsFields({
        save: true,
        notification: false,
        unit: config.unit.SF,
        supplier: config.supplier,
        area: config.areaMT,
        submittalStatus: config.SubmittalStatus.Submitted,
        orderStatus: config.OrderStatus.POSubmitted,
      });
      const errorMsgArray = await createMaterialsPage.getLocatorsTextArray('.small-error-text-field');
      expect(errorMsgArray.length).toBeGreaterThan(0);
      for (const er of errorMsgArray) {
        expect(er).toBe(config.requiredField);
      }
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Add material without Submital data specified @Tc71f47e9', async ({ createMaterialsPage, createProjectPage, page }) => {
    await lambdaSetName(page, 'Add material without Submital data specified');
    try {
      await createProjectPage.goToProjectList(config.superAdmin, config.companyName);
      await createProjectPage.goToView(config.projectStatus);
      await createMaterialsPage.goToTab(config.materials);
      await createMaterialsPage.openMaterialsAddMaterialsForm();
      await createMaterialsPage.fillOrUpdateMaterialsFields({
        save: true,
        notification: false,
        tag: config.tagMT,
        orderStatus: config.OrderStatus.POSubmitted,
      });
      const errorMsgArray = await createMaterialsPage.getLocatorsTextArray('.small-error-text-field');
      expect(errorMsgArray.length).toBeGreaterThan(0);
      for (const er of errorMsgArray) {
        expect(er).toBe('This field is required');
      }
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('Cancel Material creation @Tfbf417a0', async ({ createMaterialsPage, createProjectPage, page }) => {
    await lambdaSetName(page, 'Cancel Material creation');
    try {
      await createProjectPage.goToProjectList(config.superAdmin, config.companyName);
      await createProjectPage.goToView(config.projectStatus);
      await createMaterialsPage.goToTab(config.materials);
      await createMaterialsPage.openMaterialsAddMaterialsForm();
      await createMaterialsPage.fillOrUpdateMaterialsFields({
        tag: config.tagMT,
        unit: config.unit.SF,
        supplier: config.supplier,
        area: config.areaMT,
        submittalStatus: config.SubmittalStatus.Submitted,
        orderStatus: config.OrderStatus.POSubmitted,
      });
      await createMaterialsPage.clickElement('#btnCancelMobile');
      await createMaterialsPage.checkItemDeleted(createMaterialsPage.materialTagCells, config.tagMT);
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test('No Unit option cannot be deleted from Unit dropdown @Tf7cccba3', async ({ createMaterialsPage, createProjectPage, page }) => {
    await lambdaSetName(page, 'No Unit option cannot be deleted from Unit dropdown');
    try {
      await createProjectPage.goToProjectList(config.superAdmin, config.companyName);
      await createProjectPage.goToView(config.projectStatus);
      await createMaterialsPage.goToTab(config.materials);
      await createMaterialsPage.openMaterialsAddMaterialsForm();
      let deleteError = '';
      try {
        await createMaterialsPage.deletCustomStatusInMaterials(config.unit.NOUNIT);
      } catch (e) {
        deleteError = (e as Error).message;
      }
      expect(deleteError).toBeTruthy();
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test("No Status option in Payment Status dropdown that can't be deleted @Tff20ac5a", async ({ createMaterialsPage, createProjectPage, page }) => {
    await lambdaSetName(page, "No Status option in Payment Status dropdown that can't be deleted");
    try {
      await createProjectPage.goToProjectList(config.superAdmin, config.companyName);
      await createProjectPage.goToView(config.projectStatus);
      await createMaterialsPage.goToTab(config.materials);
      await createMaterialsPage.openMaterialsAddMaterialsForm();
      let deleteError = '';
      try {
        await createMaterialsPage.deletCustomStatusInMaterials(false, config.materialsPaymentNoStatus);
      } catch (e) {
        deleteError = (e as Error).message;
      }
      expect(deleteError).toBeTruthy();
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });

  test("There is No Location status in Stored Location dropdown and it can't be deleted @Tce2a5112", async ({ createMaterialsPage, createProjectPage, page }) => {
    await lambdaSetName(page, "There is No Location status in Stored Location dropdown and it can't be deleted");
    try {
      await createProjectPage.goToProjectList(config.superAdmin, config.companyName);
      await createProjectPage.goToView(config.projectStatus);
      await createMaterialsPage.goToTab(config.materials);
      await createMaterialsPage.openMaterialsAddMaterialsForm();
      let deleteError = '';
      try {
        await createMaterialsPage.deletCustomStatusInMaterials(false, false, config.materialsLocation);
      } catch (e) {
        deleteError = (e as Error).message;
      }
      expect(deleteError).toBeTruthy();
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });
});
