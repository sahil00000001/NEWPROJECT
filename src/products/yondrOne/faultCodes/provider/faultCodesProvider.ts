import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../../core/providers/interceptors/AxiosInterceptor";
import {
  API_USER_PREFERENCE,
  ASSETTYPE_DISCIPLINE,
  FAULT_CODE,
} from "../constants/faultCodesConstants";

export const GetFaultCodesList = async () => {
  return ApiEndPoint.get<any>(FAULT_CODE + "/faultData", {
    showToastOn404: false,
    showToastOn403: false,
  } as CustomAxiosRequestConfig);
};

export const GetFaultCodesColumn = async (siteName: string) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=faultCodes&siteName=${siteName}`,
    {
      showToastOn404: false,
      showToastOn403: false,
      showLoader: false,
    } as CustomAxiosRequestConfig
  );
};

export const GetFaultCodeById = async (id: number) => {
  return ApiEndPoint.get<any>(FAULT_CODE + "/" + id, {
    showToastOn404: false,
    showToastOn403: false,
  } as CustomAxiosRequestConfig);
};

export const AddFaultCode = async (payload: any) => {
  return ApiEndPoint.post<any>(FAULT_CODE, payload);
};

export const EditFaultCode = async (payload: any) => {
  return ApiEndPoint.put<any>(FAULT_CODE, payload);
};

export const AssetTypeDiscipline = async () => {
  return ApiEndPoint.get<any>(ASSETTYPE_DISCIPLINE, {
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};

export const UpdateFaultCodesColumnPreferences = async (payload: any) => {
  return ApiEndPoint.post<any>(API_USER_PREFERENCE, payload, {
    showLoader: false,
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};

export const DeleteFaultCode = async (id: any) => {
  return ApiEndPoint.delete<any>(FAULT_CODE + "/" + id);
};
