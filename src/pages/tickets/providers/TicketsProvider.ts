import { API_USER_PREFERENCE } from "../../../core/constants/RouteConstants";
import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../core/providers/interceptors/AxiosInterceptor";
import {
  ADD_TICKETS,
  API_ADVANCE_FILTER,
  ADDLOGS,
  API_LIST,
  API_LIST_Details,
  API_LIST_WORKfLOW,
  API_OUTLET_LIST,
  ATTRIBUTES,
  LOGS,
  UPDATE_API,
  WORKFLOW_TASK_BY_ID,
  API_GET_WORKFLOW_USERS,
  API_ASSIGN_WORKFLOW_USERS,
  API_GET_TASK_ATTACHMENTS,
  API_DELETE_TASK_ATTACHMENTS,
  API_ADD_TASK_ATTACHMENTS,
  CANCEL_TICEKTS,
  ISSUBMIT_FORM,
  TicketsByID,
  API_GET_TICKET_ATTACHMENTS,
  ADDLINKS,
  LINKS,
  DELETE_LINK,
  EDIT_LINK,
  EDIT_TICKET_TITLE,
  GET_TASK_LIST,
  GET_ASSET_BY_ASSET_NAME,
  GET_assetTypeList,
  GET_TIMELINE,
  API_GET_ASSET_DRAWER_DETAILS,
  PUBLISH_TO_NOTIFICATION,
  GET_PLANNER_TASK_CHANGES,
  ASSET_APPROVAL,
  CREATE_SUB_TICKET,
  GET_TICKET_STATUS_UPDATE,
  AMEND_TITLE,
  DEFER_TICKET,
  PUBLISH_LOGS,
  GET_ATTENDED_ASSETS,
  GET_UNATTENDED_ASSETS,
} from "../constants/TicketsConstants";
import { LinkItem } from "../model/TicketsInterface";

