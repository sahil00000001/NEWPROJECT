import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../../core/providers/interceptors/AxiosInterceptor";

import {
  API_USER_PREFERENCES,
  FREEZEDATE,
  FREEZEDATES_LIST,
} from "../constants/FreezeDatesConstant";

export const FreezeDateColumn = async (
  siteId: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCES + `?type=FreezeDates&siteId=${siteId}`,
    {
      ...config,
    }
  );
};
export const UpdateFreezeDateColumn = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_USER_PREFERENCES, payload, {
    ...config,
  });
};

export const FreezeDateList = async (payload: any) => {
  return ApiEndPoint.post<any>(FREEZEDATES_LIST, payload, {
    showToastOn404: false,
    showToastOn403: false,
  } as CustomAxiosRequestConfig);
};

export const DeleteFreezeDate = async (freezeDateId: number) => {
  return ApiEndPoint.delete<any>(`${FREEZEDATE}/${freezeDateId}`);
};

export const AddFreezeDate = async (payload: any) => {
  const response = await ApiEndPoint.post<any>(FREEZEDATE, payload);
  return response;
};

export const EditFreezeDate = async (payload: any) => {
  const response = await ApiEndPoint.put<any>(FREEZEDATE, payload);
  return response;
};

export const GetFreezeDateById = async (id: any) => {
  return ApiEndPoint.get<any>(FREEZEDATE + "/" + id);
};