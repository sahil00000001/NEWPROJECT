// ============================================
// API ENDPOINTS
// ============================================
export const API_ASSETS_LIST = "ynms-asset";
export const API_ASSET = "asset";
export const API_YNMS_ASSET_CREATE = "ynms-asset/create";
export const API_YNMS_ASSET = "ynms-asset";
export const API_ATTRIBUTES = "asset/asset-attributes";
export const API_YNMS_ASSET_TYPES = "ynms-asset/ynms-assettype";
export const API_USER_PREFERENCE = "user-preference";
export const API_ADVANCE_FILTER = "advance-filter";

// ============================================
// API TYPE CONSTANTS
// ============================================
export const YNMS_ASSET_TYPE = "YnmsAsset"; // Used for both filters and preferences

// ============================================
// STATUS CONSTANTS
// ============================================
export const SUCCESS = "success";
export const ERROR = "error";
export const ACTIVE = "Active";
export const IN_ACTIVE = "InActive";

// ============================================
// INITIAL FORM VALUES (SKU removed, always null)
// ============================================
export const INITIALASSETDETAILS = {
  assetId: 0,
  assetName: "",
  categoryId: null, 
  assetTypeId: null,
  siteAssetAlias: "",
  clientAssetAlias: "",
  description: "",
  comments: "",
  status: true,
};

// ============================================
// TEST IDs FOR AUTOMATION
// ============================================
export const TestId = {
  AddNewAsset: "addAssetbtn",
  cancelbtn: "cancel-btn",
  savebtn: "save-btn",
  assetName: "assetName",
  status: "status",
  SelectAssetType: "SelectAssetType",
  ClientAssetAlias: "ClientAssetAlias",
  SiteAssetAlias: "SiteAssetAlias",
  Comments: "Comments",
  Description: "Description",
};

// ============================================
// TABLE COLUMN VISIBILITY (SKU removed)
// ============================================
export const VISIBLE_COLUMN = {
  assetName: true,
  description: true,
  siteAssetAlias: true,
  clientAssetAlias: true,
  assetType: true,
  comments: true,
  status: true,
};

// ============================================
// ADVANCED FILTER DEFAULT VALUES (no SKU)
// ============================================
export const ADVANCED_FILTER = {
  assetName: "",
  assetTypeName: "",
  siteAliasName: "",
  status: null, // null means "All", true means "Active", false means "Inactive"
};