import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../../core/providers/interceptors/AxiosInterceptor";
import {
  ADD_FLOOR_PLAN_FILE,
  API_ASSET_TYPES_SITEID,
  API_USER_PREFERENCE,
  FLOORPLAN,
} from "../constants/FloorPlanConstants";

export const FloorPlanList = async (siteName: any) => {
  return ApiEndPoint.get<any>(FLOORPLAN + "?siteName=" + siteName, {
    showToastOn404: false,
    showToastOn403: false,
  } as CustomAxiosRequestConfig);
};

export const FloorPlanColumn = async (
  siteName: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=FloorPlans&siteName=${siteName}`,
    {
      ...config,
    }
  );
};

export const UpdateFloorPlanColumn = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_USER_PREFERENCE, payload, {
    ...config,
  });
};

export const GetFloorPlanById = async (id: any) => {
  return ApiEndPoint.get<any>(FLOORPLAN + "/" + id);
};

export const DeleteFloorPlan = async (id: any) => {
  return ApiEndPoint.delete<any>(FLOORPLAN + "/" + id);
};

export const AddFloorPlan = async (payload: any) => {
  const response = await ApiEndPoint.post<any>(FLOORPLAN, payload);
  return response;
};

export const EditFloorPlan = async (payload: any) => {
  const response = await ApiEndPoint.put<any>(FLOORPLAN, payload);
  return response;
};

export const GetAssetTypesById = async (siteId: any) => {
  const response = await ApiEndPoint.get<any>(API_ASSET_TYPES_SITEID + siteId);
  return response;
};
export const AddFloorPlanFile = async (formData: any) => {
  const response = await ApiEndPoint.post<any>(ADD_FLOOR_PLAN_FILE, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return response;
};
