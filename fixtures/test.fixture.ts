/**
 * Central test fixture — extends @playwright/test with all page objects.
 *
 * Import `test` and `expect` from this file in every test:
 *
 *   import { test, expect } from '../../fixtures/test.fixture';
 *
 * All page objects are available as fixture parameters:
 *
 *   test('my test', async ({ loginPage, createProjectPage, page }) => {
 *     await loginPage.userLogIn(...);
 *   });
 *
 * To use a different storage state (e.g. Company Admin):
 *
 *   test.use({ storageState: 'auth-storage/ca.json' });
 *
 * For parallel tests that need a fresh login instead of storage state:
 *
 *   test.use({ storageState: { cookies: [], origins: [] } });
 *   test.beforeEach(async ({ loginPage }) => {
 *     await loginPage.userLogIn(config.email, config.password);
 *   });
 */
import { test as base, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

import { LoginPage }              from '../pages/auth/login.page';
import { DashboardPage }          from '../pages/dashboard/dashboard.page';
import { DashBoardPartPage }      from '../pages/dashboard/dashboard-part.page';
import { CreateCompanyPage }      from '../pages/company/create-company.page';
import { CreateProjectPage }      from '../pages/project/create-project.page';
import { ProjectSettingsPage }    from '../pages/project/project-settings.page';
import { InviteUserPage }         from '../pages/user/invite-user.page';
import { ElementsTabPage }        from '../pages/elements/elements-tab.page';
import { ActivityTabPage }        from '../pages/activity/activity-tab.page';
import { CreateTaskPage }         from '../pages/task/create-task.page';
import { ItemPopupPage }          from '../pages/popups/item-popup.page';
import { CreateMaterialsPage }    from '../pages/materials/create-materials.page';
import { CreateTradePage }        from '../pages/trade/create-trade.page';
import { TemplatePage }           from '../pages/template/template.page';
import { TemplateModalPage }      from '../pages/template/template-modal.page';
import { ColorBoardPage }         from '../pages/color-board/color-board.page';
import { ColumnPage }             from '../pages/color-board/column.page';
import { NotePage }               from '../pages/color-board/note.page';
import { DrawingsPage }           from '../pages/drawings/drawings.page';
import { NotificationsPage }      from '../pages/notification-page/notifications.page';
import { CreateCustomStatusPage } from '../pages/status/create-custom-status.page';
import { WeightChangePage }       from '../pages/status/weight-change.page';
import { ScheduleTabPage }        from '../pages/schedule/schedule-tab.page';
import { BuilderPage }            from '../pages/builder/builder.page';
import { CreateFloorPage }        from '../pages/builder/floor/create-floor.page';
import { CreateUnitPage }         from '../pages/builder/unit/create-unit.page';
import { CreateRoomPage }         from '../pages/builder/room/create-room.page';
import { CreateRoomTemplatePage } from '../pages/builder/room/create-room-template.page';
import { RoomPhaseFormPage }      from '../pages/builder/room/room-phase-form.page';
import { CreateAreaPage }         from '../pages/builder/area/create-area.page';
import { AreaCommentsPage }       from '../pages/builder/area/area-comments.page';
import { AreaProgressPage }       from '../pages/builder/area/area-progress.page';
import { AreaDesignSettingsPage } from '../pages/builder/area/area-design-settings.page';
import { AreaHistoryPage }        from '../pages/builder/area/area-history.page';
import { AreaWeightSettingsPage } from '../pages/builder/area/area-weight-settings.page';
import { AreaActualDatesPage }    from '../pages/builder/area/area-actual-dates.page';

// ── Fixture type ─────────────────────────────────────────────────────────────

export type PageFixtures = {
  loginPage:              LoginPage;
  dashboardPage:          DashboardPage;
  dashboardPartPage:      DashBoardPartPage;
  createCompanyPage:      CreateCompanyPage;
  createProjectPage:      CreateProjectPage;
  projectSettingsPage:    ProjectSettingsPage;
  inviteUserPage:         InviteUserPage;
  elementsTabPage:        ElementsTabPage;
  activityTabPage:        ActivityTabPage;
  createTaskPage:         CreateTaskPage;
  itemPopupPage:          ItemPopupPage;
  createMaterialsPage:    CreateMaterialsPage;
  createTradePage:        CreateTradePage;
  templatePage:           TemplatePage;
  templateModalPage:      TemplateModalPage;
  colorBoardPage:         ColorBoardPage;
  columnPage:             ColumnPage;
  notePage:               NotePage;
  drawingsPage:           DrawingsPage;
  notificationsPage:      NotificationsPage;
  createCustomStatusPage: CreateCustomStatusPage;
  weightChangePage:       WeightChangePage;
  scheduleTabPage:        ScheduleTabPage;
  builderPage:            BuilderPage;
  createFloorPage:        CreateFloorPage;
  createUnitPage:         CreateUnitPage;
  createRoomPage:         CreateRoomPage;
  createRoomTemplatePage: CreateRoomTemplatePage;
  roomPhaseFormPage:      RoomPhaseFormPage;
  createAreaPage:            CreateAreaPage;
  areaCommentsPage:          AreaCommentsPage;
  areaProgressPage:          AreaProgressPage;
  areaDesignSettingsPage:    AreaDesignSettingsPage;
  areaHistoryPage:           AreaHistoryPage;
  areaWeightSettingsPage:    AreaWeightSettingsPage;
  areaActualDatesPage:       AreaActualDatesPage;
};

// ── Extended test ─────────────────────────────────────────────────────────────

export const test = base.extend<PageFixtures>({
  loginPage: async ({ page }: { page: Page }, use: (r: LoginPage) => Promise<void>) => {
    await use(new LoginPage(page));
  },
  dashboardPage: async ({ page }: { page: Page }, use: (r: DashboardPage) => Promise<void>) => {
    await use(new DashboardPage(page));
  },
  dashboardPartPage: async ({ page }: { page: Page }, use: (r: DashBoardPartPage) => Promise<void>) => {
    await use(new DashBoardPartPage(page));
  },
  createCompanyPage: async ({ page }: { page: Page }, use: (r: CreateCompanyPage) => Promise<void>) => {
    await use(new CreateCompanyPage(page));
  },
  createProjectPage: async ({ page }: { page: Page }, use: (r: CreateProjectPage) => Promise<void>) => {
    await use(new CreateProjectPage(page));
  },
  projectSettingsPage: async ({ page }: { page: Page }, use: (r: ProjectSettingsPage) => Promise<void>) => {
    await use(new ProjectSettingsPage(page));
  },
  inviteUserPage: async ({ page }: { page: Page }, use: (r: InviteUserPage) => Promise<void>) => {
    await use(new InviteUserPage(page));
  },
  elementsTabPage: async ({ page }: { page: Page }, use: (r: ElementsTabPage) => Promise<void>) => {
    await use(new ElementsTabPage(page));
  },
  activityTabPage: async ({ page }: { page: Page }, use: (r: ActivityTabPage) => Promise<void>) => {
    await use(new ActivityTabPage(page));
  },
  createTaskPage: async ({ page }: { page: Page }, use: (r: CreateTaskPage) => Promise<void>) => {
    await use(new CreateTaskPage(page));
  },
  itemPopupPage: async ({ page }: { page: Page }, use: (r: ItemPopupPage) => Promise<void>) => {
    await use(new ItemPopupPage(page));
  },
  createMaterialsPage: async ({ page }: { page: Page }, use: (r: CreateMaterialsPage) => Promise<void>) => {
    await use(new CreateMaterialsPage(page));
  },
  createTradePage: async ({ page }: { page: Page }, use: (r: CreateTradePage) => Promise<void>) => {
    await use(new CreateTradePage(page));
  },
  templatePage: async ({ page }: { page: Page }, use: (r: TemplatePage) => Promise<void>) => {
    await use(new TemplatePage(page));
  },
  templateModalPage: async ({ page }: { page: Page }, use: (r: TemplateModalPage) => Promise<void>) => {
    await use(new TemplateModalPage(page));
  },
  colorBoardPage: async ({ page }: { page: Page }, use: (r: ColorBoardPage) => Promise<void>) => {
    await use(new ColorBoardPage(page));
  },
  columnPage: async ({ page }: { page: Page }, use: (r: ColumnPage) => Promise<void>) => {
    await use(new ColumnPage(page));
  },
  notePage: async ({ page }: { page: Page }, use: (r: NotePage) => Promise<void>) => {
    await use(new NotePage(page));
  },
  drawingsPage: async ({ page }: { page: Page }, use: (r: DrawingsPage) => Promise<void>) => {
    await use(new DrawingsPage(page));
  },
  notificationsPage: async ({ page }: { page: Page }, use: (r: NotificationsPage) => Promise<void>) => {
    await use(new NotificationsPage(page));
  },
  createCustomStatusPage: async ({ page }: { page: Page }, use: (r: CreateCustomStatusPage) => Promise<void>) => {
    await use(new CreateCustomStatusPage(page));
  },
  weightChangePage: async ({ page }: { page: Page }, use: (r: WeightChangePage) => Promise<void>) => {
    await use(new WeightChangePage(page));
  },
  scheduleTabPage: async ({ page }: { page: Page }, use: (r: ScheduleTabPage) => Promise<void>) => {
    await use(new ScheduleTabPage(page));
  },
  builderPage: async ({ page }: { page: Page }, use: (r: BuilderPage) => Promise<void>) => {
    await use(new BuilderPage(page));
  },
  createFloorPage: async ({ page }: { page: Page }, use: (r: CreateFloorPage) => Promise<void>) => {
    await use(new CreateFloorPage(page));
  },
  createUnitPage: async ({ page }: { page: Page }, use: (r: CreateUnitPage) => Promise<void>) => {
    await use(new CreateUnitPage(page));
  },
  createRoomPage: async ({ page }: { page: Page }, use: (r: CreateRoomPage) => Promise<void>) => {
    await use(new CreateRoomPage(page));
  },
  createRoomTemplatePage: async ({ page }: { page: Page }, use: (r: CreateRoomTemplatePage) => Promise<void>) => {
    await use(new CreateRoomTemplatePage(page));
  },
  roomPhaseFormPage: async ({ page }: { page: Page }, use: (r: RoomPhaseFormPage) => Promise<void>) => {
    await use(new RoomPhaseFormPage(page));
  },
  createAreaPage: async ({ page }: { page: Page }, use: (r: CreateAreaPage) => Promise<void>) => {
    await use(new CreateAreaPage(page));
  },
  areaCommentsPage: async ({ page }: { page: Page }, use: (r: AreaCommentsPage) => Promise<void>) => {
    await use(new AreaCommentsPage(page));
  },
  areaProgressPage: async ({ page }: { page: Page }, use: (r: AreaProgressPage) => Promise<void>) => {
    await use(new AreaProgressPage(page));
  },
  areaDesignSettingsPage: async ({ page }: { page: Page }, use: (r: AreaDesignSettingsPage) => Promise<void>) => {
    await use(new AreaDesignSettingsPage(page));
  },
  areaHistoryPage: async ({ page }: { page: Page }, use: (r: AreaHistoryPage) => Promise<void>) => {
    await use(new AreaHistoryPage(page));
  },
  areaWeightSettingsPage: async ({ page }: { page: Page }, use: (r: AreaWeightSettingsPage) => Promise<void>) => {
    await use(new AreaWeightSettingsPage(page));
  },
  areaActualDatesPage: async ({ page }: { page: Page }, use: (r: AreaActualDatesPage) => Promise<void>) => {
    await use(new AreaActualDatesPage(page));
  },
});

export { expect };
