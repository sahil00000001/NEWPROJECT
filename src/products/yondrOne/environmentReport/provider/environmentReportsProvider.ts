import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../../core/providers/interceptors/AxiosInterceptor";
import { ENVIRONMENT_REPORTS_USER_PREFERENCE_ENDPOINT } from "../constants/environmentReportsConstants";

export const GetEnvironmentReportData = async (payload: {
  siteId: number;
  month: number;
  year: number;
  dataHallName: string;
  measurements: string;
}) => {
  return ApiEndPoint.post<any>("environment-report/read-report-data", payload, {
    showToastOn404: false,
    showLoader: false,
  } as CustomAxiosRequestConfig);
};

export const GetMeasurements = async (siteId: number) => {
  return ApiEndPoint.get<any>(
    `environment-report/measurements?Siteid=${siteId}`,
    {
      showToastOn404: false,
      showLoader: false,
    } as CustomAxiosRequestConfig
  );
};

export const GetDataHalls = async (siteId: number, measurement: string) => {
  return ApiEndPoint.get<any>(
    `environment-report/data-halls?Siteid=${siteId}&measurements=${measurement}`,
    {
      showToastOn404: false,
      showLoader: false,
    } as CustomAxiosRequestConfig
  );
};

export const GetSlaData = async (siteId: number, measurement: string) => {
  return ApiEndPoint.get<any>(
    `environment-report/sla-data?Siteid=${siteId}&measurements=${measurement}`,
    {
      showToastOn404: false,
      showLoader: false,
    } as CustomAxiosRequestConfig
  );
};

export const GetEnvironmentReportsPreferences = async (siteName: string) => {
  return ApiEndPoint.get<any>(
    ENVIRONMENT_REPORTS_USER_PREFERENCE_ENDPOINT + `?type=environmentReports&siteName=${siteName}`,
    {
      showToastOn404: false,
      showLoader: false,
    } as CustomAxiosRequestConfig
  );
};

export const UpdateEnvironmentReportsPreferences = async (payload: any) => {
  return ApiEndPoint.post<any>(ENVIRONMENT_REPORTS_USER_PREFERENCE_ENDPOINT, payload, {
    showLoader: false,
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};
