import {
  InteractionRequiredAuthError,
  PublicClientApplication,
} from "@azure/msal-browser";
import { MsalConfig } from "./AuthConfig";

export async function getToken(instance: any, request: any) {
  try {
    const tokenResponse = await instance.acquireTokenSilent({
      ...request,
      account: instance.getActiveAccount(),
    });

    return tokenResponse;
  } catch (error: any) {
    if (
      error instanceof InteractionRequiredAuthError ||
      error.errorCode === "interaction_required" ||
      error.errorCode === "login_required"
    ) {
      instance.loginRedirect({
        ...request,
      });
    } else {
      throw error;
    }
  }
}

export function InitMsal() {
  const MsalInstance = new PublicClientApplication(MsalConfig);
  return MsalInstance;
}

export const HandleLogout = (instance: any) => {
  console.log("HandleLogout");
  sessionStorage.clear();
  localStorage.clear();
  instance.logoutRedirect({
    account: instance.getActiveAccount(),
    postLogoutRedirectUri: "/",
    mainWindowRedirectUri: "/",
  });
};
