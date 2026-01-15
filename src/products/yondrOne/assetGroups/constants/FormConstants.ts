export const API_LIST = "assetGroup/asset-groups";
export const API_DELETE = "assetGroup/";
export const ASSET_TYPE = "AssetGroup/asset-type";
export const ASSET_GROUP = "Asset Group";
export const ASSET_LOCATION = "AssetGroup/location";
export const ASSET_UNASSOCIATED = "AssetGroup/asset-unassociated";
export const ASSET_ASSOCIATED = "AssetGroup/asset-associated";
export const ADD_ASSET_GROUP = "assetGroup";
export const API_ADVANCE_FILTER = "advance-filter";
export const API_EXPORT_TO_EXCEL = "AssetGroup/export-to-excel"

export const ACTIONS = {
  edit: false,
  delete: true,
  view: false,
  add: false,
};

export const TestId = {
  addAssetGroupbtn: "addAssetGroupbtn",
  assetType: "assetType",
  groupName: "groupName",
  location: "location",
  description: "description",
  associatedAssetsId: "associatedAssetsId",
  cancelbtn: "cancel-btn",
  savebtn: "save-btn",
};

export const LIST_PAYLOAD = {
  siteName: "",
  pageNumber: 0,
  pageSize: 0,
  sortOrder: "asc",
  sortColumn: "name",
  searchQuery: "",
};
export const INITIAL_ASSETGROUP_DATA = {
  id: 0,
  groupName: "",
  // siteName: "",
  siteId: 0,
  description: "",
  assetTypeId: 0,
  location: "",
  associatedAssetsId: [],
};
export const INITIAL_ASSET_DATA = {
  assetName: "",
};

//chnages made
export const ADVANCED_FILTER = {
  "groupName": "" ,
  "location": "" ,
  "assetName": "",
  "maintenancePlan": "",
  "assetType": ""
};
