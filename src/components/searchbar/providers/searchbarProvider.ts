import ApiEndPoint,{
  CustomAxiosRequestConfig,
} from "../../../core/providers/interceptors/AxiosInterceptor";
import { SearchItem_LIST } from "../constants/searchbarConstants";

export const SearchItemList = async (payload: { SiteId: number; SearchQuery: string }) => {
  const { SiteId, SearchQuery } = payload;

  return ApiEndPoint.post<any>(`${SearchItem_LIST}`, {}, {
    params: {
      siteId: SiteId,
      searchQuery: SearchQuery,
    },
    showToastOn404: false,
    showLoader: false,
  } as CustomAxiosRequestConfig);
};