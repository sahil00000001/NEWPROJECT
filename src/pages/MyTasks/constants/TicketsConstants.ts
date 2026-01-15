export const API_LIST = "tickets/all-tickets";
export const API_LIST_Details = "tickets/Tasks";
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
export const ACTIONS = {
  edit: false,
  delete: true,
  view: false,
  add: false,
};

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
  HSEincident: "",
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
  // other task properties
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
}

export const ADVANCED_FILTER = {
  ticketId: null,
  title: null,
  ticketType: null,
  asset: null,
  levelOfWork: null,
  status: null,
  frequency: null,
  assignedTo: null,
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
