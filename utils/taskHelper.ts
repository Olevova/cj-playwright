import config from './config';

export function getTasksData(type: string | false = false) {
  return [
    {
      name: config.randomDateFunc(),
      type: type ? type : config.floorTask,
      status: config.toDo,
      user: config.userAdminName,
      taskDueDate: config.dateCreateFunc(1),
      floor: config.floor1,
    },
    {
      name: config.randomDateFunc(),
      type: type ? type : config.unitTask,
      status: config.inProgress,
      user: config.userAdminName,
      taskDueDate: config.dateCreateFunc(6),
      floor: config.floor1,
      unit: config.apiUnit,
    },
    {
      name: config.randomDateFunc(),
      type: type ? type : config.areaTask,
      status: config.done,
      user: config.userAdminName,
      taskDueDate: config.dateCreateFunc(-7),
      floor: config.floor1,
      unit: config.apiUnit,
      room: config.apiRoom,
    },
    {
      name: config.randomDateFunc(),
      type: type ? type : config.roomTask,
      status: config.ready,
      user: config.taskTestUser,
      taskDueDate: config.dateCreateFunc(0),
      floor: config.floor1,
      unit: config.apiUnit,
      room: config.apiRoom,
      area: config.apiRoom,
    },
  ];
}

export const dueDatesElements = [
  config.pastDue,
  config.dueThisWeek,
  config.dueThisMonth,
];

export const types = [
  { project: config.NonProject, type: 'general-task-type' },
  { project: config.projectNameMain, type: config.iconsTaskType.room,    selector: config.roomTask },
  { project: config.projectNameMain, type: config.iconsTaskType.floor,   selector: config.floorTask },
  { project: config.projectNameMain, type: config.iconsTaskType.unit,    selector: config.unitTask },
  { project: config.projectNameMain, type: config.iconsTaskType.area,    selector: config.areaTask },
  { project: config.projectNameMain, type: config.iconsTaskType.project, selector: config.projectTask },
];

export const filters = [
  { name: 'project', selector: config.filterSelectors.project, shouldBeDisabled: false },
  { name: 'period',  selector: config.filterSelectors.period,  shouldBeDisabled: false },
  { name: 'status',  selector: config.filterSelectors.status,  shouldBeDisabled: false },
  { name: 'trade',   selector: config.filterSelectors.type,    shouldBeDisabled: true },
];
