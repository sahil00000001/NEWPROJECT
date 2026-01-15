import { API_USER_PREFERENCE } from "../../../../core/constants/RouteConstants";
import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../../core/providers/interceptors/AxiosInterceptor";
import { API_LIST } from "../constants/AssetauditLogsConstants";

export const AssetAuditLogsColumns = async (
  siteName: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=AssetAuditLogs&siteName=${siteName}`,
    { ...config }
  );
};

export const UpdateAssetAuditLogsColumns = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_USER_PREFERENCE, payload, { ...config });
};

export const AssetAuditLogsList = async (payload: any) => {
  return ApiEndPoint.post<any>(API_LIST, payload, {
    showToastOn404: false,
    showToastOn403: false,
  } as CustomAxiosRequestConfig);
};