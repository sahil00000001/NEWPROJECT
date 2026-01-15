import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../core/providers/interceptors/AxiosInterceptor";
import {
  PLANNINGTABLE_LIST,
  API_USER_PREFERENCE,
  API_ADVANCE_FILTER,
  FREQUENCY,
  STATUS,
} from "../constants/planningTableConstants";

export const PlannerList = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(PLANNINGTABLE_LIST, payload, {
    showToastOn404: false,
    ...config,
  } as CustomAxiosRequestConfig);
};

export const PlanningTableTaskColumn = async (
  siteName: string,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=PlanningTable&siteName=${siteName}`,
    {
      ...config,
    }
  );
};

export const UpdatePlanningTableTaskColumn = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_USER_PREFERENCE, payload, {
    ...config,
  });
};

export const getAdvanceFilter = async (payload: any) => {
  try {
    const response = await ApiEndPoint.get<any>(
      API_ADVANCE_FILTER + `?siteId=${payload?.siteId}&type=${payload?.type}`,
      {
        showLoader: false,
        showToastOn404: false,
      } as CustomAxiosRequestConfig
    );
    return response;
  } catch (error) {
    console.error("API Error - getAdvanceFilter:", error);
    throw error;
  }
};

export const SaveAdvanceFilter = async (payload: any) => {
  try {
    const response = await ApiEndPoint.post<any>(API_ADVANCE_FILTER, payload, {
      showLoader: false,
      showToastOn404: false,
      showToastOn500: false,
    } as CustomAxiosRequestConfig);
    return response;
  } catch (error) {
    console.error("API Error - SaveAdvanceFilter:", error);
    throw error;
  }
};

export const Frequency = async () => {
  return ApiEndPoint.get<any>(FREQUENCY, {
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};

export const Status = async () => {
  return ApiEndPoint.get<any>(STATUS, {
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};
