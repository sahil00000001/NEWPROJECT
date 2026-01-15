import { API_USER_PREFERENCE } from "../../../../core/constants/RouteConstants";
import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../../core/providers/interceptors/AxiosInterceptor";
import {
  ADD_ASSET_GROUP,
  API_DELETE,
  API_LIST,
  ASSET_ASSOCIATED,
  ASSET_LOCATION,
  ASSET_TYPE,
  ASSET_UNASSOCIATED,
  API_ADVANCE_FILTER,
} from "../constants/FormConstants";

export const AssetGroupsColumns = async (
  siteName: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=AssetGroups&siteName=${siteName}`,
    {
      ...config,
    }
  );
};

export const UpdateAssetGroupsColumns = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_USER_PREFERENCE, payload, {
    ...config,
  });
};

export const AssetGroupsList = async (payload: any) => {
  return ApiEndPoint.post<any>(API_LIST, payload, {
    showToastOn404: false,
    showToastOn403: false,
  } as CustomAxiosRequestConfig);
};

export const DeleteSite = async (id: number) => {
  return ApiEndPoint.delete<any>(API_DELETE + id, {
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};

export const Assets = async (payload: any) => {
  return ApiEndPoint.post<any>(API_LIST, payload);
};

export const AddAssetGroup = async (payload: any) => {
  return ApiEndPoint.post<any>(ADD_ASSET_GROUP, payload);
};

export const EditAssetGroup = async (payload: any) => {
  return ApiEndPoint.put<any>(ADD_ASSET_GROUP, payload);
};

export const AssetsTypes = async (searchQuery: string, siteId: string) => {
  return ApiEndPoint.get<any>(
    "/" + ASSET_TYPE + `?siteId=${siteId}&searchTerm=${searchQuery}`,
    {
      showLoader: false,
      showToastOn404: false,
    } as CustomAxiosRequestConfig
  );
};

export const AssociatedAssets = async (payload: any) => {
  return ApiEndPoint.get<any>(
    "/" +
      ASSET_ASSOCIATED +
      `?assetTypeId=${payload?.assetTypeId}&groupCode=${payload?.groupCode}&searchTerm=${payload?.searchTerm}&siteId=${payload?.siteId}`,
    {
      showLoader: true,
      showToastOn404: false,
    } as CustomAxiosRequestConfig
  );
};

export const UnAssociatedAssets = async (
  payload: number,
  searchTerm: string,
  siteId: string
) => {
  return ApiEndPoint.get<any>(
    "/" +
      ASSET_UNASSOCIATED +
      `?assetTypeId=${payload}&searchTerm=${searchTerm}&siteId=${siteId}`,
    {
      showLoader: false,
      showToastOn404: false,
    } as CustomAxiosRequestConfig
  );
};

export const AssetsLocations = async (searchQuery: string, siteId: string) => {
  return ApiEndPoint.get<any>(
    "/" + ASSET_LOCATION + `?siteId=${siteId}&searchTerm=${searchQuery}`,
    {
      showLoader: false,
      showToastOn404: false,
    } as CustomAxiosRequestConfig
  );
};

// new provider files
export const getAdvanceFilter = async (payload: any) => {
  return ApiEndPoint.get<any>(
    API_ADVANCE_FILTER + `?siteId=${payload?.siteId}&type=${payload?.type}`,
    {
      showLoader: true,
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
