import ApiEndPoint, { CustomAxiosRequestConfig } from "../../../../core/providers/interceptors/AxiosInterceptor";
import { API_ADVANCE_FILTER, API_USER_PREFERENCE, MAINTENANCE, MAINTENANCE_ATTRIBUTES } from "../constants/MaintenanceTaskConstants";


export const MaintenanceTaskList = async (payload: any) => {
    //TODO: Add API constants
    return ApiEndPoint.post<any>(MAINTENANCE + "/maintenance-tasks", payload, {
        showToastOn404: false,
        showToastOn403: false,
    } as CustomAxiosRequestConfig);
};

export const MaintenanceTaskColumn = async (
    siteName: string,
    config?: CustomAxiosRequestConfig
) => {
    return ApiEndPoint.get<any>(
        API_USER_PREFERENCE + `?type=MaintenanceTasks&siteName=${siteName}`,
        {
            ...config,
        }
    );
};

export const UpdateMaintenanceTaskColumn = async (
    payload: any,
    config?: CustomAxiosRequestConfig
) => {
    return ApiEndPoint.post<any>(API_USER_PREFERENCE, payload, {
        ...config,
    });
};

export const DeleteMaintenanceTask = async (id: any) => {
    return ApiEndPoint.delete<any>(MAINTENANCE + "/" + id);
};

export const AddMaintenanceTask = async (payload: any) => {
    const response = await ApiEndPoint.post<any>(MAINTENANCE, payload);
    return response;
};

export const EditMaintenanceTask = async (payload: any) => {
    const response = await ApiEndPoint.put<any>(MAINTENANCE, payload);
    return response;
};

export const GetMaintenanceTaskAttributes = async (payload: any) => {
    return ApiEndPoint.get<any>(MAINTENANCE_ATTRIBUTES+"/"+ payload,{
        showToastOn404: false,
    } as CustomAxiosRequestConfig);
};

export const GetMaintenanceTaskById = async (id: number) => {
    return ApiEndPoint.get<any>(MAINTENANCE + "/" + id, {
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
      showToastOn500: false,
    } as CustomAxiosRequestConfig);
  };