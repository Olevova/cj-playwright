import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';
import { nanoid } from 'nanoid';

test.describe('Project management tests @Sbae16311', () => {

  const newProjectName = 'FTP' + nanoid(2);
  const newProjectNumber = config.randomDateFuncWithElementNumber(6);
  const projectCodeError = 'Project code cannot be empty';
  const numericProjectCodeError =
    'Project code must begin with a capital letter followed by one or more uppercase numbers or letters.';
  const dateError = 'End date cannot be earlier than Start date';
  const projectNameError = 'Project with such name already exists';

  test.beforeEach(async ({ page, createProjectPage }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await createProjectPage.goToCreateProjectForm(config.superAdmin, config.companyName);
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Create a project without required fields @Tf2988304', async ({ createProjectPage }) => {
    await createProjectPage.fillCreateProjectFields({
      app: config.newProjectApp,
      startdate: config.startDate,
      enddate: config.eneDate,
      save: true,
      notificationCheck: false,
    });
    const errorMsgArray = await createProjectPage.getLocatorsTextArray(
      config.locators.baselocatorSmallErrorEl
    );
    expect(errorMsgArray).toHaveLength(8);
    errorMsgArray.forEach((errorMsg) => {
      expect(errorMsg).toBe(config.requiredField);
    });
  });

  test('Verify Error Message for Empty Project Code Field During Project Creation @T5e2cbbc0', async ({ createProjectPage }) => {
    await createProjectPage.fillCreateProjectFields({
      user: config.superAdmin,
      name: newProjectName,
      projectCode: ' ',
      number: newProjectNumber,
      street: config.newProjectStreet,
      app: config.newProjectApp,
      state: config.newProjectState,
      city: config.newCompanProjectCity,
      zipcode: config.newProjectZip,
      client: config.newProjectClientName,
      startdate: config.startDate,
      enddate: config.eneDate,
      save: true,
      notificationCheck: false,
    });
    const errorMsgArray = await createProjectPage.getLocatorsTextArray(
      config.locators.baselocatorSmallErrorEl
    );
    expect(errorMsgArray).toHaveLength(1);
    expect(errorMsgArray).toContain(projectCodeError);
  });

  test('Verify Error Message for Invalid Project Code Format During Project Creation @T89086224', async ({ createProjectPage }) => {
    await createProjectPage.fillCreateProjectFields({
      user: config.superAdmin,
      name: newProjectName,
      projectCode: '12345',
      number: newProjectNumber,
      street: config.newProjectStreet,
      app: config.newProjectApp,
      state: config.newProjectState,
      city: config.newCompanProjectCity,
      zipcode: config.newProjectZip,
      client: config.newProjectClientName,
      startdate: config.eneDate,
      enddate: config.eneDate,
      save: true,
      notificationCheck: false,
    });
    const errorMsgArray = await createProjectPage.getLocatorsTextArray(
      config.locators.baselocatorSmallErrorEl
    );
    expect(errorMsgArray).toHaveLength(1);
    expect(errorMsgArray).toContain(numericProjectCodeError);
  });

  test('Validate date range when End Date is earlier than Start Date @T0dc43ac5', async ({ createProjectPage }) => {
    await createProjectPage.fillCreateProjectFields({
      user: config.superAdmin,
      name: newProjectName,
      number: newProjectNumber,
      street: config.newProjectStreet,
      app: config.newProjectApp,
      state: config.newProjectState,
      city: config.newCompanProjectCity,
      zipcode: config.newProjectZip,
      client: config.newProjectClientName,
      startdate: config.eneDate,
      enddate: config.startDate,
      save: true,
      notificationCheck: false,
    });
    const errorMsgArray = await createProjectPage.getLocatorsTextArray(
      config.locators.baselocatorSmallErrorEl
    );
    expect(errorMsgArray).toHaveLength(1);
    expect(errorMsgArray).toContain(dateError);
  });

  test('Create project. Empty Start Date @T13e5f058', async ({ createProjectPage }) => {
    await createProjectPage.fillCreateProjectFields({
      user: config.superAdmin,
      name: newProjectName,
      number: newProjectNumber,
      street: config.newProjectStreet,
      app: config.newProjectApp,
      state: config.newProjectState,
      city: config.newCompanProjectCity,
      zipcode: config.newProjectZip,
      client: config.newProjectClientName,
      startdate: '',
      enddate: config.eneDate,
      save: true,
      notificationCheck: false,
    });
    const errorMsgArray = await createProjectPage.getLocatorsTextArray(
      config.locators.baselocatorSmallErrorEl
    );
    expect(errorMsgArray).toHaveLength(1);
    expect(errorMsgArray).toContain('Start date is required');
  });

  test('Create project.Empty End Dates @T99d19612', async ({ createProjectPage }) => {
    await createProjectPage.fillCreateProjectFields({
      user: config.superAdmin,
      name: newProjectName,
      number: newProjectNumber,
      street: config.newProjectStreet,
      app: config.newProjectApp,
      state: config.newProjectState,
      city: config.newCompanProjectCity,
      zipcode: config.newProjectZip,
      client: config.newProjectClientName,
      startdate: config.eneDate,
      enddate: '',
      save: true,
      notificationCheck: false,
    });
    const errorMsgArray = await createProjectPage.getLocatorsTextArray(
      config.locators.baselocatorSmallErrorEl
    );
    expect(errorMsgArray).toHaveLength(1);
    expect(errorMsgArray).toContain('End date is required');
  });

  test('Verify duplicate project name validation during project creation @Tbf31a6bb', async ({ createProjectPage }) => {
    await createProjectPage.fillCreateProjectFields({
      user: config.superAdmin,
      name: config.projectNameMain,
      number: newProjectNumber,
      street: config.newProjectStreet,
      app: config.newProjectApp,
      state: config.newProjectState,
      city: config.newCompanProjectCity,
      zipcode: config.newProjectZip,
      client: config.newProjectClientName,
      startdate: config.startDate,
      enddate: config.eneDate,
      save: true,
      notificationCheck: false,
    });
    const errorMsgArray = await createProjectPage.getLocatorsTextArray(
      config.locators.baselocatorSmallErrorEl
    );
    expect(errorMsgArray).toHaveLength(1);
    expect(errorMsgArray).toContain(projectNameError);
  });

  test('Create project. Fill and clear Start/End Dates @T9458f2f0', async ({ createProjectPage }) => {
    await createProjectPage.fillCreateProjectFields({
      user: config.superAdmin,
      name: newProjectName,
      number: newProjectNumber,
      street: config.newProjectStreet,
      app: config.newProjectApp,
      state: config.newProjectState,
      city: config.newCompanProjectCity,
      zipcode: config.newProjectZip,
      client: config.newProjectClientName,
      startdate: config.startDate,
      enddate: config.eneDate,
      save: false,
      notificationCheck: false,
    });
    await createProjectPage.fillCreateProjectFields({
      number: newProjectNumber,
      startdate: ' ',
      enddate: ' ',
      save: true,
      notificationCheck: true,
    });
    await createProjectPage.findProject(newProjectName, config.mainCompanyPage);
    await createProjectPage.removeFoundProject(newProjectName);
  });

  test('Cancel project creation @Tefe2747c', async ({ createProjectPage, page }) => {
    await createProjectPage.fillCreateProjectFields({
      name: newProjectName,
      number: newProjectNumber,
      street: config.newProjectStreet,
      app: config.newProjectApp,
      state: config.newProjectState,
      city: config.newCompanProjectCity,
      zipcode: config.newProjectZip,
      client: config.newProjectClientName,
      save: false,
    });
    await createProjectPage.clickElement('#btnCancelMobile');
    await createProjectPage.checkItemDeleted(
      page.locator('td[data-testid="data-name"]'),
      newProjectName
    );
  });

});
