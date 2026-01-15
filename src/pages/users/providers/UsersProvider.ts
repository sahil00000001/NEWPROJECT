import { API_USER_PREFERENCE } from "../../../core/constants/RouteConstants";
import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../core/providers/interceptors/AxiosInterceptor";
import {
  USERS_LIST,
  ROLES_LIST,
  SITES_LIST,
  USERS,
  ATTRIBUTES,
} from "./../constants/FormConstants";

export const UserColumn = async (
  siteName: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=users&siteName=${siteName}`,
    {
      ...config,
    }
  );
};

export const UpdateUserColumn = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_USER_PREFERENCE, payload, {
    ...config,
  });
};

export const UserList = async (payload: any) => {
  return ApiEndPoint.post<any>(USERS_LIST, payload, {
    showLoader: true,
    showToastOn403: false,
  } as CustomAxiosRequestConfig);
};
export const RolesList = async () => {
  return ApiEndPoint.get<any>(ROLES_LIST);
};
export const GetAllAttributes = async () => {
  return ApiEndPoint.get<any>(ATTRIBUTES);
};
export const SitesList = async (payload: any) => {
  return ApiEndPoint.post<any>(SITES_LIST, payload);
};

export const AddUser = async (payload: any) => {
  return ApiEndPoint.post<any>(USERS, payload);
};

export const DeleteUser = async (userId: number) => {
  return ApiEndPoint.delete<any>(USERS + "/" + userId);
};

export const UpdateUser = async (payload: any) => {
  return ApiEndPoint.put<any>(USERS, payload);
};

export const GetUserByEmail = async (email: string) => {
  return ApiEndPoint.get<any>(USERS + "/" + email);
};
