import ApiEndPoint, { CustomAxiosRequestConfig } from "../../../core/providers/interceptors/AxiosInterceptor";
import { EXPORT } from "../constants/ExportConstants";
import { ISiteExportPayload } from "../model/ExportInterfaces"

export const ExportToExcel = async (payload: ISiteExportPayload, endPoint = "") => {
  const finalEndpoint = endPoint === "" ? EXPORT : endPoint;

  return ApiEndPoint.post<any>(finalEndpoint, payload, {
    responseType: "arraybuffer",
    showToastOn404: false,
    showLoader: false
  } as CustomAxiosRequestConfig);
};
