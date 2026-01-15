import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../../core/providers/interceptors/AxiosInterceptor";
import {
  REFRIGERANT_LOG_LIST,
  API_USER_PREFERENCE,
  ADD_REFRIGERANT_LOG,
  REFRIGERANT_LOG_DROPDOWNS,
} from "../constants/RefrigerantLogConstants";
import { API_ADVANCE_FILTER } from "../constants/RefrigerantLogConstants";

export const getAdvanceFilter = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_ADVANCE_FILTER + `?siteId=${payload?.siteId}&type=${payload?.type}`,
    {
      showLoader: false,
      showToastOn404: false,
      ...config,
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

// Get all refrigerant logs 
export const RefrigerantLogList = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(REFRIGERANT_LOG_LIST, payload, {
    showToastOn404: false,
    ...config,
  } as CustomAxiosRequestConfig);
};

// Get column preferences 
export const RefrigerantLogColumn = async (
  siteName: string,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=RefrigerantLog&siteName=${siteName}`,
    {
      ...config,
    }
  );
};

// Update column preferences
export const UpdateRefrigerantLogColumn = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_USER_PREFERENCE, payload, {
    ...config,
  });
};

// Get refrigerant log by ID (for edit)
export const GetRefrigerantLogById = async (
  id: number,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(`${ADD_REFRIGERANT_LOG}/${id}`, {
    showLoader: false,
    showToastOn404: false,
    ...config,
  } as CustomAxiosRequestConfig);
};

// Add new refrigerant log 
export const AddRefrigerantLog = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(ADD_REFRIGERANT_LOG, payload, {
    ...config,
  } as CustomAxiosRequestConfig);
};

// Update existing refrigerant log
export const UpdateRefrigerantLog = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.put<any>(ADD_REFRIGERANT_LOG, payload, {
    ...config,
  } as CustomAxiosRequestConfig);
};

// Get dropdown data
export const GetRefrigerantLogDropdowns = async (
  siteId: number,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(`${REFRIGERANT_LOG_DROPDOWNS}?siteId=${siteId}`, {
    showLoader: false,
    showToastOn404: false,
    ...config,
  } as CustomAxiosRequestConfig);
};
// Delete refrigerant log
export const DeleteRefrigerantLog = async (
  id: number,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.delete<any>(`${ADD_REFRIGERANT_LOG}/${id}`, {
    ...config,
  } as CustomAxiosRequestConfig);
};

// Get users for logged by filter
export const GetRefrigerantLogUsers = async (
  siteId: number,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(`asset/refrigerantlogs-users?siteId=${siteId}`, {
    showLoader: false,
    showToastOn404: false,
    ...config,
  } as CustomAxiosRequestConfig);
};

// Get assets for asset name filter
export const GetRefrigerantLogAssets = async (
  siteId: number,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(`asset/refrigerantlogs-assets?siteId=${siteId}`, {
    showLoader: false,
    showToastOn404: false,
    ...config,
  } as CustomAxiosRequestConfig);
};