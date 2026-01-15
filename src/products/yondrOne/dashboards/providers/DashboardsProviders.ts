import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../../core/providers/interceptors/AxiosInterceptor";
import {
  API_LIST,
  API_DASHBOARD,
  USERS_LIST,
  WIDGETS_LIST,
  SAVE_USER_PREFERENCE,
  SAVE_DASHBOARD_ID,
} from "../constants/DashboardsConstants";

export const DashboardsList = async (payload: any) => {
  return ApiEndPoint.post<any>(API_LIST, payload, {
    showToastOn404: false,
    showToastOn403: false,
  } as CustomAxiosRequestConfig);
};
export const DeleteDashboard = async (id: number) => {
  return ApiEndPoint.delete<any>(API_DASHBOARD + "/" + id);
};
export const EditDashboard = async (payload: any) => {
  return ApiEndPoint.put<any>(API_DASHBOARD, payload);
};
export const AddDashboard = async (payload: any) => {
  return ApiEndPoint.post<any>(API_DASHBOARD, payload);
};
export const GetDashboardById = async (id: number) => {
  return ApiEndPoint.get<any>(API_DASHBOARD + "/" + id);
};
export const UserList = async () => {
  return ApiEndPoint.get<any>(USERS_LIST);
};

export const WidgetList = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(WIDGETS_LIST, {
    ...config,
    params: {
      siteId: payload?.siteId
    }
  });
};

export const GetDashboardWidgets = async (payload: any) => {
  return ApiEndPoint.get<any>(
    SAVE_USER_PREFERENCE +
    `?type=${payload?.type}&siteName=${payload?.siteName}`
  );
};

export const SaveUserDashboardPreference = async (payload: any) => {
  return ApiEndPoint.post<any>(SAVE_USER_PREFERENCE, payload, {
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};

export const SaveUDashboardById = async (payload: any) => {
  return ApiEndPoint.put<any>(SAVE_DASHBOARD_ID, payload);
};
