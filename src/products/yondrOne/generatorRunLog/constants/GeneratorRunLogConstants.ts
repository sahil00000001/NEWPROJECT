export const API_LIST = "/asset/generator-run-log";
export const API_DELETE = "/asset/generator-run-log/";
export const ADD_GENERATOR_RUN_LOG = "/asset/generator-run-logs";
export const EDIT_GENERATOR_RUN_LOG = "/asset/generator-run-log";
export const GENERATOR_DROPDOWNS = "/asset/generator-runlog-dropdowns";
export const API_ADVANCE_FILTER = "advance-filter";
export const API_EXPORT_TO_EXCEL = '/asset/export-to-excel-generator-run-log';
export const GENERATOR_RUN_LOG_USERS = "/asset/generator-run-log-users";
export const GENERATOR_RUN_LOG_ASSETS = "/asset/generator-run-log-assets";

export const ACTIONS = {
  edit: true,
  delete: true,
  view: false,
  add: true,
};

export const TestId = {
  addGeneratorRunLogBtn: "addGeneratorRunLogBtn",
  generatorName: "generatorName",
  reasonForRun: "reasonForRun",
  runStartDateTime: "runStartDateTime",
  runEndDateTime: "runEndDateTime",
  exhaustTemperature: "exhaustTemperature",
  load: "load",
  boostPressure: "boostPressure",
  fuelLevelAtStart: "fuelLevelAtStart",
  fuelLevelAtEnd: "fuelLevelAtEnd",
  recordedBy: "recordedBy",
  readingDateTime: "readingDateTime",
  cancelBtn: "cancel-btn",
  saveBtn: "save-btn",
   reasonForRunOther: "reasonForRunOther",
};

export const LIST_PAYLOAD = {
  siteId: 0,
  pageNumber: 1,
  pageSize: 50,
  sortOrder: "desc",
  sortColumn: "readingDateTime",
  searchQuery: "",
};

export const INITIAL_GENERATOR_RUN_LOG_DATA = {
  id: 0,
  generatorId: null,
  reasonForRun: null,
  runStartDateTime: null,
  runEndDateTime: null,
  exhaustTemperature: null,
  load: null, 
  boostPressure: null,
  fuelLevelAtStart: null,
  fuelLevelAtEnd: null,
  recordedBy: null,
  readingDateTime: new Date(),
  siteId: 0,
};

export const ADVANCED_FILTER_GENERATOR_RUN_LOG = {
  generatorId: [] as any[],
  reasonForRun: "",
  recordedBy: [] as any[],
  readingDateTime: {
    start: null as Date | null,
    end: null as Date | null,
  },
  runStartDateTime: {
    start: null as Date | null,
    end: null as Date | null,
  },
  runEndDateTime: {
    start: null as Date | null,
    end: null as Date | null,
  },
};