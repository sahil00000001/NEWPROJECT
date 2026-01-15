import ApiEndPoint, { CustomAxiosRequestConfig } from "../../../../core/providers/interceptors/AxiosInterceptor";
import { HELPS } from "../constants/HelpConstant";


export const HelpList = async () => {
  return ApiEndPoint.get<any>(HELPS, {
    showToastOn403: false,
    showLoader: true,
    showToastOn404: true,
  } as CustomAxiosRequestConfig);
};