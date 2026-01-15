import BaseNode from "../components/customNodes/BaseNode";
import ViewBaseNode from "../components/customNodes/ViewBaseNode";
import TextNode from "../components/customNodes/TextNode";

export const FLOORPLAN = "floor-plan";
export const API_USER_PREFERENCE = "user-preference";
export const API_ASSET_TYPES_SITEID = "floor-plan/floor-plan-asset-types/";
export const ADD_FLOOR_PLAN_FILE =
  "floor-plan/attachments/upload-floorPlan-bgImage";
export const BG_IMAGE_FILE_PATH = "Uploads/005_FloorPlan/";

export const ACTIONS = {
  edit: false,
  delete: true,
  view: false,
  add: false,
};

export const LIST_PAYLOAD = {
  siteName: "",
  pageNumber: 0,
  pageSize: 0,
  sortOrder: "desc",
  sortColumn: "createdon",
  searchQuery: "",
};

export const INITIAL_FLOORPLAN_DATA = {
  id: 0,
  name: "",
  description: "",
  siteName: "",
  floorData: "",
};

export const TestId = {
  name: "name",
  description: "description",
  cancelbtn: "cancel-btn",
  savebtn: "save-btn",
  floorplanaddButton: "floorplanaddButton",
};

export const COLUMNS = ["name", "description", "createdBy", "createdOn"];
// Define only Text and BaseNode as node types
export const nodeTypes: any = {
  // Basic nodes
  Text: TextNode,

  // All asset types will use the BaseNode component
  BaseNode: BaseNode,
};

// For view mode, use ViewBaseNode for all nodes
export const viewNodeTypes: any = {
  BaseNode: ViewBaseNode,
  Text: TextNode,
};
