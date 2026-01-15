import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../../core/providers/interceptors/AxiosInterceptor";
import {
  API_ASSETS_LIST,
  API_ATTRIBUTES,
  API_ASSET,
  API_YNMS_ASSET,
  API_YNMS_ASSET_TYPES,
  API_USER_PREFERENCE,
  API_ADVANCE_FILTER,
  API_YNMS_ASSET_CREATE,
  YNMS_ASSET_TYPE,
} from "../constants/YNMSAssetsConstants";

/**
 * Fetch paginated list of YNMS assets with filters
 */
export const AssetsList = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_ASSETS_LIST, payload, {
    showToastOn404: false,
    showToastOn403: false,
    ...config,
  } as CustomAxiosRequestConfig);
};

/**
 * Fetch asset attributes (categories, asset types, etc.) for dropdown options
 */
export const AssetsAttributes = async (payload: any, SITE_NAME: string) => {
  return ApiEndPoint.get<any>(API_ATTRIBUTES + `?siteName=${SITE_NAME}`, payload);
};

/**
 * Fetch YNMS-specific asset types (YNMS-Yearly, YNMS-1 Month, YNMS-1 week)
 */
export const GetYNMSAssetTypes = async (SITE_NAME: string) => {
  return ApiEndPoint.get<any>(API_YNMS_ASSET_TYPES + `?siteName=${SITE_NAME}`, {
    showLoader: false,
    showToastOn404: false,
    showToastOn403: false,
  } as CustomAxiosRequestConfig);
};

/**
 * Get saved advanced filter for the current site
 * Note: Uses type="YnmsAsset" for YNMS-specific filters
 */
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

/**
 * Create a new YNMS asset
 */
export const AddYNMSAsset = async (payload: any) => {
  return ApiEndPoint.post<any>(API_YNMS_ASSET_CREATE, payload);
};

/**
 * Update an existing YNMS asset
 */
export const EditYNMSAsset = async (payload: any) => {
  return ApiEndPoint.put<any>(API_YNMS_ASSET, payload);
};

/**
 * Delete an asset by ID
 */
export const DeleteAsset = async (id: number) => {
  return ApiEndPoint.delete<any>(API_ASSET + "/" + id);
};

/**
 * Get asset details by ID for editing
 */
export const GetAssetById = async (id: number) => {
  return ApiEndPoint.get<any>(API_ASSET + "/" + id, {
    showLoader: false,
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};

/**
 * Get column preferences for the assets table
 * Note: Uses type="YnmsAsset" for YNMS-specific column preferences
 */
export const AssetColumn = async (
  siteName: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=${YNMS_ASSET_TYPE}&siteName=${siteName}`,
    {
      ...config,
    }
  );
};

/**
 * Save column preferences for the assets table
 * Note: Payload should include type="YnmsAsset"
 */
export const UpdateAssetColumn = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_USER_PREFERENCE, payload, {
    ...config,
  });
};

/**
 * Save advanced filter preferences
 * Note: Payload should include name="YnmsAsset"
 */
export const SaveAdvanceFilter = async (payload: any) => {
  return ApiEndPoint.post<any>(API_ADVANCE_FILTER, payload, {
    showLoader: false,
    showToastOn404: false,
    showToastOn500: false,
  } as CustomAxiosRequestConfig);
};