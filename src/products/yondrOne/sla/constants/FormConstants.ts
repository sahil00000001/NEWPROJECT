export const API_LIST = "/WorkflowSLAConfiguration/GetTicket-SLA-Configuration";
export const API_Slas = "Slas/";
export const API_USER_PREFERENCES = "user-preferences";
export const YES = "Yes";
export const ACTIONS = {
  edit: false,
  delete: true,
  view: false,
  add: false,
};

export const TestId = {
  addNewSlas: "addNewSlas",
  name: "name",
  contactName: "contactName",
  contactPhone: "contactPhone",
  contactEmail: "contactEmail",
  address: "address",
  savebtn: "savebtn",
  cancelbtn: "cancelbtn",
};

export const LIST_PAYLOAD = {
  siteId: 1,
  pageNumber: 1,
  pageSize: 500,
  sortOrder: "desc",
  sortColumn: "name",
  searchQuery: "",
};

export const INITIAL_SLAS_DATA = {
  id: 0,
  name: null,
  riskCondition: null,
  owner: null,
  status: null,
};

export const COLUMNS = ["name", "riskCondition", "owner", "status"];

export const VISIBLE_COLUMN = {
 name: true,
 owner: true,
 riskBased: true,
 status: true, 
}
