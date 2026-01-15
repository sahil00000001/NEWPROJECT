export const API_LIST = "tickets/all-tickets";
export const API_EXPORT_TO_EXCEL = "tickets/export-to-excel";
export const API_LIST_Details = "tickets/workflow-steps";
export const API_OUTLET_LIST = "tickets/Tasks";
export const TicketsByID = "tickets/ticket-details";
export const SUCCESS = "success";
export const ERROR = "error";
export const API_LIST_WORKfLOW = "/workflows/active";
export const ADD_TICKETS = "/NewTickets/create-ticket";
export const URL_TICKET_DETAILS = "/tickets/ticketDetails/";
export const WORKFLOW_TASK_BY_ID = "/NewTickets/workflow-task/";
export const UPDATE_API = "/NewTickets/update-task";
export const API_BASE_URL = "";
export const LOGS = "/workflowtasklog/";
export const ATTRIBUTES = "tickets/properties";
export const API_ADVANCE_FILTER = "advance-filter";
export const ADDLOGS = "/workflowtasklog";
export const BUSINESS_CRITICAL = "businessCritical";
export const NON_CRITICAL = "Non-Critical";
export const CRITICAL = "Critical";
export const Stat_utory = "statutory";
export const Statutory = "Statutory";
export const Non_Statutory = "Non-Statutory";
export const API_GET_WORKFLOW_USERS = "NewTickets/workflow-task-AssignUser";
export const API_ASSIGN_WORKFLOW_USERS = "NewTickets/update-AssignTicket";
export const API_GET_TASK_ATTACHMENTS = "ticketuploads/attachments/task/";
export const API_ADD_TASK_ATTACHMENTS = "ticketuploads/attachments/upload/";
export const API_DELETE_TASK_ATTACHMENTS = "ticketuploads/";
export const CANCEL_TICEKTS = "/GlobalTicket/cancelTicket";
export const ISSUBMIT_FORM = "NewTickets/ticket-submission-eligibility";
export const PENDING = "Pending";
export const RESOLVED = "Resolved";
export const API_GET_TICKET_ATTACHMENTS = "ticketuploads/attachments/";
export const LINKS = "/workflowtaskurl/";
export const ADDLINKS = "/workflowtaskurl";
export const DELETE_LINK = "/workflowtaskurl/";
export const EDIT_LINK = "/workflowtaskurl";
export const EDIT_TICKET_TITLE = "/tickets/update-title";
export const GET_TASK_LIST = "/TicketDropdown/maintenance-tasks";
export const GET_ASSET_LIST = "/TicketDropdown/assets";
export const GET_ASSET_BY_ASSET_NAME = "asset/get-asset-by-name";
export const GET_assetTypeList = "tickets/asset-associated";
export const GET_ATTENDED_ASSETS = "tickets/asset-attended";
export const GET_UNATTENDED_ASSETS = "tickets/asset-unattended";
export const GET_TIMELINE = "/NewTickets/timeline";
export const API_GET_ASSET_DRAWER_DETAILS = "/asset/approval-drawer/";
export const PUBLISH_TO_NOTIFICATION = "/TicketNotification/process";
export const GET_PLANNER_TASK_CHANGES = "/planner/planner-approval-drawer/";
export const ASSET_APPROVAL = "/NewTickets/approve-asset";
export const CREATE_SUB_TICKET = "/NewTickets/create-sub-ticket";
export const GET_TICKET_STATUS_UPDATE = "/tickets/pending-approval-status";
export const AMEND_TITLE = "/NewTickets/AmendTitle";
export const DEFER_TICKET = "tickets/schedule-defer";
export const DEFER_TICKET_APPROVAL = "Defer Ticket Approval";
export const PUBLISH_LOGS = "workflowtasklog/workflowtasklog/";
export const ALLTICKETS = "ALLTICKETS";

interface StatusConfig {
  backgroundColor: string;
  color: string;
  hoverColor?: string;
  borderColor?: string;
}

