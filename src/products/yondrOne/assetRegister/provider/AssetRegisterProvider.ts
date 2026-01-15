import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../../core/providers/interceptors/AxiosInterceptor";
import { ASSET_REGISTER } from "../constants/assetRegisterConstants";

export const AssetRegisterParentList = async (payload: any) => {
  return ApiEndPoint.post<any>(ASSET_REGISTER + "/parent", payload, {
    showLoader:true,
    showToastOn404: false,
    showToastOn403: false,
  } as CustomAxiosRequestConfig);
};

export const AssetRegisterChildList = async (payload: any) => {
  return ApiEndPoint.post<any>(ASSET_REGISTER + "/child", payload, {
    showLoader: false,
    showToastOn404: false,
    showToastOn403: false,
  } as CustomAxiosRequestConfig);
};
