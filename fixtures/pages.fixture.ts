import type { Page } from '@playwright/test';

import { LoginPage }             from '../pages/auth/login.page';
import { DashboardPage }         from '../pages/dashboard/dashboard.page';
import { DashBoardPartPage }     from '../pages/dashboard/dashboard-part.page';
import { CreateCompanyPage }     from '../pages/company/create-company.page';
import { CreateProjectPage }     from '../pages/project/create-project.page';
import { ProjectSettingsPage }   from '../pages/project/project-settings.page';
import { InviteUserPage }        from '../pages/user/invite-user.page';
import { ElementsTabPage }       from '../pages/elements/elements-tab.page';
import { ActivityTabPage }       from '../pages/activity/activity-tab.page';
import { CreateTaskPage }        from '../pages/task/create-task.page';
import { ItemPopupPage }         from '../pages/popups/item-popup.page';
import { CreateMaterialsPage }   from '../pages/materials/create-materials.page';
import { CreateTradePage }       from '../pages/trade/create-trade.page';
import { TemplatePage }          from '../pages/template/template.page';
import { TemplateModalPage }     from '../pages/template/template-modal.page';
import { ColorBoardPage }        from '../pages/color-board/color-board.page';
import { ColumnPage }            from '../pages/color-board/column.page';
import { NotePage }              from '../pages/color-board/note.page';
import { DrawingsPage }          from '../pages/drawings/drawings.page';
import { NotificationsPage }     from '../pages/notification-page/notifications.page';
import { CreateCustomStatusPage }from '../pages/status/create-custom-status.page';
import { WeightChangePage }      from '../pages/status/weight-change.page';
import { ScheduleTabPage }       from '../pages/schedule/schedule-tab.page';
import { BuilderPage }           from '../pages/builder/builder.page';
import { CreateFloorPage }       from '../pages/builder/floor/create-floor.page';
import { CreateUnitPage }        from '../pages/builder/unit/create-unit.page';
import { CreateRoomPage }        from '../pages/builder/room/create-room.page';
import { CreateRoomTemplatePage } from '../pages/builder/room/create-room-template.page';
import { RoomPhaseFormPage }     from '../pages/builder/room/room-phase-form.page';
import { CreateAreaPage }        from '../pages/builder/area/create-area.page';
import { AreaCommentsPage }      from '../pages/builder/area/area-comments.page';
import { AreaProgressPage }      from '../pages/builder/area/area-progress.page';
import { AreaDesignSettingsPage }from '../pages/builder/area/area-design-settings.page';
import { AreaHistoryPage }       from '../pages/builder/area/area-history.page';
import { AreaWeightSettingsPage }from '../pages/builder/area/area-weight-settings.page';
import { AreaActualDatesPage }   from '../pages/builder/area/area-actual-dates.page';

export interface Pages {
  loginPage:             LoginPage;
  dashboardPage:         DashboardPage;
  dashboardPartPage:     DashBoardPartPage;
  createCompanyPage:     CreateCompanyPage;
  createProjectPage:     CreateProjectPage;
  projectSettingsPage:   ProjectSettingsPage;
  inviteUserPage:        InviteUserPage;
  elementsTabPage:       ElementsTabPage;
  activityTabPage:       ActivityTabPage;
  createTaskPage:        CreateTaskPage;
  itemPopupPage:         ItemPopupPage;
  createMaterialsPage:   CreateMaterialsPage;
  createTradePage:       CreateTradePage;
  templatePage:          TemplatePage;
  templateModalPage:     TemplateModalPage;
  colorBoardPage:        ColorBoardPage;
  columnPage:            ColumnPage;
  notePage:              NotePage;
  drawingsPage:          DrawingsPage;
  notificationsPage:     NotificationsPage;
  createCustomStatusPage:CreateCustomStatusPage;
  weightChangePage:      WeightChangePage;
  scheduleTabPage:       ScheduleTabPage;
  builderPage:           BuilderPage;
  createFloorPage:       CreateFloorPage;
  createUnitPage:        CreateUnitPage;
  createRoomPage:        CreateRoomPage;
  createRoomTemplatePage: CreateRoomTemplatePage;
  roomPhaseFormPage:     RoomPhaseFormPage;
  createAreaPage:           CreateAreaPage;
  areaCommentsPage:         AreaCommentsPage;
  areaProgressPage:         AreaProgressPage;
  areaDesignSettingsPage:   AreaDesignSettingsPage;
  areaHistoryPage:          AreaHistoryPage;
  areaWeightSettingsPage:   AreaWeightSettingsPage;
  areaActualDatesPage:      AreaActualDatesPage;
}

/**
 * Instantiates all page objects for the given Playwright page.
 *
 * Prefer using `test.fixture.ts` via `test.extend()` — it provides page objects
 * as fixture parameters automatically. Use `createPages()` only when you need
 * all page objects in a single call outside of the fixture system (e.g., in
 * globalSetup or custom helpers).
 *
 * @example
 * ```typescript
 * import { createPages } from '../../fixtures/pages.fixture';
 *
 * const pages = createPages(page);
 * await pages.loginPage.userLogIn(...);
 * ```
 */
export function createPages(page: Page): Pages {
  return {
    loginPage:              new LoginPage(page),
    dashboardPage:          new DashboardPage(page),
    dashboardPartPage:      new DashBoardPartPage(page),
    createCompanyPage:      new CreateCompanyPage(page),
    createProjectPage:      new CreateProjectPage(page),
    projectSettingsPage:    new ProjectSettingsPage(page),
    inviteUserPage:         new InviteUserPage(page),
    elementsTabPage:        new ElementsTabPage(page),
    activityTabPage:        new ActivityTabPage(page),
    createTaskPage:         new CreateTaskPage(page),
    itemPopupPage:          new ItemPopupPage(page),
    createMaterialsPage:    new CreateMaterialsPage(page),
    createTradePage:        new CreateTradePage(page),
    templatePage:           new TemplatePage(page),
    templateModalPage:      new TemplateModalPage(page),
    colorBoardPage:         new ColorBoardPage(page),
    columnPage:             new ColumnPage(page),
    notePage:               new NotePage(page),
    drawingsPage:           new DrawingsPage(page),
    notificationsPage:      new NotificationsPage(page),
    createCustomStatusPage: new CreateCustomStatusPage(page),
    weightChangePage:       new WeightChangePage(page),
    scheduleTabPage:        new ScheduleTabPage(page),
    builderPage:            new BuilderPage(page),
    createFloorPage:        new CreateFloorPage(page),
    createUnitPage:         new CreateUnitPage(page),
    createRoomPage:         new CreateRoomPage(page),
    createRoomTemplatePage: new CreateRoomTemplatePage(page),
    roomPhaseFormPage:      new RoomPhaseFormPage(page),
    createAreaPage:           new CreateAreaPage(page),
    areaCommentsPage:         new AreaCommentsPage(page),
    areaProgressPage:         new AreaProgressPage(page),
    areaDesignSettingsPage:   new AreaDesignSettingsPage(page),
    areaHistoryPage:          new AreaHistoryPage(page),
    areaWeightSettingsPage:   new AreaWeightSettingsPage(page),
    areaActualDatesPage:      new AreaActualDatesPage(page),
  };
}
