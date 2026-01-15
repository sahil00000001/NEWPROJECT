import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../../core/providers/interceptors/AxiosInterceptor";

import {
  //ENDPOINTS,
  API_USER_PREFERENCE,
  ALL_ENDPOINTS,
} from "../constants/EndpointsConstant";

export const EndpointsColumn = async (
  siteName: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=Endpoints&siteName=${siteName}`,
    {
      ...config,
    }
  );
};

export const UpdateEndpointsColumn = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_USER_PREFERENCE, payload, {
    ...config,
  });
};

export const EndpointsList = async (payload: any) => {
  return ApiEndPoint.get<any>(ALL_ENDPOINTS, {
    params: payload,
  });
};
