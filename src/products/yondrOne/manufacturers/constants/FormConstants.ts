export const API_LIST = "/manufacturer/manufacturers";
export const API_MANUFACTURER = "manufacturer/";
export const API_USER_PREFERENCES = "user-preferences";

export const ACTIONS = {
  edit: false,
  delete: true,
  view: false,
  add: false,
};

export const TestId = {
  addNewManufacturer: "addNewManufacturer",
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

export const INITIAL_MANUFACTURER_DATA = {
  id: 0,
  name: "",
  contactName: null,
  address: null,
  contactEmail: null,
  contactPhone: "",
};

export const COLUMNS = [
  "name",
  "address",
  "contactName",
  "contactEmail",
  "contactNumber",
];
