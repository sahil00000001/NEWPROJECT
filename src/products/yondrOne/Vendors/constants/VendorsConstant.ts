export const VENDORS = "vendorManagement";
export const API_USER_PREFERENCES = "user-preferences";
export const ALL_VENDORS = "vendorManagement/all-vendors";

export const ACTIONS = {
    edit: false,
    delete: true,
    view: false,
    add: false,
  };

 export const LIST_PAYLOAD = {
    siteId: 1,
    pageNumber: 1,
    pageSize: 500,
    sortOrder: "asc",
    sortColumn: "name",
    searchQuery: "",
  };

export const INITIAL_VENDOR_DATA = {
    id: 0,
    name: "",
    address: "",
    phone:"",
    email:"",
  };