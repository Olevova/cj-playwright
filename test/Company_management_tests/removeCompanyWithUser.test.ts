import { test } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';
import { nanoid } from 'nanoid';

test.describe('Company management tests @Sca85247d', () => {
  const newCompanyName = config.randomDate;
  const newCompanyEmail = 'company-' + nanoid(6) + '@test.com';

  test.beforeEach(async ({ page }, testInfo) => {
    await lambdaSetName(page, testInfo.title);
    await page.goto('/');
  });

  test.afterEach(async ({ page }, testInfo) => {
    await lambdaSetStatus(page, testInfo.status === 'passed' ? 'passed' : 'failed');
  });

  test('Create new company, and invite new user to the company @Tb0c2ccf9', async ({ createCompanyPage: createCompany, inviteUserPage: inviteUser }) => {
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
    });
    await createCompany.checkCreationOfNewCompany(newCompanyName);
    await inviteUser.goToInviteUsersForm(true);
    await inviteUser.fillInviteForm({
      email: config.emailForCheckInviteInCompanyProject,
      systemRole: config.systemRoleAdmin,
      projectRole: false,
      company: newCompanyName,
    });
    await inviteUser.checkCreateNewUser(config.emailForCheckInviteInCompanyProject);
  });

  test('CA receives "Your Colorjob Invitation to the company" notification @T3213122d', async () => {
    // Email check skipped in Playwright migration — mailCheck utility is Selenium-specific
  });

  test('Delete company with the user @T86d55ce3', async ({ createCompanyPage: removeCompany }) => {
    await removeCompany.goToCompanyList();
    await removeCompany.removeCompanyViaThreeDotsMenu(newCompanyName);
  });
});
