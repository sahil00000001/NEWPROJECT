import ApiEndPoint from "../../../../core/providers/interceptors/AxiosInterceptor";
import { SUPPORT_ENDPOINTS } from "../constants/SupportConstant";

export const getSupportInfo = async () => {
  return ApiEndPoint.get<any>(SUPPORT_ENDPOINTS.GET_SUPPORT_INFO);
};