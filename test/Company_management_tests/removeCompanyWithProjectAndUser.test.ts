import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';
import { nanoid } from 'nanoid';

test.describe('Company management tests @Sca85247d', () => {
  const newCompanyName = config.randomDate;
  const newCompanyEmail = 'company-' + nanoid(6) + '@test.com';
  const userStatus = config.superAdmin;
  const newProjectName = 'ComUs' + nanoid(2);
  const newProjectkey = config.generateProjectKey();
  const newProjectNumber = config.randomDateFuncWithElementNumber(5);

  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await page.goto('/');
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Create Trades company — save with valid Number of Trade Users @Te4aaafb9', async ({ createCompanyPage: createCompany, createProjectPage: createProjectTest, inviteUserPage: inviteUser }) => {
    await createCompany.goToCreateCompanyForm();
    await createCompany.fillCreateCompany({
      name: newCompanyName,
      street: config.newCompanyStreet,
      app: config.newCompanyApp,
      state: config.newCompanyState,
      city: config.newCompanyCity,
      zipcode: config.newCompanyZip,
      phone: config.newCompanyPhone,
      email: newCompanyEmail,
      plan: config.newCompanyPlan,
      type: config.newCompanyType,
      style: config.companyStyle.trades,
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
    await inviteUser.goToInviteUsersForm(true);
    await inviteUser.fillInviteForm({
      email: config.emailForTest,
      systemRole: config.systemRoleUser,
    });
    await inviteUser.checkCreateNewUser(config.emailForTest);
  });

  test('Edit Company – Verify "Company Type" Options @T62760f19', async ({ createCompanyPage: editCompany }) => {
    await editCompany.findCompany(newCompanyName, config.companiesPage);
    await editCompany.openCompanyEditForm();
    const companyTypeFieldDisabled = await editCompany.hasClass(
      config.locators?.companyFormSelectStyle,
      'disabled'
    );
    expect(companyTypeFieldDisabled).toBe(true);
  });

  test('Settings — Style and Trade users fields are displayed @Tc19590a2', async ({ createCompanyPage: createCompany }) => {
    await createCompany.findCompany(newCompanyName, config.companiesPage);
    const companySettings = await createCompany.checkCompanyStyle(config.companyStyle.trades) as { style: string; tradeUsers: string };
    expect(companySettings.tradeUsers).toContain('30');
  });

  test('Delete company with the project and User', async ({ createCompanyPage: removeCompany }) => {
    await removeCompany.goToCompanyList();
    await removeCompany.removeCompanyViaThreeDotsMenu(newCompanyName);
  });
});
