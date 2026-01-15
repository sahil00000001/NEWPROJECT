import ApiEndPoint from "../../../core/providers/interceptors/AxiosInterceptor"
import { ACKNOWLEDGE } from "./../contants/PopupContants";

export const updateAlarmStatus = async (payload: any) => {
    return ApiEndPoint.post<any>('/'+ ACKNOWLEDGE, payload);
}
