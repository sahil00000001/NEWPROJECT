import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../../core/providers/interceptors/AxiosInterceptor";
import {
  USER_AUDIT_LOGS_LIST,
  API_USER_PREFERENCE,
} from "../constants/UserAuditLogsConstants";
import { IUserAuditLogsPayload } from "../modal/UserAuditLogsInterface";

export const UserAuditLogsList = async (
  payload: IUserAuditLogsPayload,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(USER_AUDIT_LOGS_LIST, payload, {
    showToastOn404: false,
    showToastOn403: false,
    ...config,
  } as CustomAxiosRequestConfig);
};

export const UserAuditColumn = async (
  siteName: string,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=UserAuditLogs&siteName=${siteName}`,
    {
      ...config,
    }
  );
};

export const UpdateUserAuditColumn = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_USER_PREFERENCE, payload, {
    ...config,
  });
};