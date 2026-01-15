export const USERS_LIST = "users/users";
export const USERS = "users";
export const ROLES_LIST = "Role";
export const SITES_LIST = "site/sites";
export const ATTRIBUTES = "Users/GetAllUserAttrbutes";
export const SUCCESS = "success";
export const ERROR = "error";
export const API_EXPORT_TO_EXCEL = "Users/export-to-excel";

export const ACTIONS = {
  edit: false,
  delete: true,
  view: false,
  add: false,
}; 

export const TestId ={
  usersTable:"users-table",
  firstnameInput:"firstName",
  lastnameInput :"lastName",
  phonenoInput:"phoneNumber",
  emailInput:"email",
  roleInput:"roleId",
  siteInput:"siteIds",
  primarysiteInput:"primarySiteId",
  cancelbtn:"cancel-btn",
  savebtn:"save-btn",
  workFlowRoleIds:"workFlowRoleIds",
  workflowpaper:"workflowpaper",
  useraddButton:"useraddButton",
  editbtn:"edit-btn",
  deletebtn:"delete-btn"

  
}

export const LIST_PAYLOAD = {
  siteName: "",
  pageNumber: 1,
  pageSize: 500,
  sortOrder: "asc",
  sortColumn: "firstName",
  searchQuery: "",
};

export const INITIAL_USER_DATA = {
  userId: 0,
  email: "",
  firstName: "",
  lastName: "",
  phoneNumber: null,
  roleId: "",
  workFlowRoleIds: [],
  primarySiteId: null,
  siteIds: [],
  imageUrl: "",
};

export const COLUMNS = [
  "firstName",
  "lastName",
  "email",
  "roleName",
  "phoneNumber",
];
