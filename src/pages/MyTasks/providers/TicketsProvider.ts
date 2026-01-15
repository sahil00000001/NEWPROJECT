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
} from "../constants/TicketsConstants";

export const TicketsColumns = async (
  siteName: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=AllTickets&siteName=${siteName}`,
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

export const GetTicketsDetails = async (userId: number) => {
  return ApiEndPoint.get<any>(API_LIST_Details + "/" + userId);
};
export const IsSubmitForm = async (userId: number) => {
  return ApiEndPoint.get<any>(ISSUBMIT_FORM + "/" + userId);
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
  // processedRequestBody,
  RemovedApiURL,
}: any) => {
  const response = await ApiEndPoint.get<any>(
    `${RemovedApiURL}`
  );
  return response;
};

export const GetWorkFlowTaskById = async (id: number) => {
  const response = await ApiEndPoint.get<any>(WORKFLOW_TASK_BY_ID + id, {
    showLoader: false,
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
  return response;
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

export const TicketsAttributes = async () => {
  return ApiEndPoint.get<any>(ATTRIBUTES, {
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

export const AddLogs = async (payload: any) => {
  const response = await ApiEndPoint.post<any>(ADDLOGS, payload);
  return response;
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
  return ApiEndPoint.get<any>(API_GET_TASK_ATTACHMENTS + taskId, {
    showLoader: false,
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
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

export const formatDownloadFilePath = (filePath: string) => {
  if (!filePath) return filePath;

  const baseUrl = ApiEndPoint.defaults.baseURL
    ?.replace(/\/+$/, "")
    ?.replace(/\/api$/, "");
  const formattedFilePath = filePath.replace(/\\/g, "/").replace(/^\/+/, "");

  return `${baseUrl}/${formattedFilePath}`;
};
