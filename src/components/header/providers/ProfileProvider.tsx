import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../core/providers/interceptors/AxiosInterceptor";
import {
  COUNTRIES, 
  GET_MY_PROFILE, 
  UPDATE_MY_PROFILE,
  GET_ALL_USERS,        
  GET_USER_BY_EMAIL,    
  CREATE_COVER,         // Add this
  GET_COVER_BY_ID,      // Add this
  GET_MY_COVERS,        // Add this
} from "../constants/ProfileConstants";

// Your existing functions...
export const GetCountries = async (config?: CustomAxiosRequestConfig) => {
  return ApiEndPoint.get<any>(COUNTRIES, {
    ...config,
  });
};

export const UpdateMyProfile = async (
  payload: FormData,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.put<any>(UPDATE_MY_PROFILE, payload, {
    ...config,
    headers: {
      'Content-Type': 'multipart/form-data',
      ...config?.headers,
    },
  });
};

export const GetUserByEmail = async (
  config?: CustomAxiosRequestConfig
) => {
   return ApiEndPoint.get<any>(GET_MY_PROFILE, {
    ...config,
  });
};

// Updated to use POST method
export const GetAllUsers = async (
  payload?: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(GET_ALL_USERS, payload || {}, {
    ...config,
  });
};

export const GetUserByUserName = async (
  userName: string,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(GET_USER_BY_EMAIL(userName), {
    ...config,
  });
};

// ADD THESE NEW COVER-RELATED FUNCTIONS:
export const CreateCover = async (
  payload: any,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.post<any>(CREATE_COVER, payload, {
    ...config,
  });
};

export const GetCoverById = async (
  id: number,
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(GET_COVER_BY_ID(id), {
    ...config,
  });
};

export const GetMyCovers = async (
  config?: CustomAxiosRequestConfig
) => {
  return ApiEndPoint.get<any>(GET_MY_COVERS, {
    ...config,
  });
};