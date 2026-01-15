import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../../../../core/providers/interceptors/AxiosInterceptor";
import { API_DELETE, API_LIST } from "../constants/MaintenanceTasksConstants";

export const MaintenanceTasksList = async (payload: any) => {
  return ApiEndPoint.post<any>(API_LIST, payload, {
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};
export const DeleteMaintenanceTasks = async (id: number) => {
  return ApiEndPoint.delete<any>(API_DELETE + id);
};
