import { API_USER_PREFERENCE } from "../../../../core/constants/RouteConstants";
import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../../core/providers/interceptors/AxiosInterceptor";
import {
  API_LIST,
  MAINTENANCE,
  TELEMETRY,
  ITLOAD,
  CARBONPRODUCED,
  PUE,
  SITERELIABILITY,
  RECENTINCIDENT,
  SITELOADMETRICS,
  PUEVSLOAD,
  FACILITY_UPTIME_MONITOR,
  SITE_LOAD_METRIC_HISTORY,
  WIDGETS_LIST,
  API_USER_PREFERENCE_DASHBOARD,
  INCIDENT_NOTIFICATIONS,
  CANCELLED_WORK_ORDERS,
  WORK_ORDER_STATUS,
  NON_STATUTORY_WORK_ORDERS,
  AGED_WORK_ORDER,
  NOTIFICATION_SENT
} from "../constants/HomeConstants";

export const DashboardLayout = async (payload: any) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=${payload?.type}&siteName=${payload?.siteName}`
  );
};

export const SitesList = async () => {
  return ApiEndPoint.get<any>(API_LIST);
};

export const MaintenanceList = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    MAINTENANCE +
      `?startDate=${payload?.startDate}&endDate=${payload?.endDate}&siteName=${payload?.siteName}`,
    {
      ...config,
    }
  );
};

export const TelemetryList = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(TELEMETRY + `?siteName=${payload?.siteName}`, {
    ...config,
  });
};

export const ItLoadList = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(ITLOAD + `?siteName=${payload?.siteName}`, {
    ...config,
  });
};

export const CarbonProducedList = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    CARBONPRODUCED + `?siteName=${payload?.siteName}`,
    {
      ...config,
    }
  );
};
export const PUEList = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(PUE + `?siteName=${payload?.siteName}`, {
    ...config,
  });
};
export const SiteReliabilityList = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    SITERELIABILITY + `?siteName=${payload?.siteName}`,
    {
      ...config,
    }
  );
};

export const RecentIncidentList = async (
  payload: { siteName: string; risk: string },
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    RECENTINCIDENT + `?siteName=${payload.siteName}&risks=${payload.risk}`,
    {
      ...config,
    }
  );
};
export const SiteLoadDataList = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    SITELOADMETRICS + `?siteName=${payload?.siteName}`,
    {
      ...config,
    }
  );
};

export const PUEvsLoadList = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(PUEVSLOAD + `?siteName=${payload?.siteName}`, {
    ...config,
  });
};

export const FacilityUptimeMonitor = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    FACILITY_UPTIME_MONITOR + `?siteName=${payload?.siteName}`,
    {
      ...config,
    }
  );
};

export const SiteLoadMetricHistoryList = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    SITE_LOAD_METRIC_HISTORY +
      `?siteName=${payload?.siteName}&startDate=${payload?.startDate}&endDate=${payload?.endDate}`,
    {
      ...config,
    }
  );
};

export const WidgetList = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(WIDGETS_LIST, {
    ...config,
    params: {
      siteId: payload?.siteId,
    },
  });
};

export const GetUserPreferenceDashboard = async (site: string) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE_DASHBOARD + `?siteName=` + site,
    {
      showToastOn404: false,
    } as CustomAxiosRequestConfig
  );
};

export const IncidentNotifications = async (payload: any) => {
  return ApiEndPoint.post<any>(INCIDENT_NOTIFICATIONS, payload, {
    showLoader: false,
    showToastOn404: false,
    showToastOn500: false,
  } as CustomAxiosRequestConfig);
};

export const Cancelled_Work_Orders = async (payload: { siteId: number }) => {
  return ApiEndPoint.get<any>(
    `${CANCELLED_WORK_ORDERS}?siteId=${payload.siteId}`,
    {
      showLoader: false,
      showToastOn404: false,
      showToastOn500: false,
    } as CustomAxiosRequestConfig
  );
};

export const WorkOrderList = async (payload: { siteId: number }) => {
  return ApiEndPoint.get<any>(`${WORK_ORDER_STATUS}?siteId=${payload.siteId}`, {
    showLoader: false,
    showToastOn404: false,
    showToastOn500: false,
  } as CustomAxiosRequestConfig);
};

export const NonStatutoryWorkOrder = async (payload: { siteId: number }) => {
  return ApiEndPoint.get<any>(
    `${NON_STATUTORY_WORK_ORDERS}?siteId=${payload.siteId}`,
    {
      showLoader: false,
      showToastOn404: false,
      showToastOn500: false,
    } as CustomAxiosRequestConfig
  );
};

export const AgedWorkOrderList = async (
  payload: any,
) => {
  return ApiEndPoint.post<any>(AGED_WORK_ORDER, payload, {
    showLoader: false,
    showToastOn404: false,
    showToastOn500: false,
  } as CustomAxiosRequestConfig);
};
export const NotificationSent = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    NOTIFICATION_SENT +
      `?Siteid=${payload?.SiteId}&StartDate=${payload?.StartDate}&EndDate=${payload?.EndDate}`,
    {
       showLoader: false,
      showToastOn404: false,
      showToastOn500: false,
      ...config,
    }
  );
};
