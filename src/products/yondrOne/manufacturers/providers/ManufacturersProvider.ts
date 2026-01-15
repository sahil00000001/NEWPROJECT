import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../../core/providers/interceptors/AxiosInterceptor";
import {
  API_LIST,
  API_MANUFACTURER,
  API_USER_PREFERENCES,
} from "../constants/FormConstants";

export const ManufactureColumn = async (
  siteId: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCES + `?type=Manufactures&siteId=${siteId}`,
    {
      ...config,
    }
  );
};

export const UpdateManufactureColumn = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_USER_PREFERENCES, payload, {
    ...config,
  });
};

export const ManufacturersList = async (payload: any) => {
  return ApiEndPoint.post<any>(API_LIST, payload, {
    showToastOn404: false,
    showToastOn403: false,
  } as CustomAxiosRequestConfig);
};
export const DeleteManufacturer = async (id: number) => {
  return ApiEndPoint.delete<any>(API_MANUFACTURER + id);
};
export const EditManufacturer = async (payload: any) => {
  return ApiEndPoint.put<any>(API_MANUFACTURER, payload);
};
export const AddManufacturer = async (payload: any) => {
  return ApiEndPoint.post<any>(API_MANUFACTURER, payload);
};
export const GetManufacturerById = async (id: number, SITE_NAME: string) => {
  return ApiEndPoint.get<any>(SITE_NAME + "/" + API_MANUFACTURER + "/" + id);
};
