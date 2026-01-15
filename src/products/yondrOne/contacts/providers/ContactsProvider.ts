import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../../core/providers/interceptors/AxiosInterceptor";
import {
  API_USER_PREFERENCE,
  CONTACT,
  CONTACTS_LIST,
} from "../constants/ContactsConstant";

export const ContactColumn = async (
  siteName: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(
    API_USER_PREFERENCE + `?type=Contacts&siteName=${siteName}`,
    {
      ...config,
    }
  );
};

export const UpdateContactColumn = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(API_USER_PREFERENCE, payload, {
    ...config,
  });
};

export const ContactList = async (payload: any) => {
  return ApiEndPoint.post<any>(CONTACTS_LIST, payload, {
    showToastOn404: false,
    showToastOn403: false,
  } as CustomAxiosRequestConfig);
};

export const DeleteContact = async (contactId: number) => {
  return ApiEndPoint.delete<any>(`${CONTACT}/${contactId}`);
};
export const AddContact = async (payload: any) => {
  const response = await ApiEndPoint.post<any>(`${CONTACT}`, payload);
  return response;
};
export const UpdateContact = async (payload: any) => {
  const response = await ApiEndPoint.put<any>(`${CONTACT}`, payload);
  return response;
};
