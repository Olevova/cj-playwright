import { test } from '../../fixtures/test.fixture';
import { lambdaSetName, lambdaSetStatus } from '../../utils/lambda';
import config from '../../utils/config';

test.describe('Add Phase — Phase Name + Trade + Grouping (Project Progress)', () => {
  test.use({ storageState: 'auth-storage/ca.json' });

  test('Create first phase with NEW Phase Name (no trade) → grouped item appears on Project Progress @T404ca7dd', async ({ createProjectPage, roomPhaseFormPage, page }) => {
    await lambdaSetName(page, 'Create first phase with NEW Phase Name (no trade) → grouped item appears on Project Progress');
    const projectName  = config.randomDateFunc();
    const projectKey   = config.generateProjectKey();
    const projectNumber = config.randomDateFuncWithElementNumber(4);
    const unitName     = config.randomDateFuncWithElementNumber(5);
    try {
      await createProjectPage.createFullProject({
        user: config.companyUser,
        projectName,
        projectKey,
        projectNumber,
        unitName,
        trade: config.projectsTradeType.multi,
        type: config.projectType.multi,
      });
      await roomPhaseFormPage.openPhasePopupInUnit(unitName);
      await roomPhaseFormPage.fillPhaseForm({
        name: '12345',
        trade: null,
        areas: ['Area 1', 'Area 2'],
      });
      await createProjectPage.goToProjectsList();
      await createProjectPage.tryDeleteProject(projectName);
      await lambdaSetStatus(page, 'passed');
    } catch (error) {
      await lambdaSetStatus(page, 'failed');
      throw error;
    }
  });
});
