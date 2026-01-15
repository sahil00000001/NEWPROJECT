import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../core/providers/interceptors/AxiosInterceptor";
import { MENU } from "../constants/Constants";

export const GetMenu = async (config?: CustomAxiosRequestConfig) => {
  return ApiEndPoint.get<any>(MENU, {
    ...config,
  });
};
