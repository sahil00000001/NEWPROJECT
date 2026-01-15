import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../core/providers/interceptors/AxiosInterceptor";
import {
  API_LIST,
  API_USER_SITES,
  API_VALIDATE_SSO,
  USERNAME,  
  API_VERIFY_OTP,
  API_SEND_OTP
} from "../constants/AppConstants";

export const UserLogin = async (payload: any) => {
  return ApiEndPoint.post<any>(API_LIST, payload);
};

export const getUserGroups = async (accessToken: any) => {
  const response = await fetch(
    "https://graph.microsoft.com/v1.0/me/getMemberGroups",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        securityEnabledOnly: false,
      }),
    }
  );

  const data = await response.json();
  return data.value;
};
export const checkUserMembership = async (
  accessToken: string,
  groupIdsToCheck: string[]
) => {
  try {
    const response = await fetch(
      "https://graph.microsoft.com/v1.0/me/checkMemberGroups",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          securityEnabledOnly: false,
          groupIds: groupIdsToCheck,
        }),
      }
    );
    console.log("Response from checking user group", response);
    const data = await response.json();
    console.log("Response from checking user group json converted", data);
    console.log(
      "Response from checking user group json converted return value",
      data.value
    );
    return data?.value;
  } catch (error) {
    console.error("Error checking user membership:", error);
    throw error;
  }
};

export const ValidateSSOUser = async (payload: any) => {
  return ApiEndPoint.post<any>(API_VALIDATE_SSO, payload, {
    showLoader: false,
    showToastOn500: false,
  } as CustomAxiosRequestConfig);
};

export const UserSites = async () => {
  return ApiEndPoint.get<any>(API_USER_SITES, {
    showToastOn500: false,
  } as CustomAxiosRequestConfig);
};
export const GetUserNameByEmail = async (userEmail: any) => {
  const response = await ApiEndPoint.get<any>(`${USERNAME}/${userEmail}`, {
    showLoader: false,
    showToastOn404: false,
  } as CustomAxiosRequestConfig);
  return response;
};
export const SendOTP = async (payload: any) => {
  return ApiEndPoint.post<any>(API_SEND_OTP, payload, {
    showToastOn500: false,
    showLoader: true,
  } as CustomAxiosRequestConfig);
};

export const VerifyOTP = async (_payload: any) => {
  return ApiEndPoint.post<any>(API_VERIFY_OTP, _payload, {
    showToastOn500: false,
  } as CustomAxiosRequestConfig);
};
