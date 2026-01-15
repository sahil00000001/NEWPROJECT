export const ROLES = "role";
export const PERMISSIONS = "Permissions";
export const PERMISSIONSBYROLEID = "Permissions/permission";
export const API_USER_PREFERENCE = "user-preference";
export const API_EXPORT_TO_EXCEL = "Role/export-to-excel";
export const ACTIONS = {
  edit: false,
  delete: true,
  view: false,
  add: false,
};

export const LIST_PAYLOAD = {
  siteName: "",
  pageNumber: 0,
  pageSize: 0,
  sortOrder: "desc",
  sortColumn: "createdon",
  searchQuery: "",
};
export const INITIAL_ROLE_DATA = {
  roleId: 0,
  roleName: "",
  description: "",
  permissionsIds: [],
};

export const TestId ={
  roleName:"roleName",
  description:"description",
  cancelbtn:"cancel-btn",
  savebtn:"save-btn",
  permissionsIds:"permissionsIds",
  roleaddButton:"roleaddButton",
}

export const INITIAL_PERMISSION_DATA = {
  permissionName: "",
};
export const COLUMNS = ["roleName", "description"];
