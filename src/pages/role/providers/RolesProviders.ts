import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../core/providers/interceptors/AxiosInterceptor";
import {
  PERMISSIONS,
  PERMISSIONSBYROLEID,
  ROLES,
  API_USER_PREFERENCE,
} from "../constants/FormConstants";
export const RolesList = async () => {
  return ApiEndPoint.get<any>(ROLES, {
    showToastOn404: false,
    showToastOn403: false,
    showLoader: true,
  } as CustomAxiosRequestConfig);
};

export const RoleColumn = async (
  siteName: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=Roles&siteName=${siteName}`,
    {
      ...config,
    }
  );
};

export const UpdateRoleColumn = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_USER_PREFERENCE, payload, {
    ...config,
  });
};

export const DeleteRole = async (roleId: any) => {
  return ApiEndPoint.delete<any>(ROLES + "/" + roleId);
};
export const AddRole = async (payload: any) => {
  const response = await ApiEndPoint.post<any>(ROLES, payload);
  return response;
};
export const EditRole = async (payload: any) => {
  const response = await ApiEndPoint.put<any>(ROLES, payload);
  return response;
};

export const UnAssignedPermissions = async () => {
  return ApiEndPoint.get<any>(PERMISSIONS, {
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};
export const AssignedPermissions = async (roleId: any) => {
  return ApiEndPoint.get<any>(PERMISSIONSBYROLEID + "/" + roleId, {
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};