export const TICKET_STATUS_CONFIG: Record<string, StatusConfig> = {
  Pending: {
    backgroundColor: "#ff5722",
    color: "#fff",
    borderColor: "#bf360c",
  },
  InProgress: {
    backgroundColor: "#fdd835",
    color: "#000",
    borderColor: "#fdd835",
  },
  Resolved: {
    backgroundColor: "#4CAF50",
    color: "#fff",
    borderColor: "#4CAF50",
  },
  Cancelled: {
    backgroundColor: "#FF9800",
    color: "#fff",
    borderColor: "#FF9800",
  },
  "Pending Approval": {
    backgroundColor: "#2563EB",
    color: "#fff",
    borderColor: "#000",
  },
  Draft: {
    backgroundColor: "#9e9e9e",
    color: "#fff",
    borderColor: "#9e9e9e",
  },
  Deferred: {
    backgroundColor: "#757575",
    color: "#fff",
    borderColor: "#000",
  },
  "Technical Complete": {
    backgroundColor: "#559ed4",
    color: "#fff",
    borderColor: "#559ed4",
  },
  "Complete Pending Closure": {
    backgroundColor: "#559ed4",
    color: "#fff",
    borderColor: "#559ed4",
  },
  CompletePendingClosure: {
    backgroundColor: "#559ed4",
    color: "#fff",
    borderColor: "#559ed4",
  },
  Blocked: {
    backgroundColor: "#d84315",
    color: "#fff",
    borderColor: "#bf360c",
  },
};

export const ACTIONS = {
  edit: false,
  delete: true,
  view: false,
  add: false,
};

export const TICKET_PREFERENCE_TYPE = {
  HISTORICALTICKETS: "HistoricalTickets",
  ALLTICKETS: "AllTickets",
} as const;

export const LIST_PAYLOAD = {
  siteName: "",
  pageNumber: 1,
  pageSize: 500,
  sortOrder: "asc",
  sortColumn: "firstName",
  searchQuery: "",
};

export const INITIAL_USER_DATA = {
  id: 0,
  wid: 0,
  title: "",
  sid: 0,
};

export const COLUMNS = [
  "ID",
  "Type",
  "Title",
  "Statutory",
  "BusinessCritical",
  "creator",
  "FinishTarget",
  "StartTarget",
  "asset",
];

export interface ResizableCellProps {
  children: React.ReactNode;
  onResize: (width: number) => void;
  width: number;
  minWidth?: number;
}

export const INITIAL_TICKETS_DATA = {
  ticketsID: 0,
  Reportedby: "",
  Onbehalfof: "",
  ReportedDate: "",
  ActualDate: "",
  areaonsiteimpect: "",
  Other: "",
  loadImpact: "",
  hseIncident: "",
  Details: "",
  sererity: "",
};
export interface SectionModified {
  pendingTask: boolean;
  resolvedTask: boolean;
  logs: boolean;
  relations: boolean;
  costs: boolean;
}
export interface FormVariable {
  id?: string;
  formVariableName: string;
  variableType: string; // "text" | "String" | "object" | "Boolean" | "date"
  variableValue: string;
  variableValueInfo: string;
  formVariableLabel: string;
  formConfig?: any;
}
export interface FormData {
  pendingTask: TaskSection;
  resolvedTask: TaskSection;
  logs?: any;
  relations?: any;
  costs?: any;
  workFlowFormVariables: any;
}
export interface WorkFlowTask {
  workFlowFormVariables?: FormVariable[];
  taskName?: string;
  resolvedDate?: string;
  assignee?: string;
  taskGroupId?: string;
  workflowTaskStatus?: string;
  taskId?: number;
}

export interface TaskSection {
  workFlowTasks?: WorkFlowTask[];
  workFlowFormVariables?: FormVariable[];
  workFlowName?: any;
  creator?: any;
  ticketTitle?: any;
  taskCreateTime?: any;
  taskStatus?: any;
  userId?: any;
  taskId?: any;
  ticketId?: any;
  assignee?: string;
  taskGroupName?: string;
  taskName?: string;
  createdDate?: string;
  workflowTaskStatus?: string;
}

export const ADVANCED_FILTER = {
  ticketId: null,
  title: null,
  taskName: null,
  location: null,
  creator: null,
  ticketType: null,
  asset: null,
  levelOfWork: null,
  status: null,
  frequency: null,
  assignedTo: null,
  ownerGroup: null,
  targetStartDate: {
    start: null,
    end: null,
  },
  targetEndDate: {
    start: null,
    end: null,
  },
  actualStartDate: {
    start: null,
    end: null,
  },
  actualEndDate: {
    start: null,
    end: null,
  },
  createdDate: {
    start: null,
    end: null,
  },
  closedDate: {
    start: null,
    end: null,
  },
  statutory: null,
  nonStatutory: null,
  critical: null,
  nonCritical: null,
  vendor: null,
};

