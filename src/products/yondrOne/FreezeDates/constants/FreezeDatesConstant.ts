export const FREEZEDATES_LIST = "/FreezeDate/FreezeDates";
export const FREEZEDATE = "/FreezeDate";
export const API_USER_PREFERENCES = "user-preferences";
export const API_EXPORT_TO_EXCEL = "FreezeDate/export-to-excel";

export const ACTIONS = {
  edit: false,
  delete: true,
  view: false,
  add: false,
};

export const INITIAL_FREEZE_DATES = {
  id: 0,
  clientReference: "",
  startDate: "",
  endDate: "",
  name: "",
  file: "",
};

export const LIST_PAYLOAD = {
  siteId: 1,
  pageNumber: 1,
  pageSize: 100,
  sortOrder: "asc",
  sortColumn: "name",
  searchQuery: "",
};
export const VISIBLE_COLUMN = {
    reason: true,
    clientReference: true,
    attachment: true,
    startDate: true,
    endDate: true,   
}
