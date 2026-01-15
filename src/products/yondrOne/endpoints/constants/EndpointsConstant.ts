export const ENDPOINTS = "Endpoints";
export const API_USER_PREFERENCE = "user-preference";
export const ALL_ENDPOINTS = "/EndpointsRedis";

export const ACTIONS = {
  edit: false,
  delete: true,
  view: false,
  add: false,
};

export const LIST_PAYLOAD = {
  siteId: 0,
  pageNumber: 1,
  pageSize: 10,
  sortOrder: "asc",
  sortColumn: "",
  searchQuery: "",
};

export const INITIAL_ENDPOINTS_DATA = {
  id: 0,
  tag: "",
  source: "",
  unit: "",
  description: "",
  location: "",
  recordedAt: "",
  ingestedAt: "",
  value: "",
};
export const VISIBLE_COLUMN = {
  tagName: true,
  source: true,
  unit: true,
  description: true,
  location: true,
  recordedAt: true,
  ingestedAt: true,
  value: true,
};