export const TICKETTYPES = [
  { id: "ALLTICKETS", name: "All Tickets" },
  { id: "MYTICKETS", name: "My Tickets" },
  { id: "GROUPTICKETS", name: "My Group Tickets" },
];

export const defaultColumn = {
  ticketId: true,
  type: true,
  title: true,
  businessCritical: true,
  statutory: true,
  status: true,
  creator: true,
  targetStart: true,
  targetFinish: true,
  activeWorkflow: true,
  taskName: true,
  asset: true,
  location: true,
  ppmType: true,
  sla: true,
  assignee: true,
  lastLogDetails: true,
  frequency: true,
  vendor: true,
  riskLevel: true,
  ownerGroup: true,
  defect: true,
  warranty: true,
  closed: true,
  createdOn: true,
  lastLogDate: true,
  hseIncident: true,
  loadImpact: true,
};

export const VISIBLE_COLUMN = {
  ticketId: true,
  type: true,
  title: true,
  businessCritical: true,
  statutory: true,
  status: true,
  creator: true,
  targetStart: true,
  targetFinish: true,
  activeWorkflow: true,
  taskName: true,
  asset: true,
  location: true,
  ppmType: true,
  sla: true,
  assignee: true,
  lastLogDetails: true,
  frequency: true,
  vendor: true,
  riskLevel: true,
  ownerGroup: true,
  defect: true,
  warranty: true,
  closed: true,
  createdOn: true,
  lastLogDate: true,
  hseIncident: true,
  loadImpact: true,
};

export const COST_LIST_PAYLOAD = {
  siteId: 1,
  pageNumber: 1,
  pageSize: 500,
  sortOrder: "desc",
  sortColumn: "createdon",
  searchQuery: "",
};

export const INITIAL_COST_DATA = {
  id: 0,
  detail: "",
  additionalCost: null,
  purchaseOrder: null,
};
export const INITIAL_RELATION_DATA = {
  ticketIdRelation: null,
};

// Map browser locales to dayjs supported locales
export const localeMap: Record<string, string> = {
  en: "en",
  "en-US": "en",
  "en-GB": "en-gb",
  "en-gb": "en-gb", // lowercase variant
  "en-AU": "en-gb", // Australia uses UK date format
  "en-NZ": "en-gb", // New Zealand uses UK date format
  "en-CA": "en-gb", // Canada often uses UK date format
  es: "es",
  "es-ES": "es",
  fr: "fr",
  "fr-FR": "fr",
  de: "de",
  "de-DE": "de",
  it: "it",
  "it-IT": "it",
  pt: "pt",
  "pt-BR": "pt",
  ru: "ru",
  "ru-RU": "ru",
  ja: "ja",
  "ja-JP": "ja",
  ko: "ko",
  "ko-KR": "ko",
  zh: "zh",
  "zh-CN": "zh",
  "zh-TW": "zh",
  ar: "ar",
  "ar-SA": "ar",
  he: "he",
  "he-IL": "he",
};

export const TICKET_STATUS = {
  PENDING: "Pending",
  IN_PROGRESS: "InProgress",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
  PENDING_APPROVAL: "Pending Approval",
  DEFERRED: "Deferred",
  CANCELLED: "Cancelled",
  DEFER: "Defer",
  CANCEL: "Cancel",
};

export const TICKET_VARIABLES = {
  Location: "Location",
  AssetDescription: "Asset Description",
  LocationDescription: "Location Description",
  AssetApproval: "Asset Approval",
  PlannerApproval: "Planner Approval",
  TicketType_Maintenance_Management: "AdhocMaintenance",
};

export const COLUMN_FIELDS = {
  TICKET_ID: "ticketId",
};

export const ASSET_CONSTANTS = {
  ASSET_TYPE: "Asset",
  ASSET_GROUP_TYPE: "AssetGroup",
  ASSET_GROUP_DISPLAY: "Asset Group",
} as const;
