import { API_USER_PREFERENCE } from "../../../../core/constants/RouteConstants";
import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../../core/providers/interceptors/AxiosInterceptor";
import {
  ADD_GENERATOR_RUN_LOG,
  API_ADVANCE_FILTER,
  API_DELETE,
  API_LIST,
  EDIT_GENERATOR_RUN_LOG,
  GENERATOR_DROPDOWNS,
  GENERATOR_RUN_LOG_USERS,
  GENERATOR_RUN_LOG_ASSETS,
} from "../constants/GeneratorRunLogConstants";

export const GeneratorRunLogColumns = async (
  siteName: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=GeneratorRunLog&siteName=${siteName}`,
    {
      ...config,
    }
  );
};

export const UpdateGeneratorRunLogColumns = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_USER_PREFERENCE, payload, {
    ...config,
  });
};

export const GeneratorRunLogList = async (payload: any) => {
  return ApiEndPoint.post<any>(API_LIST, payload, {
    showToastOn404: false,
    showToastOn403: false,
  } as CustomAxiosRequestConfig);
};

export const DeleteGeneratorRunLog = async (id: number) => {
  return ApiEndPoint.delete<any>(API_DELETE + id, {
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};

export const AddGeneratorRunLog = async (payload: any) => {
  return ApiEndPoint.post<any>(ADD_GENERATOR_RUN_LOG, payload);
};

export const EditGeneratorRunLog = async (payload: any) => {
  return ApiEndPoint.put<any>(EDIT_GENERATOR_RUN_LOG, payload);
};

export const GetGeneratorRunLogDropdowns = async (siteId: number) => {
  return ApiEndPoint.get<any>(
    GENERATOR_DROPDOWNS + `?siteId=${siteId}`,
    {
      showLoader: false,
      showToastOn404: false,
    } as CustomAxiosRequestConfig
  );
};

export const GetGeneratorRunLogUsers = async (siteId: number) => {
  return ApiEndPoint.get<any>(
    GENERATOR_RUN_LOG_USERS + `?siteId=${siteId}`,
    {
      showLoader: false,
      showToastOn404: false,
    } as CustomAxiosRequestConfig
  );
};

export const GetGeneratorRunLogAssets = async (siteId: number) => {
  return ApiEndPoint.get<any>(
    GENERATOR_RUN_LOG_ASSETS + `?siteId=${siteId}`,
    {
      showLoader: false,
      showToastOn404: false,
    } as CustomAxiosRequestConfig
  );
};

export const GetAdvanceFilterGeneratorRunLog = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    `${API_ADVANCE_FILTER}?siteId=${payload?.siteId}&type=${payload?.type}`,
    {
      showLoader: false,
      showToastOn404: false,
      ...config,
    } as CustomAxiosRequestConfig
  );
};

export const SaveAdvanceFilterGeneratorRunLog = async (payload: any) => {
  return ApiEndPoint.post<any>(API_ADVANCE_FILTER, payload, {
    showLoader: false,
    showToastOn404: false,
    showToastOn500: false,
  } as CustomAxiosRequestConfig);
};