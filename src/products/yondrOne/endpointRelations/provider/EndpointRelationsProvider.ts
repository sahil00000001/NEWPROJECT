import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../../core/providers/interceptors/AxiosInterceptor";
import {
  API_USER_PREFERENCE,
  API_DATA,
  API_MetricName,
  API_MetricLocation,
  ENDPOINT_DETAILS,
} from "../constants/EndpointRealationsConstants";

export const EndpointRelationsdata = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(API_DATA, {
    params: payload, // Use params instead of body
    showToastOn404: false,
    ...config,
  } as CustomAxiosRequestConfig);
};

export const EndpointRelationsColumns = async (
  siteName: string,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=EndpointRelations&siteName=${siteName}`,
    {
      ...config,
    }
  );
};

export const UpdateEndpointRelationsColumns = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_USER_PREFERENCE, payload, {
    ...config,
  });
};

// New API calls for dropdown options
export const GetMetricNameOptions = async (
  siteId: number,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(API_MetricName + `?siteId=${siteId}`, {
    showToastOn404: false,
    showLoader: false,
    ...config,
  });
};

export const GetMetricLocationOptions = async (
  siteId: number,
  metricName?: string,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_MetricLocation + `?siteId=${siteId}&metric=${metricName ?? ""}`,
    {
      showToastOn404: false,
      showLoader: false,
      ...config,
    }
  );
};

export const EndPointDeatils = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(ENDPOINT_DETAILS, payload, {
    showLoader: false,
    showToastOn404: false,
    ...config,
  });
};
