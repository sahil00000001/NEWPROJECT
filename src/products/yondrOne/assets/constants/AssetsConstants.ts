export const ASSETS_LIST = "asset/assets";
export const EXPORT_API = "/export-assets-report";
export const ASSET = "asset";
export const SUCCESS = "success";
export const ERROR = "error";
export const ATTRIBUTES = "asset/asset-attributes";
export const ASSET_LOCATION = "asset/asset-location";
export const ASSET_PARENT = "asset/parent-assets";
export const CRITICAL = "Critical ";
export const NON_CRITICAL = "Non-Critical";
export const STATUARY = "Statutory ";
export const NON_STATUARY = "Non-Statutory";
export const CHILD_ASSETS_LIST = "assetDetails/child-assets";
export const ASSET_DETAILS = "assetDetails/asset-details";
export const ACTIVE = "Active";
export const IN_ACTIVE = "InActive";
export const STATUTORY_COMPLIANCE = "Statutory Compliance";
export const BUSINESS_CRITICAL = "Business Critical";
export const WARRANTY_END_DATE = "Warranty End Date";
export const UPDATED_DATE = "Updated Date";
export const INSTALL_DATE = "Installation Date";
export const PLANNED_TASKS = "assetDetails/planned-tasks";
export const PARENT_ASSET = "Parent Asset";
export const PARENT_ASSET_ID = "Parent Asset Id";
export const DATE_FIELDS = [WARRANTY_END_DATE, INSTALL_DATE];
export const DOCUMENTATION_LINK =
  "https://inteliscan.yondrgroup.com/is/SearchAssets?assetcode=";
export const PURCHASE_PRICE = "Purchase Price";
export const ASSET_DOCUMENTATION = "Asset Documentation";
export const assetDocumentation = "assetDocumentation";
export const INACTIVE = "Inactive";
export const LIQUID_DETAILS = "liquidDetails";
export const ASSET_AGEING = "assetAgeing";
export const ENGINEER_QUALIFICATIONS = "engineerQualifications";
export const EXPECTED_LIFE_CYCLE = "Expected Life Cycle";
export const CHANGED_BY = "Changed By";
export const UPDATEDDATE = "updatedDate";
export const API_USER_PREFERENCE = "user-preference";
export const API_ADVANCE_FILTER = "advance-filter";
export const LIFECYCLE = "lifecycle";
export const AASET_RELATIONS = "asset/assets-relations";
export const AASET_TIMELINE = "assetDetails/timeline?assetId=";
export const API_EXPORT_TO_EXCEL_PLANNED_TASKS =
  "assetDetails/planned-task/export-to-excel";
export const ALL_tICKETS = "assetDetails/asset-detail-tickets";
export const APPROVAL_ASSET = "NewTickets/ticket-create-with-form-variable";
export const LIVEVIEWASSETRELATIONS = "asset-live-view/relationship";
export const LIVEVIEWENDPOINTS = "asset-live-view/endpoint";

export const LIVE_VIEW_LINK = "/BMS/AssetLiveView/?AssetCode=";
export const API_FOCUS_ENDPOINT = "assetDetails/endpoint-focus";
export const INITIALASSETDETAILS = {
  assetId: 0,
  assetName: "",
  parentAssetId: "",
  categoryId: 1,
  plantType: "",
  assetTypeId: "",
  siteAssetAlias: "",
  clientAssetAlias: "",
  description: "",
  comments: "",
  manufacturerId: null,
  status: true,
  isParent: true,
  clientAsset: false,
  qrCode: false,
  sku: "",
  quantity: null,
  hasRefrigerant: false,
};

