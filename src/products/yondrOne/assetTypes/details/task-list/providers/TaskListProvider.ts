import ApiEndPoint from "../../../../../../core/providers/interceptors/AxiosInterceptor";
import { MAINTENANCE_TASK_API, MAINTENANCE_TASK_ATTRIBUTE_API } from "../constants/TaskListConstants";

export const postMaintenanceTask = async (payload: any) => {
  return ApiEndPoint.post<any>(MAINTENANCE_TASK_API, payload);
}
export const putMaintenanceTask = async (payload: any) => {
  return ApiEndPoint.put<any>(MAINTENANCE_TASK_API, payload);
}
export const getMaintenanceTask = async (id: any) => {
  return ApiEndPoint.get<any>(MAINTENANCE_TASK_API + id);
}
export const getMaintenanceTaskById = async (id: any) => {
  const res = await ApiEndPoint.get<any>(MAINTENANCE_TASK_API + id);
  return res?.data;
}
export const getMTDropdownValues = async (siteName: any) => {
  return ApiEndPoint.get<any>(MAINTENANCE_TASK_ATTRIBUTE_API + siteName);
}