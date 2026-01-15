import { API_USER_PREFERENCE } from "../../../../core/constants/RouteConstants";
import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../../core/providers/interceptors/AxiosInterceptor";
import { API_AUDIT_LOGS, API_AUDIT_TYPES, API_AUDIT_LOGS_EXPORT } from "../constants/AuditConstants";
import { IAuditLogListPayload } from "../model/AuditsInterface";

export const GetAuditTypes = async (config?: CustomAxiosRequestConfig) => {
  return ApiEndPoint.get<any>(API_AUDIT_TYPES, {
    showToastOn404: false,
    ...config,
  } as CustomAxiosRequestConfig);
};

export const GetAuditLogsList = async (
  payload: IAuditLogListPayload,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_AUDIT_LOGS, payload, {
    showToastOn404: false,
    showToastOn403: false,
    ...config,
  } as CustomAxiosRequestConfig);
};

// Get saved columns preference
export const GetAuditLogsColumns = async (
  auditType: string,
  siteName: string,
  config?: CustomAxiosRequestConfig
) => {
  const type = `${auditType}Logs`;
  return ApiEndPoint.get<any>(
    `${API_USER_PREFERENCE}?type=${type}&siteName=${siteName}`,
    { ...config }
  );
};

// Update columns preference
export const UpdateAuditLogsColumns = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_USER_PREFERENCE, payload, { ...config });
};

export const ExportAuditLogsToExcel = async (
  payload: IAuditLogListPayload,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_AUDIT_LOGS_EXPORT, payload, {
    responseType: 'blob',
    showToastOn404: false,
    showToastOn403: false,
    ...config,
  } as CustomAxiosRequestConfig);
};