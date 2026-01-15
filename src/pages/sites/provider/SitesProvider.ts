import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../core/providers/interceptors/AxiosInterceptor";
import {
  FLOORS_LIST,
  LOCATIONS_LIST,
  ROOMS_LIST,
  SITES_LIST,
  BUILDINGS_LIST,
  SITE,
  CURRENCY,
  BUILDING,
  FLOOR,
  ROOM,
  LOCATION,
  BUILDING_ATTRIBUTES,
  API_USER_PREFERENCE,
  SITESTATUS,
} from "../constants/SitesConstants";
import { ICurrency } from "../modal/SitesInterface";

export const BuildingColumn = async (
  siteName: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=Building&siteName=${siteName}`,
    {
      ...config,
    }
  );
};
export const FloorColumn = async (
  siteName: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=Floor&siteName=${siteName}`,
    {
      ...config,
    }
  );
};

export const SitesColumn = async (
  siteName: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=Sites&siteName=${siteName}`,
    {
      ...config,
    }
  );
};
export const LocationColumn = async (
  siteName: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=Locations&siteName=${siteName}`,
    {
      ...config,
    }
  );
};
export const RoomColumn = async (
  siteName: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=Rooms&siteName=${siteName}`,
    {
      ...config,
    }
  );
};

export const UpdateSitesColumn = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_USER_PREFERENCE, payload, {
    ...config,
  });
};

export const SitesList = async (payload: any) => {
  const response = ApiEndPoint.post<any>(SITES_LIST, payload, {
    showToastOn404: false,
    showToastOn500: false,
    showToastOn403: false,
  } as CustomAxiosRequestConfig);
  return response;
};

export const DeleteSite = async (siteId: number) => {
  return ApiEndPoint.delete<any>(SITE + "/" + siteId);
};

export const BuildingsListBySiteName = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(BUILDINGS_LIST, payload, {
    ...config,
  });
};

export const FloorListByBuildingId = async (payload: any) => {
  const response = ApiEndPoint.post<any>(FLOORS_LIST, payload, {
    showToastOn404: false,
    showToastOn500: false,
  } as CustomAxiosRequestConfig);
  return response;
};

export const GetRoomsByFloorId = async (payload: any) => {
  const response = ApiEndPoint.post<any>(ROOMS_LIST, payload, {
    showToastOn404: false,
    showToastOn500: false,
  } as CustomAxiosRequestConfig);
  return response;
};

export const GetLocationsByRoomId = async (payload: any) => {
  const response = ApiEndPoint.post<any>(LOCATIONS_LIST, payload, {
    showToastOn500: false,
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
  return response;
};

export const AddSite = async (payload: any) => {
  return await ApiEndPoint.post<any>(`${SITE}`, payload);
};
export const UpdateSite = async (payload: any) => {
  return await ApiEndPoint.put<any>(`${SITE}`, payload);
};
export const GetCurrencies = async () => {
  return await ApiEndPoint.get<ICurrency[]>(`${CURRENCY}`);
};
export const GetSiteStatus = async () => {
  return await ApiEndPoint.get<ICurrency[]>(`${SITESTATUS}`);
};
export const DeleteBuilding = async (buildingId: number) => {
  return ApiEndPoint.delete<any>(BUILDING + "/" + buildingId);
};
export const AddBuilding = async (payload: any) => {
  return await ApiEndPoint.post<any>(`${BUILDING}`, payload);
};
export const EditBuilding = async (payload: any) => {
  return await ApiEndPoint.put<any>(`${BUILDING}`, payload);
};
export const DeleteFloor = async (floorId: number) => {
  return ApiEndPoint.delete<any>(FLOOR + "/" + floorId);
};
export const AddFloor = async (payload: any) => {
  return await ApiEndPoint.post<any>(`${FLOOR}`, payload);
};
export const EditFloor = async (payload: any) => {
  return await ApiEndPoint.put<any>(`${FLOOR}`, payload);
};
export const DeleteRoom = async (roomId: number) => {
  return ApiEndPoint.delete<any>(ROOM + "/" + roomId);
};
export const AddRoom = async (payload: any) => {
  return await ApiEndPoint.post<any>(`${ROOM}`, payload);
};
export const EditRoom = async (payload: any) => {
  return await ApiEndPoint.put<any>(`${ROOM}`, payload);
};
export const DeleteLocation = async (locationId: number) => {
  return ApiEndPoint.delete<any>(LOCATION + "/" + locationId);
};
export const AddLocation = async (payload: any) => {
  return await ApiEndPoint.post<any>(`${LOCATION}`, payload);
};
export const EditLocation = async (payload: any) => {
  return await ApiEndPoint.put<any>(`${LOCATION}`, payload);
};

export const GetBuildingAttributes = async (payload: any) => {
  const response = ApiEndPoint.get<any>(
    BUILDING_ATTRIBUTES +
      `?buildingId=${payload?.buildingId}&floorId=${payload?.floorId}&roomId=${payload?.roomId}`,
    {
      // showToastOn404: false,
      // showToastOn500: false,
    } as CustomAxiosRequestConfig
  );
  return response;
};
