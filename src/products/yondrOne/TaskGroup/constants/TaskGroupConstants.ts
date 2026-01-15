export const TaskGroup_LIST = "/TaskGroup/asset-types-group";
export const Task__Group = "/TaskGroup";
export const SUCCESS = "success";
export const ERROR = "error";

export const ACTIONS = {
  edit: true,
  delete: true,
  view: false,
  add: false,
};

export const INITIAL_USER_DATA = {
  id: 0,
  name: "",
  assetType: "",
  taskNames: "",
};

export const COLUMNS = ["id", "name", "assetType", "taskNames"];

export const LIST_PAYLOAD = {
  id: 0,
  siteName: "",
  pageNumber: 1,
  pageSize: 500,
  sortOrder: "asc",
  sortColumn: "name",
  searchQuery: "",
};
