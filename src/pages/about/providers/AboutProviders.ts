import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../core/providers/interceptors/AxiosInterceptor";
import { ABOUT_LIST } from "../constants/AboutConstants";

export const AboutList = async () => {
  return ApiEndPoint.get<any>(ABOUT_LIST, {
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
};
