import type { AxiosRequestConfig } from "axios";
import ApiEndPoint from "../../../../core/providers/interceptors/AxiosInterceptor";
import { API_FAULTY_SENSOR, API_EXPORT_TO_EXCEL } from "../constants/FaultySensorReportConstants";

export type CustomAxiosRequestConfig = AxiosRequestConfig & {
  showToastOn404?: boolean;
};

export const getFaultySensorReport = async (
  params: {
    siteId: number;
    year: number;
    month: number;
  },
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get(API_FAULTY_SENSOR, {
    params,
    showToastOn404: false,
    showToastOn403: false,
    ...config,
  } as CustomAxiosRequestConfig);
};

export const ExportToExcel = async (
  params: {
    siteId: number;
    year: number;
    month: number;
  },
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post(
    API_EXPORT_TO_EXCEL,
    {},
    {
      params,
      showToastOn404: false,
      responseType: 'blob',
      ...config,
    } as CustomAxiosRequestConfig
  );
};