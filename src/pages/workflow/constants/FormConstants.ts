export const API_LIST = "/workflows/workflow";
export const API_WORKFLOW = "workflows";
export const API_USER_PREFERENCE = "user-preference";
export const WORKFLOW_HISTORY_ENDPOINT = "workflows/history";

export const ACTIONS = {
  edit: false,
  delete: true,
  view: false,
  add: false,
};
export const TestId = {
  addNewWorkflow: "addNewWorkflow",
  workflowName: "workflowName",
  cancelbtn: "cancelbtn",
  savebtn: "savebtn",
};

export const LIST_PAYLOAD = {
  siteName: "",
  pageNumber: 1,
  pageSize: 500,
  sortOrder: "desc",
  sortColumn: "createdon",
  searchQuery: "",
};

export const INITIAL_WORKFLOW_DATA = {
  id: 0,
  workflowName: "",
  normalisedName: "",
  file: File || null,
};

export const VISIBLE_COLUMN = {
  name: true,
  versionNumber: true,
  normalisedName: true,
  createdBy: true,
  createdOn: true,
  modifiedBy: true,
  modifiedOn: true,
};
