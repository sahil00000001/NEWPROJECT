import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../../core/providers/interceptors/AxiosInterceptor";
import {
  API_LIST,
  API_Slas,
  API_USER_PREFERENCES,
} from "../constants/FormConstants";

export const ManufactureColumn = async (
  siteId: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCES + `?type=slas&siteId=${siteId}`,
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
export const SlaList = async (payload: any) => {
  return ApiEndPoint.get<any>(API_LIST + "?siteId=" + payload?.siteId);
};

export const DeleteSlas = async (id: number) => {
  return ApiEndPoint.delete<any>("/WorkflowSLAConfiguration/" + id);
};
export const EditSlas = async (payload: any) => {
  return ApiEndPoint.put<any>(API_Slas, payload);
};
export const AddSlas = async (payload: any) => {
  return ApiEndPoint.post<any>(API_Slas, payload);
};
export const GetSlasById = async (id: number, SITE_NAME: string) => {
  return ApiEndPoint.get<any>(SITE_NAME + "/" + API_Slas + "/" + id);
};
