import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../core/providers/interceptors/AxiosInterceptor";
import {
  API_LIST,
  API_WORKFLOW,
  API_USER_PREFERENCE,
  WORKFLOW_HISTORY_ENDPOINT,
} from "../constants/FormConstants";

import {WorkflowHistoryResponse} from "../model/FormInterface";

export const formatFilePathsInResponse: any = (data: any) => {
  if (!data) return data;

  if (Array.isArray(data)) {
    return data.map((item) => formatFilePathsInResponse(item));
  }

  if (typeof data === "object" && data.filePath) {
    const baseUrl = ApiEndPoint.defaults.baseURL
      ?.replace(/\/+$/, "") 
      ?.replace(/\/api$/, ""); 
    const formattedFilePath = data.filePath
      .replace(/\\/g, "/") 
      .replace(/^\/+/, ""); 

    return {
      ...data,
      filePath: `${baseUrl}/${formattedFilePath}`, 
    };
  }

  return data;
};
export const WorkflowColumn = async (
  siteName: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=Workflow&siteName=${siteName}`,
    {
      ...config,
    }
  );
};

export const UpdateWorkflowColumn = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_USER_PREFERENCE, payload, {
    ...config,
  });
};

export const WorkFlowList = async (payload: any) => {
  return ApiEndPoint.post<any>(API_LIST, payload, {
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};

export const DeleteWorkflow = async (id: number) => {
  return ApiEndPoint.delete<any>(API_WORKFLOW  + "/" + id);
};
export const EditWorkflow = async (payload: any) => {
  return ApiEndPoint.put<any>(API_WORKFLOW, payload);
};
export const AddWorkflow = async (payload: any) => {
  return ApiEndPoint.post<any>(API_WORKFLOW, payload);
};
export const GetWorkflowById = async (id: number, SITE_NAME: string) => {
  return ApiEndPoint.get<any>(SITE_NAME + "/" + API_WORKFLOW + "/" + id);
};

export const GetWorkflowHistory = async (workflowId: number): Promise<WorkflowHistoryResponse> => {
  const endpoint = `${WORKFLOW_HISTORY_ENDPOINT}/${workflowId}`;
  const response = await ApiEndPoint.get<WorkflowHistoryResponse>(endpoint);
  return response.data;
};
