import { Notification } from "../model/constants";
import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../core/providers/interceptors/AxiosInterceptor";

export const MarkAsReadNotification = async (
  notificationId: string | string[], 
  config?: CustomAxiosRequestConfig
) => {
  if (Array.isArray(notificationId)) {
    const queryParams = notificationId
      .map((id) => `notificationId=${id}`)
      .join("&");
    
    return ApiEndPoint.post<{ success: boolean }>(
      `/Notification?${queryParams}`,
      null,
      { ...config }
    );
  }
  return ApiEndPoint.post<{ success: boolean }>(
    `/Notification?notificationId=${notificationId}`,
    null,
    { ...config }
  );
};

export const GetNotification = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<Notification[]>(
    "/Notification/notifications",
    payload,
    {
      showToastOn404: false,
      ...config,
    } as CustomAxiosRequestConfig
  );
};

export const NotificationCount = async (
  siteName: string,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<number>(
    `/widget/notification-count?siteName=${siteName}`,
    {
      showToastOn404: false,
      ...config,
    } as CustomAxiosRequestConfig
  );
};
