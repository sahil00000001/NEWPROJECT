import { API_USER_PREFERENCE } from "../../../../core/constants/RouteConstants";
import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../../core/providers/interceptors/AxiosInterceptor";
import {
  API_LIST,
  LEAGUETABLE,
  MAINTENANCECOMPLIANCE,
  MAP_API,
  RECENTINCIDENT,
  FEEDS_GLOBAl,
  TICKER_GLOBAl,
  COMPARE_SITES,
  SITE_CAPACITY,
  SITE_CARBON_FACTOR,
  SITE_CARBON_LOCATION,
  TOTALCAPACITY,
  ACTIVE_SITE,
  Total_it_load,
  COOLING_LOAD_WIDGET,
  DASHBOARD_SUMMARY,
} from "../constants/HomeConstants";

export const DashboardLayout = async (payload: any) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=${payload?.type}&siteName=${payload?.siteName}`
  );
};

export const SitesList = async () => {
  return ApiEndPoint.get<any>(API_LIST);
};

export const GlobalFeedList = async () => {
  return ApiEndPoint.get<any>(`${FEEDS_GLOBAl}/${TICKER_GLOBAl}`, {
    showLoader: false,
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};

export const RecentIncidentList = async (
  payload: { startDate: string; endDate: string },
  _config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    `${RECENTINCIDENT}?startDate=${payload.startDate}&endDate=${payload.endDate}`,
    _config
  );
};

export const GetSites = async () => {
  return ApiEndPoint.get<any>(MAP_API);
};
export const MaintenanceComplianceList = async (
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(MAINTENANCECOMPLIANCE, {
    ...config,
  });
};
export const LeagueTableList = async (
  payload: { type: string },
  _config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(`${LEAGUETABLE}?type=${payload.type}`, _config);
};

export const CompareSite = async (payload: any) => {
  return ApiEndPoint.get<any>(COMPARE_SITES + `?siteNames=${payload}`);
};

export const ActiveSite = async () => {
  return ApiEndPoint.get<any>(ACTIVE_SITE);
};
export const Totalitload = async () => {
  return ApiEndPoint.get<any>(Total_it_load);
};
export const SiteCapacity = async () => {
  return ApiEndPoint.get<any>(SITE_CAPACITY, {
    showLoader: false,
    showToastOn404: false,
    showToastOn500: false,
  } as CustomAxiosRequestConfig);
};
export const TotalCapacity = async () => {
  return ApiEndPoint.get<any>(TOTALCAPACITY, {
    showLoader: false,
    showToastOn404: false,
    showToastOn500: false,
  } as CustomAxiosRequestConfig);
};

export const SiteCarbonFactor = async () => {
  return ApiEndPoint.get<any>(SITE_CARBON_FACTOR, {
    showLoader: false,
    showToastOn404: false,
    showToastOn500: false,
  } as CustomAxiosRequestConfig);
};

export const SiteCarbonLocation = async () => {
  return ApiEndPoint.get<any>(SITE_CARBON_LOCATION, {
    showLoader: false,
    showToastOn404: false,
    showToastOn500: false,
  } as CustomAxiosRequestConfig);
};
export const cooling_load_widget = async () => {
  return ApiEndPoint.get<any>(COOLING_LOAD_WIDGET, {
    showLoader: false,
    showToastOn404: false,
    showToastOn500: false,
  } as CustomAxiosRequestConfig);
};

export const Dashboard_Summary = async () => {
  return ApiEndPoint.get<any>(DASHBOARD_SUMMARY, {
    showLoader: false,
    showToastOn404: false,
    showToastOn500: false,
  } as CustomAxiosRequestConfig);
};
