import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../../core/providers/interceptors/AxiosInterceptor";
import {
  API_USER_PREFERENCE,
  FAULT_CODE,
  FAULT_FAILURE_DETAILS,
  FAULT_FAILURE,
} from "../constants/faultCodeDetailsConstants";

export const GetFaultCausesList = async (faultCodeId: string) => {
  return ApiEndPoint.get<any>(
    FAULT_CODE + "/" + FAULT_FAILURE_DETAILS + "?faultCodeId=" + faultCodeId,
    {
      showToastOn404: false,
    } as CustomAxiosRequestConfig
  );
};

export const GetFaultCodeDetailsColumn = async (siteName: string) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=faultCodeDetails&siteName=${siteName}`,
    {
      showToastOn404: false,
      showLoader: false,
    } as CustomAxiosRequestConfig
  );
};

export const GetFaultCodeById = async (id: number) => {
  return ApiEndPoint.get<any>(FAULT_FAILURE_DETAILS + "/" + id, {
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};

export const AddFaultCause = async (payload: any) => {
  return ApiEndPoint.post<any>(FAULT_CODE + "/" + FAULT_FAILURE, payload);
};

export const EditFaultCause = async (payload: any) => {
  return ApiEndPoint.put<any>(FAULT_CODE + "/" + FAULT_FAILURE, payload);
};

export const UpdateFaultCodeDetailsColumnPreferences = async (payload: any) => {
  return ApiEndPoint.post<any>(API_USER_PREFERENCE, payload, {
    showLoader: false,
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};

export const DeleteFaultCode = async (id: any, failureType: string) => {
  return ApiEndPoint.delete<any>(
    FAULT_CODE + "/" + FAULT_FAILURE + "/" + id + "?type=" + failureType
  );
};
