import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../../core/providers/interceptors/AxiosInterceptor";
import {
  API_USER_PREFERENCE,
  TICKETS,
} from "../constants/ticketsSLAConstants";


export const TicketesSLAList = async (siteId: any) => {
  return ApiEndPoint.post<any>(TICKETS + `/tickets-slas?siteId=${siteId}`,null, {
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};

export const TicketesSLAColumn = async (
  siteName: string,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=TicketsSLA&siteName=${siteName}`,
    {
      ...config,
    }
  );
};

export const UpdateTicketesSLAColumn = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_USER_PREFERENCE, payload, {
    ...config,
  });
};
