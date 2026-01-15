import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../core/providers/interceptors/AxiosInterceptor";
import {
  ADD_TICKETS,
  API_LIST_WORKfLOW,
  API_WORKfLOW_HEATMAP,
  API_WORKfLOW_TASK_BY_ID,
  API_WORKfLOW_THUMBNAIL,
} from "../constants/NewTicketConstants";

export const AddTickets = async (payload: any) => {
  const response = await ApiEndPoint.post<any>(ADD_TICKETS, payload, {
    showToastOn404: false,
    showLoader: true,
  } as CustomAxiosRequestConfig);
  return response;
};

export const WorkFlowList = async () => {
  return ApiEndPoint.get<any>(API_LIST_WORKfLOW, {
    showToastOn404: false,
    showToastOn500: false,
  } as CustomAxiosRequestConfig);
};

export const WorkFlowThumbnail = async () => {
  return ApiEndPoint.get<any>(API_WORKfLOW_THUMBNAIL, {
    showToastOn404: false,
    showToastOn500: false,
  } as CustomAxiosRequestConfig);
};

export const GetworflowHeatmap = async (payload: any) => {
  return ApiEndPoint.post<any>(API_WORKfLOW_HEATMAP, payload);
};

export const GetWorkFlowTaskById = async (id: number) => {
  return ApiEndPoint.get<any>(`${API_WORKfLOW_TASK_BY_ID}/${id}`, {
    showLoader: false,
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};
