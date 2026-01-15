import ApiEndPoint, { CustomAxiosRequestConfig }
  from "../../../../core/providers/interceptors/AxiosInterceptor";
  
import {
  VENDORS,
  API_USER_PREFERENCES,
  ALL_VENDORS
} from "../constants/VendorsConstant";

export const VendorsColumn = async (
  siteId: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCES + `?type=Vendors&siteId=${siteId}`,
    {
      ...config,
    }
  );
};

export const UpdateVendorsColumn = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_USER_PREFERENCES, payload, {
    ...config,
  });
};

export const DeleteVendors = async (id: any) => {
  return ApiEndPoint.delete<any>(VENDORS + "/" + id);
};

export const VendorsList = async (payload: any) => {
  return ApiEndPoint.post<any>( ALL_VENDORS, payload, {
    showToastOn404: false,
    showToastOn403: false,
  } as CustomAxiosRequestConfig);
};

export const AddVendor = async (payload: any) => {
  const response = await ApiEndPoint.post<any>(VENDORS, payload);
  return response;
};

export const EditVendor = async (payload: any) => {
  const response = await ApiEndPoint.put<any>(VENDORS, payload);
  return response;
};