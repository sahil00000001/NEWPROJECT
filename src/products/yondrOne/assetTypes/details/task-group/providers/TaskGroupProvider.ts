import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../../../../core/providers/interceptors/AxiosInterceptor";
import { API_USER_PREFERENCE } from "../../../constants/AssetTypesConstant";
import { Task__Group, TaskGroup_LIST } from "../constants/TaskGroupConstants";

export const UserColumn = async (
  siteName: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=user&siteName=${siteName}`,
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
export const Task_Group_List = async (payload: any) => {
  return ApiEndPoint.post<any>(TaskGroup_LIST, payload);
};

export const DeleteTaskGroup = async (TaskID: any) => {
  return ApiEndPoint.delete<any>(Task__Group + "/" + TaskID);
};

export const AddTaskGroup = async (payload: any) => {
  return ApiEndPoint.post<any>(Task__Group, payload);
};

export const UpadteTaskGroup = async (payload: any) => {
  return ApiEndPoint.put<any>(Task__Group, payload);
};
