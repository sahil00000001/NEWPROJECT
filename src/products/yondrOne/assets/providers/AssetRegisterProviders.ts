import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../../core/providers/interceptors/AxiosInterceptor";
import {
  ASSETS_LIST,
  ATTRIBUTES,
  ASSET_DETAILS,
  ASSET,
  CHILD_ASSETS_LIST,
  PLANNED_TASKS,
  API_USER_PREFERENCE,
  API_ADVANCE_FILTER,
  LIFECYCLE,
  AASET_RELATIONS,
  AASET_TIMELINE,
  ALL_tICKETS,
  APPROVAL_ASSET,
  LIVEVIEWASSETRELATIONS,
  LIVEVIEWENDPOINTS,
  API_FOCUS_ENDPOINT,
} from "../constants/AssetsConstants";

export const AssetsList = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(ASSETS_LIST, payload, {
    showToastOn404: false,
    showToastOn403: false,
    ...config,
  } as CustomAxiosRequestConfig);
};
export const AssetsAttributes = async (payload: any, SITE_NAME: string) => {
  return ApiEndPoint.get<any>(ATTRIBUTES + `?siteName=${SITE_NAME}`, payload);
};

export const getAdvanceFilter = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_ADVANCE_FILTER + `?siteId=${payload?.siteId}&type=${payload?.type}`,
    {
      showLoader: false,
      showToastOn404: false,
      ...config,
    } as CustomAxiosRequestConfig
  );
};

export const fetchAssetData = async (
  endpoint: string,
  payload: any,
  SITE_NAME: string
) => {
  return ApiEndPoint.get<any>(
    `${endpoint}?searchTerm=${payload}&siteName=${SITE_NAME}`,
    {
      showLoader: false,
      showToastOn404: false,
      showToastOn403: false,
      showToastOn500: false,
    } as CustomAxiosRequestConfig
  );
};

export const AddAsset = async (payload: any) => {
  return ApiEndPoint.post<any>(ASSET, payload);
};
export const EditAsset = async (payload: any) => {
  return ApiEndPoint.put<any>(ASSET, payload);
};
export const DeleteAsset = async (id: number) => {
  return ApiEndPoint.delete<any>(ASSET + "/" + id);
};

export const GetAssetById = async (id: number) => {
  return ApiEndPoint.get<any>(ASSET + "/" + id, {
    showLoader: false,
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};

export const ChildAssetsList = async (payload: any) => {
  return ApiEndPoint.post<any>(CHILD_ASSETS_LIST, payload, {
    showLoader: false,
    showToastOn403: false,
    showToastOn404: false,
    showToastOn500: false,
  } as CustomAxiosRequestConfig);
};
export const PlannedTasksList = async (assetId: number, payload: any) => {
  return ApiEndPoint.post<any>(`${PLANNED_TASKS}?assetId=${assetId}`, payload, {
    showLoader: false,
    showToastOn403: false,
    showToastOn404: false,
    showToastOn500: false,
  } as CustomAxiosRequestConfig);
};
export const AssetDeatils = async (ASSET_ID: number) => {
  return ApiEndPoint.get<any>(ASSET_DETAILS + `?assetId=${ASSET_ID}`, {
    showLoader: true,
    showToastOn403: false,  // ← Add this to prevent toast
    showToastOn404: false,
    showToastOn500: false,
  } as CustomAxiosRequestConfig);
};

export const AssetColumn = async (
  siteName: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=Assets&siteName=${siteName}`,
    {
      ...config,
    }
  );
};
export const UpdateAssetColumn = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_USER_PREFERENCE, payload, {
    ...config,
  });
};
export const SaveAdvanceFilter = async (payload: any) => {
  return ApiEndPoint.post<any>(API_ADVANCE_FILTER, payload, {
    showLoader: false,
    showToastOn404: false,
    showToastOn500: false,
  } as CustomAxiosRequestConfig);
};

export const getGraphValue = async (
  assetId: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(`/asset/${assetId}/${LIFECYCLE}`, {
    ...config,
  });
};
export const getAssetsRelationData = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(AASET_RELATIONS + `/${payload}`, {
    showLoader: false,
    showToastOn404: false,
    showToastOn500: false,
    ...config,
  } as CustomAxiosRequestConfig);
};

export const getAssetTimeLineData = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(AASET_TIMELINE + `${payload}`, {
    showLoader: false,
    showToastOn404: false,
    showToastOn500: false,
    ...config,
  } as CustomAxiosRequestConfig);
};

export const AllTicketsList = async (payload: any) => {
  return ApiEndPoint.post<any>(`${ALL_tICKETS}`, payload, {
    showLoader: false,
    showToastOn404: false,
    showToastOn403: false,
    showToastOn500: false,
  } as CustomAxiosRequestConfig);
};
export const ApprovalAsset = async (payload: any) => {
  return ApiEndPoint.post<any>(APPROVAL_ASSET, payload, {
    showLoader: true,

    showToastOn404: false,

    showToastOn500: false,
  } as CustomAxiosRequestConfig);
};

export const LiveViewAssetRelations = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(LIVEVIEWASSETRELATIONS + `/${payload}`, {
    showLoader: false,
    showToastOn404: false,
    showToastOn500: false,
    ...config,
  } as CustomAxiosRequestConfig);
};

export const LiveViewAssetEndpoints = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(LIVEVIEWENDPOINTS +`/${payload}`, {
    showLoader: false,
    showToastOn404: false,
    showToastOn500: false,
    ...config,
  } as CustomAxiosRequestConfig);
};

export const FocusAssetEndpoint = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.put<any>(`${API_FOCUS_ENDPOINT}?endpointId=${payload.endpointId}&assetId=${payload.assetId}&isFocus=${payload.isFocus}`,{}, {
    showLoader: false,
    showToastOn404: false,
    showToastOn500: false,
    ...config,
  } as CustomAxiosRequestConfig);
};