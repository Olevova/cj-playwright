import { test, expect } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Company tests @Sca85247d', () => {
  const newCompanyName = config.randomDateFunc();
  const newCompanyName2 = config.randomDateFunc();
  const newProjectName = config.randomDateFunc();
  const domain = config.randomDateFunc();
  const companyEmail  = `test+${config.randomDateFunc()}@test.com`;
  const companyEmail2 = `test+${config.randomDateFunc()}@test.com`;
  const userStatus = config.superAdmin;
  const newProjectkey = config.generateProjectKey();
  const newProjectNumber = config.randomDateFuncWithElementNumber(5);
  const companiesArray = [newCompanyName, newCompanyName2];
  const taskName = config.randomDate;

  let startCompanyNumber: number;

  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await page.goto('/');
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Create Team company and verify number of invites @T4b889327 @regression', async ({ createCompanyPage: createCompany }) => {
    await createCompany.goToCreateCompanyForm();
    await createCompany.fillCreateCompany({
      name: newCompanyName2,
      street: config.newCompanyStreet,
      app: config.newCompanyApp,
      state: config.newCompanyState,
      city: config.newCompanyCity,
      zipcode: config.newCompanyZip,
      phone: config.newCompanyPhone,
      email: companyEmail2,
      plan: config.newCompanyTeamPlan,
      subdomain: domain,
      type: config.newCompanyType,
    });
    await createCompany.checkCreationOfNewCompany(newCompanyName2);
    await createCompany.goToCompanyList();
    await createCompany.findCompany(newCompanyName2, config.companiesPage);
    await createCompany.checkCompanyPlane(config.newCompanyTeamPlan, 20);
  });

  test('Change company type @T92e9baee', async ({ createCompanyPage: editCompany }) => {
    await editCompany.goToCompanyList();
    await editCompany.findCompany(newCompanyName2, config.companiesPage);
    await editCompany.editCompany({ type: config.newCompanyTypeFlooring });
  });

  test('Change email registered for company @Tc16024bb @regression', async ({ createCompanyPage: editCompany }) => {
    await editCompany.goToCompanyList();
    await editCompany.findCompany(newCompanyName2, config.companiesPage);
    await editCompany.editCompany({ email: config.newCompanyEmailTest });
  });

  test('create new company, create project and invite user, and assigned task to them @regression', async ({ createCompanyPage: createCompany, createProjectPage: createProjectTest, inviteUserPage: inviteUser, createTaskPage: createTask }) => {
    await createCompany.goToCreateCompanyForm();
    await createCompany.fillCreateCompany({
      name: newCompanyName,
      street: config.newCompanyStreet,
      app: config.newCompanyApp,
      state: config.newCompanyState,
      city: config.newCompanyCity,
      zipcode: config.newCompanyZip,
      phone: config.newCompanyPhone,
      email: companyEmail,
      plan: config.newCompanyPlan,
      type: config.newCompanyType,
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
    await inviteUser.goToUserList();
    await inviteUser.goToInviteUsersForm();
    await inviteUser.fillInviteForm({
      email: config.emailUseForTestCA,
      systemRole: config.systemRoleAdmin,
      company: newCompanyName,
    });
    await inviteUser.checkCreateNewUser(config.emailUseForTestCA);
    await inviteUser.findUser(config.emailUseForTestCA, '', true);
    await inviteUser.updateAndCheck({
      user: config.inviteUserName,
      closeForm: true,
      phone: config.inviteUserPhone,
      notCheck: true,
    });
    await inviteUser.checkCreateNewUser(false, config.inviteUserName);
    await createTask.goToCreateTasksForm(newProjectName, undefined, newCompanyName);
    await createTask.openCreateTaskPopup();
    await createTask.createTask({
      name: taskName,
      description: config.taskDescription,
      endDate: config.taskDate,
      assignee: config.inviteUserName,
    });
    await createTask.checkTaskCreated(taskName);
  });

  test('Search the company @Tabd69413 @regression', async ({ createCompanyPage: searchCompany }) => {
    await searchCompany.goToCompanyList();
    startCompanyNumber = await searchCompany.numberOfItemsInTheList(searchCompany.tableName);
    const foundRow = await searchCompany.searchCompany({ name: newCompanyName });
    const companyNameFound = foundRow.text;
    const endCompanyNumber = await searchCompany.numberOfItemsInTheList(searchCompany.tableName);
    console.log('startCompanyNumber: ' + startCompanyNumber);
    console.log('endCompanyNumber: ' + endCompanyNumber);
    console.log('companyNameFound: ' + companyNameFound);
    expect(endCompanyNumber).toBeLessThanOrEqual(startCompanyNumber);
    expect(companyNameFound.trim()).toBe(newCompanyName);
  });

  test('SA Cancel Multi-Select Deletion and Clear Checkboxes @T1fe7d83b @regression', async ({ createCompanyPage: createCompany }) => {
    await createCompany.goToCompanyList();
    await createCompany.table.checkElFromArrayInListNewTable(companiesArray, createCompany.tableName);
    await createCompany.clickElement(config.locators?.baselocatorSelectCancelBtn);
    const btnForDelete = await createCompany.checkMissingElement(config.locators?.baseBtnDeleteSelectMenu, 1000);
    expect(btnForDelete, 'Test SA Cancel Multi-Select Deletion failed').toBe(true);
  });

  test('Select a few companies from list and delete them @T6f134c79 @regression', async ({ createCompanyPage: createCompany }) => {
    await createCompany.goToCompanyList();
    await createCompany.waitListDate(createCompany.tableName, 2);
    await createCompany.table.checkElFromArrayInListNewTable(companiesArray, createCompany.tableName);
    await createCompany.table.bulkDeleteSelected();
    await createCompany.notificationCheck();
  });
});
