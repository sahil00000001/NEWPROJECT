import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../../core/providers/interceptors/AxiosInterceptor";
import {
  API_USER_PREFERENCE,
  GLOSSARY,
  GLOSSARY_TERMS,
} from "../constants/GlossaryConstant";

export const fetchGlossaryTerms = async (payload: any) => {
  const response = await ApiEndPoint.post<any>(GLOSSARY_TERMS, payload, {
    showToastOn404: false,
    showToastOn403: false,
  } as CustomAxiosRequestConfig);
  return response.data;
};
export const DeleteGlossary = async (glossaryId: any) => {
  const response = await ApiEndPoint.delete(`/${GLOSSARY}/${glossaryId}`);
  return response;
};
export const AddGlossary = async (payload: any) => {
  const response = await ApiEndPoint.post<any>(GLOSSARY, payload);
  return response;
};
export const UpdateGlossary = async (payload: any) => {
  const response = await ApiEndPoint.put<any>(GLOSSARY, payload);
  return response;
};
export const GlossaryColumn = async (
  siteName: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=Glossary&siteName=${siteName}`,
    {
      ...config,
    }
  );
};

export const UpdateGlossaryColumn = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_USER_PREFERENCE, payload, {
    ...config,
  });
};
