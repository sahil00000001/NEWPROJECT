import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../../src/core/providers/interceptors/AxiosInterceptor";

const API_USER_PREFERENCE = "user-preference";

export const updateUserPreferences = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_USER_PREFERENCE, payload, {
    showLoader: false,
    showToastOn404: false,
    ...config,
  });
};

export const fetchUserPreferences = async (
  siteName: string,
  type: string,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=${type}&siteName=${siteName}`,
    { showLoader: false, showToastOn404: false, ...config }
  );
};
