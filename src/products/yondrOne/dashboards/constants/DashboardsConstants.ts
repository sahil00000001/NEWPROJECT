export const API_LIST = "/dashboard/dashboards";
export const API_DASHBOARD = "dashboard";
export const USERS_LIST = "dashboard/user-site-relation";
export const EDIT_DASHBOARD = "dashboard/EditDashboard";
export const WIDGETS_LIST = "widgets/widget-list";
export const SAVE_USER_PREFERENCE = "user-preference";
export const SAVE_DASHBOARD_ID = "/dashboard/manage-dashboard-widget";


export const TestId={
  createDashboard:"createDashboard",
  name:"name",
  description:"description",
  userSiteRelation:"userSiteRelation",
  cancelbtn:"cancelbtn",
  savebtn:"savebtn"
}

export const ACTIONS = {
  edit: false,
  delete: true,
  view: false,
  add: false,
};

export const LIST_PAYLOAD = {
  siteName: "",
  pageNumber: 1,
  pageSize: 100,
  sortOrder: "desc",
  sortColumn: "createdon",
  searchQuery: "",
};

export const INITIAL_DASHBOARD_DATA = {
  id: 0,
  name: "",
  description: "",
  userSiteRelation: [],
};