export const TestId = {
  AddNewAsset: "addAssetbtn",
  cancelbtn: "cancel-btn",
  savebtn: "save-btn",
  assetName: "assetName",
  status: "status",
  ParentAsset: "ParentAsset",
  isParentLabel: "isParentLabel",
  SelectAssetCategory: "SelectAssetCategory",
  SelectAssetType: "SelectAssetType",
  ClientAssetAlias: "ClientAssetAlias",
  SiteAssetAlias: "SiteAssetAlias",
  plantType: "plantType",
  manufacturer: "manufacturer",
  Comments: "Comments",
  Description: "Description",
  Location: "Location",
  Building: "Building",
  Room: "Room",
  Floor: "Floor",
  manufacturers: "manufacturer",
  assetStatus: "assetStatus",
  expectedLifeCycleInYears: "expectedLifeCycleInYears",
  varFactorExtEnv: "varFactorExtEnv",
  varFactorIntEnv: "varFactorIntEnv",
  variationFactor3: "variationFactor3",
  variationFactor4: "variationFactor4",
  variationFactor5: "variationFactor5",
  replacementYear: "replacementYear",
  warrantyStartDate: "warrantyStartDate",
  warrantyEndDate: "warrantyEndDate",
  installDate: "installDate",
  deactivedDate: "deactivedDate",
  assetSubQuantity: "assetSubQuantity",
  isClientAsset: "isClientAsset",
  hasRefrigerant: "hasRefrigerant",
};
export const INITIALASSETOTHERS = {
  expectedLifeCycleInYears: null,
  replacementYear: null,
  varFactorExtEnv: 0,
  varFactorIntEnv: 0,
  varFactorTech: 0,
  varFactorHrsOperation: 0,
  varFactorMaint: 0,
  adjustedYearOfReplacement: "",
  additionalComments: "",
};
export const INITIALASSETDATES = {
  warrantyStartDate: null,
  warrantyEndDate: null,
  installDate: null,
  deactivedDate: null,
};
export const INITIALASSETSTATUS = {
  manufacturerId: null,
  statusId: 2,
};

export const INITIALLOCATIONATTRIBUTE = {
  locationId: null,
  locationName: "",
  building: "",
  floor: "",
  room: "",
};
export const INITIALCAPACITIESATTRIBUTE = {
  assetConditionId: null,
  assetPurchasePrice: null,
  annualisedFailureRate: "",
  modelNo: "",
  serialNumber: "",
  refrigerantTypeId: null,
  capacityTypeId: "",
  capacityMetricId: "",
  capacity: null,
  cobReferenceCode: "",
  assetRating: null,
};
export const VISIBLE_COLUMN = {
  assetCondition: true,
  assetName: true,
  description: true,
  category: true,
  parentAsset: true,
  siteAssetAlias: true,
  clientAssetAlias: true,
  assetType: true,
  plantType: true,
  statutoryCompliance: true,
  businessCritical: true,
  location: true,
  building: true,
  siteLocationAlias: true,
  clientLocationAlias: false,
  assetPurchasePrice: true,
  assetRating: true,
  refrigerantQtyKg: true,
  refrigerantType: true,
  capacityType: true,
  capacity: true,
  capacityMetric: true,
  manufacturer: true,
  sku: true,
  modelNo: true,
  serialNumber: true,
  warrantyStartDate: true,
  warrantyEndDate: true,
  installDate: true,
  deactivateDate: true,
  annualisedFailureRate: true,
  expectedLifeCycleInYears: true,
  replacementYear: true,
  adjustedYearOfReplacement: true,
  qRCode: true,
  hasRefrigerant: true,
  status: true,
  comments: false,
  maintenancePlan: true,
  isClientAsset: true,
};

export const ADVANCED_FILTER = {
  assetName: "",
  categoryId: null,
  parentAssetName: "",
  siteAliasName: "",
  assetTypeName: "",
  assetConditionId: null,
  locationName: "",
  siteLocationAlias: "",
  manufacturerName: "",
  serialNumber: null,
  warrantyStart: { start: null, end: null },
  warrantyEnd: { start: null, end: null },
  installDate: { start: null, end: null },
  statutoryCompliance: null,
  businessCritical: null,
  status: null,
  modelNumber: null,
  maintenancePlan: "",
};
export const EXPORT_PAYLOAD_PLANNED_TASKS = {
  siteName: "",
  pageNumber: 1,
  pageSize: 1000,
  sortOrder: "asc",
  sortColumn: "task",
  searchQuery: "",
  assetId: 0,
};
export const GRAPH_PARAMS = ["Asset Age", "Remaining Life"];
