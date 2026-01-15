import { ColDef } from "../../../../components/table/components/CollapsibleTable/constants/CollapsibleTableConstants";

export const ASSET_REGISTER = "asset-register";
export const API_EXPORT_TO_EXCEL = "/asset-register/export-asset-register-excel"

export interface Pagination {
  page: number;
  rowsPerPage: number;
  totalCount: number;
  sortColumn: string;
  sortOrder: string;
}

export const DEFAULT_PAGINATION: Pagination = {
  page: 0,
  rowsPerPage: 20,
  totalCount: 0,
  sortColumn: "",
  sortOrder: "",
};

export const createAssetRegisterColumns = (t: (key: string, options?: any) => string): ColDef[] => [
  {
    field: "assetName",
    headerName: t("Asset Name", { ns: ["maintenanceTasks"] }),
    width: 250,
  },
  {
    field: "parentChild",
    headerName: t("Parent / Child", { ns: ["maintenanceTasks"] }),
    width: 130,
  },
  {
    field: "parentAsset",
    headerName: t("Parent Asset", { ns: ["maintenanceTasks"] }),
    width: 250,
  },
  {
    field: "plantType",
    headerName: t("Plant Type", { ns: ["maintenanceTasks"] }),
    width: 150,
  },
  {
    field: "building",
    headerName: t("Building", { ns: ["maintenanceTasks"] }),
    width: 100,
  },
  {
    field: "floor",
    headerName: t("Floor", { ns: ["maintenanceTasks"] }),
    width: 100,
  },
  {
    field: "room",
    headerName: t("Room", { ns: ["maintenanceTasks"] }),
    width: 100,
  },
  {
    field: "siteAliasName",
    headerName: t("Site Asset Alias", { ns: ["maintenanceTasks"] }),
    width: 150,
  },
  {
    field: "clientAssetAlias",
    headerName: t("Client Asset Alias", { ns: ["maintenanceTasks"] }),
    width: 160,
  },
  {
    field: "maintenancePlan",
    headerName: t("Maintenance Plan", { ns: ["maintenanceTasks"] }),
    width: 160,
  },
  {
    field: "assetType",
    headerName: t("Asset Type", { ns: ["maintenanceTasks"] }),
    width: 250,
  },
  {
    field: "discipline",
    headerName: t("Discipline", { ns: ["maintenanceTasks"] }),
    width: 150,
  },
  {
    field: "manufacturer",
    headerName: t("Manufacturer", { ns: ["maintenanceTasks"] }),
    width: 150,
  },
  {
    field: "modelNo",
    headerName: t("Model Number", { ns: ["maintenanceTasks"] }),
    width: 150,
  },
  {
    field: "serialNumber",
    headerName: t("Serial Number", { ns: ["maintenanceTasks"] }),
    width: 150,
  },
  {
    field: "assetRating",
    headerName: t("Asset Rating", { ns: ["maintenanceTasks"] }),
    width: 130,
  },
  {
    field: "refrigerantType",
    headerName: t("Refrigerant Type", { ns: ["maintenanceTasks"] }),
    width: 150,
  },
  {
    field: "businessCritical",
    headerName: t("Business Critical", { ns: ["maintenanceTasks"] }),
    width: 150,
  },
  {
    field: "installDate",
    headerName: t("Installation Date", { ns: ["maintenanceTasks"] }),
    width: 150,
    date: true,
  },
  {
    field: "warrantyStartDate",
    headerName: t("Warranty Start Date", { ns: ["maintenanceTasks"] }),
    width: 170,
    date: true,
  },
  {
    field: "warrantyEndDate",
    headerName: t("Warranty End Date", { ns: ["maintenanceTasks"] }),
    width: 170,
    date: true,
  },
  {
    field: "expectedLifeCycleInYears",
    headerName: t("Expected Life Cycle (Yrs)", { ns: ["maintenanceTasks"] }),
    width: 225,
  },
  {
    field: "adjustedYearOfReplacement",
    headerName: t("Adjusted Year Of Replacement", { ns: ["maintenanceTasks"] }),
    width: 240,
  },
  {
    field: "assetPurchasePrice",
    headerName: t("Purchase Price", { ns: ["maintenanceTasks"] }),
    width: 180,
  },
  {
    field: "assetCondition",
    headerName: t("Asset Condition", { ns: ["maintenanceTasks"] }),
    width: 150,
  },
  {
    field: "status",
    headerName: t("Status", { ns: ["maintenanceTasks"] }),
    width: 100,
  },
  {
    field: "subComponent1",
    headerName: t("Sub-Component 1", { ns: ["maintenanceTasks"] }),
    width: 250,
  },
  {
    field: "sub1Quantity",
    headerName: t("Sub-Component 1 Quantity", { ns: ["maintenanceTasks"] }),
    width: 215,
  },
  {
    field: "sub1LifeCycle",
    headerName: t("Sub-Component 1 Life Cycle", { ns: ["maintenanceTasks"] }),
    width: 225,
  },
  {
    field: "sub1ReplacementCost",
    headerName: t("Sub-Component 1 Replacement Cost", { ns: ["maintenanceTasks"] }),
    width: 280,
  },
  {
    field: "sub1ReplacementYear",
    headerName: t("Sub-Component 1 Replacement Year", { ns: ["maintenanceTasks"] }),
    width: 280,
  },
  {
    field: "subComponent2",
    headerName: t("Sub-Component 2", { ns: ["maintenanceTasks"] }),
    width: 250,
  },
  {
    field: "sub2Quantity",
    headerName: t("Sub-Component 2 Quantity", { ns: ["maintenanceTasks"] }),
    width: 215,
  },
  {
    field: "sub2LifeCycle",
    headerName: t("Sub-Component 2 Life Cycle", { ns: ["maintenanceTasks"] }),
    width: 225,
  },
  {
    field: "sub2ReplacementCost",
    headerName: t("Sub-Component 2 Replacement Cost", { ns: ["maintenanceTasks"] }),
    width: 280,
  },
  {
    field: "sub2ReplacementYear",
    headerName: t("Sub-Component 2 Replacement Year", { ns: ["maintenanceTasks"] }),
    width: 280,
  },
  {
    field: "subComponent3",
    headerName: t("Sub-Component 3", { ns: ["maintenanceTasks"] }),
    width: 250,
  },
  {
    field: "sub3Quantity",
    headerName: t("Sub-Component 3 Quantity", { ns: ["maintenanceTasks"] }),
    width: 215,
  },
  {
    field: "sub3LifeCycle",
    headerName: t("Sub-Component 3 Life Cycle", { ns: ["maintenanceTasks"] }),
    width: 225,
  },
  {
    field: "sub3ReplacementCost",
    headerName: t("Sub-Component 3 Replacement Cost", { ns: ["maintenanceTasks"] }),
    width: 280,
  },
  {
    field: "sub3ReplacementYear",
    headerName: t("Sub-Component 3 Replacement Year", { ns: ["maintenanceTasks"] }),
    width: 280,
  },
  {
    field: "comments",
    headerName: t("Comments", { ns: ["maintenanceTasks"] }),
    width: 150,
  },
];

export const VISIBLE_COLUMN = {
  assetName: true,
  parentChild: true,
  parentAsset: true,
  plantType: true,
  building: true,
  floor: true,
  room: true,
  siteAliasName: true,
  clientAssetAlias: true,
  maintenancePlan: true,
  assetType: true,
  discipline: true,
  manufacturer: true,
  modelNo: true,
  serialNumber: true,
  assetRating: true,
  refrigerantType: true,
  businessCritical: true,
  installDate: true,
  warrantyStartDate: true,
  warrantyEndDate: true,
  expectedLifeCycleInYears: true,
  adjustedYearOfReplacement: true,
  assetPurchasePrice: true,
  assetCondition: true,
  status: true,
  subComponent1: true,
  sub1Quantity: true,
  sub1LifeCycle: true,
  sub1ReplacementCost: true,
  sub1ReplacementYear: true,
  subComponent2: true,
  sub2Quantity: true,
  sub2LifeCycle: true,
  sub2ReplacementCost: true,
  sub2ReplacementYear: true,
  subComponent3: true,
  sub3Quantity: true,
  sub3LifeCycle: true,
  sub3ReplacementCost: true,
  sub3ReplacementYear: true,
  comments: true,
};