export const TicketsColumns = async (
  siteName: any,
  type: string,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=${type}&siteName=${siteName}`,
    {
      ...config,
    }
  );
};

export const UpdateTicketsColumns = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_USER_PREFERENCE, payload, {
    ...config,
  });
};

export const AllTicketsList = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_LIST, payload, {
    showToastOn404: false,
    ...config,
  } as CustomAxiosRequestConfig);
};
export const GetTicketByID = async (ticketID: any) => {
  return ApiEndPoint.get<any>(TicketsByID + "/" + ticketID, {
    showLoader: false,
  } as CustomAxiosRequestConfig);
};

export const GetTicketsDetails = async (userId: number) => {
  return ApiEndPoint.get<any>(`${API_LIST_Details}?ticketId=${userId}`, {
    showLoader: true,
  } as CustomAxiosRequestConfig);
};
export const GetOutletList = async (userId: number) => {
  return ApiEndPoint.get<any>(`${API_OUTLET_LIST}/${userId}`);
};
export const IsSubmitForm = async (userId: number) => {
  return ApiEndPoint.get<any>(ISSUBMIT_FORM + "/" + userId, {
    showLoader: false,
  } as CustomAxiosRequestConfig);
};

export const WorkFlowList = async () => {
  return ApiEndPoint.get<any>(API_LIST_WORKfLOW, {
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};

export const AddTickets = async (payload: any) => {
  const response = await ApiEndPoint.post<any>(ADD_TICKETS, payload);
  return response;
};

export const SubmitFormTickets = async (payload: any) => {
  const response = await ApiEndPoint.post<any>(UPDATE_API, payload);
  return response;
};

export const GetDataByfieldName = async ({
  processedRequestBody,
  RemovedApiURL,
  method,
}: any) => {
  const httpMethod = method?.toLowerCase() || "get";

  let response;

  switch (httpMethod) {
    case "get":
      response = await ApiEndPoint.get<any>(`${RemovedApiURL}`, {
        showLoader: false,
        showToastOn404: false,
      } as CustomAxiosRequestConfig);
      break;
    case "post":
      response = await ApiEndPoint.post<any>(
        `${RemovedApiURL}`,
        processedRequestBody,
        {
          showLoader: false,
          showToastOn404: false,
        } as CustomAxiosRequestConfig
      );
      break;
    case "put":
      response = await ApiEndPoint.put<any>(
        `${RemovedApiURL}`,
        processedRequestBody
      );
      break;
    case "patch":
      response = await ApiEndPoint.patch<any>(
        `${RemovedApiURL}`,
        processedRequestBody
      );
      break;
    case "delete":
      response = await ApiEndPoint.delete<any>(`${RemovedApiURL}`);
      break;
    default:
      throw new Error(`Unsupported HTTP method: ${method}`);
  }

  return response;
};

export const GetWorkFlowTaskById = (id: number) => {
  return ApiEndPoint.get<any>(WORKFLOW_TASK_BY_ID + id, {
    showLoader: false,
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};

export const GetLogs = async (payload: any) => {
  if (!payload.ID) return;
  return ApiEndPoint.get<any>(
    `${LOGS}${payload.FieldName}?${payload.FieldName}=${payload.ID}`,
    {
      showLoader: false,
      showToastOn404: false,
    } as CustomAxiosRequestConfig
  );
};

export const TicketsAttributes = async (ticketType?:string) => {
  return ApiEndPoint.get<any>(ATTRIBUTES+`?ticketType=${ticketType}`, {
    showLoader: false,
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};

export const getAdvanceFilter = async (payload: any) => {
  return ApiEndPoint.get<any>(
    API_ADVANCE_FILTER + `?siteId=${payload?.siteId}&type=${payload?.type}`,
    {
      showLoader: false,
      showToastOn404: false,
    } as CustomAxiosRequestConfig
  );
};

export const SaveAdvanceFilter = async (payload: any) => {
  return ApiEndPoint.post<any>(API_ADVANCE_FILTER, payload, {
    showLoader: false,
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};

export const AddLogs = (payload: any) => {
  return ApiEndPoint.post<any>(ADDLOGS, payload);
};

export const GetWorkflowUsers = async (payload: any) => {
  return ApiEndPoint.get<any>(
    API_GET_WORKFLOW_USERS +
      `?site=${payload?.siteName}&userOwnerGroup=${payload?.userGroup}`,
    {
      showLoader: false,
      showToastOn404: false,
    } as CustomAxiosRequestConfig
  );
};

export const AssignWorkflowTaskUser = async (payload: any) => {
  return ApiEndPoint.post<any>(API_ASSIGN_WORKFLOW_USERS, payload, {
    showLoader: false,
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};

export const GetTaskAttachments = async (taskId: number) => {
  if (!taskId) return;
  return ApiEndPoint.get<any>(API_GET_TASK_ATTACHMENTS + taskId, {
    showLoader: false,
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};

export const GetTicketAttachments = async (payload: {
  id: number;
  field: string;
}) => {
  if (!payload.id) return;
  return ApiEndPoint.get<any>(
    `${API_GET_TICKET_ATTACHMENTS}${payload.field}/${payload.id}`,
    {
      showLoader: false,
      showToastOn404: false,
    } as CustomAxiosRequestConfig
  );
};

export const AddTaskAttachments = async (payload: any) => {
  return ApiEndPoint.post<any>(API_ADD_TASK_ATTACHMENTS, payload);
};

export const DeleteTaskAttachments = async (id: number) => {
  return ApiEndPoint.delete<any>(API_DELETE_TASK_ATTACHMENTS + id);
};

export const CanCelTicketsApi = async (payload: any) => {
  return ApiEndPoint.put<any>(
    `${CANCEL_TICEKTS}?reason=${payload.reason}&ticketId=${payload?.ticketId}`
  );
};
export const CreateSubTicket = async (payload: any) => {
  return ApiEndPoint.post<any>(`${CREATE_SUB_TICKET}`, payload);
};

export const formatDownloadFilePath = (filePath: string) => {
  if (!filePath) return filePath;

  const baseUrl = ApiEndPoint.defaults.baseURL
    ?.replace(/\/+$/, "")
    ?.replace(/\/api$/, "");
  const formattedFilePath = filePath.replace(/\\/g, "/").replace(/^\/+/, "");

  return `${baseUrl}/${formattedFilePath}`;
};

// Cost CRUD API calls
export const MaintenanceCostList = async (id: number) => {
  return ApiEndPoint.get<any>("/WorkFlowTaskMaintenanceCost/ticketId/" + id, {
    showLoader: false,
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};
export const DeleteMaintenanceCost = async (id: number) => {
  return ApiEndPoint.delete<any>("/WorkFlowTaskMaintenanceCost/" + id);
};
export const EditMaintenanceCost = async (payload: any) => {
  return ApiEndPoint.put<any>("/WorkFlowTaskMaintenanceCost/edit", payload);
};
export const AddMaintenanceCost = async (payload: any) => {
  return ApiEndPoint.post<any>("/WorkFlowTaskMaintenanceCost", payload);
};

export const TicketLogList = async (id: number) => {
  return ApiEndPoint.get<any>("/workflowtasklog/taskId?taskId=" + id, {
    showLoader: false,
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};
export const GetTicketkAttachments = async (ticketId: number) => {
  return ApiEndPoint.get<any>(API_GET_TICKET_ATTACHMENTS + ticketId, {
    showLoader: false,
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};

export const RelationList = async (id: number) => {
  return ApiEndPoint.get<any>("/WorkFlowTasksRelation/" + id, {
    showLoader: false,
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};
export const DeleteRelation = async (id: number) => {
  return ApiEndPoint.delete<any>("/WorkFlowTasksRelation/" + id);
};

export const AddRelation = async (payload: any) => {
  return ApiEndPoint.post<any>("/WorkFlowTasksRelation", payload);
};

export const GetRelations = async (payload: any) => {
  return ApiEndPoint.post<any>(
    `WorkFlowTasksRelation/search-tickets`,
    payload,
    {
      showLoader: false,
      showToastOn404: false,
    } as CustomAxiosRequestConfig
  );
};

export const GetLinks = async (payload: { id: any; field: string }) => {
  if (!payload.id) {
    return;
  }

  return ApiEndPoint.get<LinkItem[]>(
    `${LINKS}${payload.field}?${payload.field}=${payload.id}`,
    {
      showLoader: false,
      showToastOn404: false,
    } as CustomAxiosRequestConfig
  );
};

export const AddLinks = async (payload: any) => {
  return ApiEndPoint.post<any>(ADDLINKS, payload, {
    showLoader: false,
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};

export const EditLink = async (payload: any) => {
  const response = await ApiEndPoint.put<any>(EDIT_LINK, payload);
  return response;
};

export const DeleteLink = async (id: number) => {
  return ApiEndPoint.delete<any>(`${DELETE_LINK}${id}`);
};
export const editTicketTitle = async (payload: any) => {
  const response = await ApiEndPoint.put<any>(EDIT_TICKET_TITLE, payload);
  return response;
};

export const getTaskList = async (payload: any) => {
  return ApiEndPoint.get<any>(
    `${GET_TASK_LIST}?siteId=${payload.SiteId}&assetTypeName=${payload.AssetType}&searchQuery=${payload.textQuery}`,

    {
      showLoader: false,
      showToastOn404: false,
    } as CustomAxiosRequestConfig
  );
};

export const getAssetList = async (payload: any) => {
  return ApiEndPoint.get<any>(
    `${GET_assetTypeList}?siteId=${payload.SiteId}&groupCode=${payload.groupCode}`,

    {
      showLoader: false,
      showToastOn404: false,
    } as CustomAxiosRequestConfig
  );
};

export const getAttendedAssetsList = async (payload: any) => {
  return ApiEndPoint.get<any>(
    `${GET_ATTENDED_ASSETS}?ticketId=${payload.ticketId}`,
    {
      showLoader: false,
      showToastOn404: false,
    } as CustomAxiosRequestConfig
  );
};

export const getUnAttendedAssetsList = async (payload: any) => {
  return ApiEndPoint.get<any>(
    `${GET_UNATTENDED_ASSETS}?ticketId=${payload.ticketId}`,
    {
      showLoader: false,
      showToastOn404: false,
    } as CustomAxiosRequestConfig
  );
};

export const getAssetByAssetName = async (payload: any) => {
  return ApiEndPoint.get<any>(
    `${GET_ASSET_BY_ASSET_NAME}?siteId=${payload.siteId}&assetName=${payload.assetName}`,
    {
      showLoader: false,
      showToastOn404: false,
    } as CustomAxiosRequestConfig
  );
};

export const getTaskListByTicketId = async (payload: any) => {
  // Format frequencies array as comma-separated string for URL
  const frequenciesParam = Array.isArray(payload.frequencies)
    ? payload.frequencies.join(",")
    : payload.frequencies || "";

  return ApiEndPoint.get<any>(
    `${GET_TASK_LIST}?siteId=${payload.SiteId}&assetTypeName=${payload.AssetType}&searchQuery=${payload.textQuery}&frequencies=${frequenciesParam}&isInHouse=${payload.isInHouse}`,

    {
      showLoader: false,
      showToastOn404: false,
    } as CustomAxiosRequestConfig
  );
};

export const getTicketTimelineData = async (ticketId: any) => {
  return ApiEndPoint.get<any>(
    `${GET_TIMELINE}?ticketId=${ticketId}`,

    {
      showLoader: false,
      showToastOn404: false,
    } as CustomAxiosRequestConfig
  );
};

export const GetAssetDrawerDetails = async (TicketId: number) => {
  if (!TicketId) return;
  return ApiEndPoint.get<any>(API_GET_ASSET_DRAWER_DETAILS + TicketId, {
    showLoader: false,
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};
export const PublishToNotification = async (payload: any, apiCall?: boolean) => {
  // return;
  if (apiCall) return;
  return ApiEndPoint.post<any>(PUBLISH_TO_NOTIFICATION, payload, {
    showLoader: false,
    showToastOn404: false,
    headers: {
      "X-API-Key": `"${import.meta.env.VITE_API_KEY}"` as string,
    },
  } as CustomAxiosRequestConfig);
};
export const SubmitAssetApproval = async (payload: any) => {
  return ApiEndPoint.post<any>(ASSET_APPROVAL, payload, {
    showLoader: false,
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};

export const GetTicketStatusUpadate = async (payload: any) => {
  return ApiEndPoint.put<any>(
    `${GET_TICKET_STATUS_UPDATE}?reason=${payload.reason}&ticketId=${payload.ticketId}`,
    {
      showLoader: false,
      showToastOn404: false,
    } as CustomAxiosRequestConfig
  );
};

export const AmendTitle = async (payload: any) => {
  return ApiEndPoint.post<any>(AMEND_TITLE, payload, {
    headers: {
      "X-API-Key": `"${import.meta.env.VITE_API_KEY}"` as string,
    },
  });
};

export const getPlannerTaskChanges = async (ticketId: any) => {
  if (!ticketId) return;
  return ApiEndPoint.get<any>(GET_PLANNER_TASK_CHANGES + ticketId, {
    showLoader: false,
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};
export const DeferMaintenanceTicket = async (payload: any) => {
  return ApiEndPoint.post<any>(DEFER_TICKET, payload, {
    showLoader: false,
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};

export const PublishLogs = async (payload: any) => {
  return ApiEndPoint.put<any>(
    `${PUBLISH_LOGS}${payload.id}/toggle-notification`,
    { isNotified: payload.isNotified } as any,
    {
      showLoader: false,
      showToastOn404: false,
    } as CustomAxiosRequestConfig
  );
};
