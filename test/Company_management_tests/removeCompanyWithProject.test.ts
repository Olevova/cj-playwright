import { test } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';
import { nanoid } from 'nanoid';

test.describe('Company management tests @Sca85247d', () => {
  const newCompanyName = config.randomDate;
  const newCompanyEmail = 'company-' + nanoid(6) + '@test.com';
  const userStatus = config.superAdmin;
  const newProjectName = 'InCom' + nanoid(2);
  const newProjectkey = config.generateProjectKey();
  const newProjectNumber = config.randomDateFuncWithElementNumber(5);

  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await page.goto('/');
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Create Solo company — successful submit @T14dd5bc1', async ({ createCompanyPage: createCompany, createProjectPage: createProjectTest }) => {
    await createCompany.goToCreateCompanyForm();
    await createCompany.fillCreateCompany({
      name: newCompanyName,
      street: config.newCompanyStreet,
      app: false,
      state: config.newCompanyState,
      city: config.newCompanyCity,
      zipcode: config.newCompanyZip,
      phone: config.newCompanyPhone,
      email: newCompanyEmail,
      plan: config.newCompanyPlan,
      type: config.newCompanyType,
      style: config.companyStyle.solo,
    });
    await createCompany.checkCreationOfNewCompany(newCompanyName);
    await createProjectTest.goToCreateProjectForm(config.superAdmin, newCompanyName);
    await createProjectTest.fillCreateProjectFields({
      user: userStatus,
      name: newProjectName,
      projectCode: newProjectkey,
      number: newProjectNumber,
      street: config.newProjectStreet,
      app: config.newProjectApp,
      state: config.newProjectState,
      city: config.newCompanProjectCity,
      zipcode: config.newProjectZip,
      client: config.newProjectClientName,
      startdate: config.startDate,
      enddate: config.eneDate,
    });
  });

  test('Company Settings — Style field displayed and equals Solo @T10cb2b77', async ({ createCompanyPage: createCompany }) => {
    await createCompany.findCompany(newCompanyName, config.companiesPage);
    await createCompany.checkCompanyStyle(config.companyStyle.solo);
  });

  test('Verify navigation to Company by clicking on ID or Name in the Companies table @T41bd98b9', async ({ createCompanyPage: createCompany, page }) => {
    await page.waitForTimeout(500);
    await createCompany.findCompany(newCompanyName, config.companiesPage);
  });

  test('Delete company with the project @T6cb9b9df', async ({ createCompanyPage: removeCompany }) => {
    await removeCompany.goToCompanyList();
    await removeCompany.removeCompanyViaThreeDotsMenu(newCompanyName);
  });
});
