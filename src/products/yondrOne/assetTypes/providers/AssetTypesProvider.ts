import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../../core/providers/interceptors/AxiosInterceptor";
import {
  API_USER_PREFERENCES,
  AssetTypes_LIST,
  ASSETTYPE,
  ASSETTYPE_DISCIPLINE,
  API_ADVANCE_FILTER,
} from "../constants/AssetTypesConstant";

export const AssetTypeColumn = async (
  siteId: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCES + `?type=AssetTypes&siteId=${siteId}`,
    {
      ...config,
    }
  );
};
export const UpdateAssetTypeColumn = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_USER_PREFERENCES, payload, {
    ...config,
  });
};
export const AssetTypeList = async (payload: any) => {
  return ApiEndPoint.post<any>(AssetTypes_LIST, payload, {
    showToastOn404: false,
    showToastOn403: false,
  } as CustomAxiosRequestConfig);
};

export const DeleteAssetType = async (
  assetTypeId: number,
) => {
  return ApiEndPoint.delete<any>(`${ASSETTYPE}/${assetTypeId}`);
};
export const AddAssetType = async (payload: any) => {
  const response = await ApiEndPoint.post<any>(`${ASSETTYPE}`, payload);
  return response;
};
export const EditAssetType = async (payload: any) => {
  const response = await ApiEndPoint.put<any>(ASSETTYPE, payload);
  return response;
};
export const AssetTypeDiscipline = async () => {
  return ApiEndPoint.get<any>(ASSETTYPE_DISCIPLINE, {
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};
export const AssetTypeDisciplineById = async (
  assetTypeId: number,
) => {
  return ApiEndPoint.get<any>(ASSETTYPE + "/" + assetTypeId, {
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};

export const getAdvanceFilter = async (payload: any) => {
  return ApiEndPoint.get<any>(
    API_ADVANCE_FILTER + `?siteId=${payload?.siteId}&type=${payload?.type}`,
    {
      showLoader: false,
      showToastOn404: false,
    } as CustomAxiosRequestConfig
  );
};

export const SaveAdvanceFilter = async (payload: any) => {
  return ApiEndPoint.post<any>(API_ADVANCE_FILTER, payload, {
    showLoader: false,
    showToastOn404: false,
    showToastOn500: false,
  } as CustomAxiosRequestConfig);
};