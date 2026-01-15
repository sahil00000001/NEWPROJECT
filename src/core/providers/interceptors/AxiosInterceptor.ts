import axios, {
  AxiosRequestConfig,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import { showToast } from "./../../../components/toast/Toast";
import globalRouter from "../../globalRouter";
import { INVALID_SSO_USER, INVALID_USER } from "../../utilities/Regex";
import {
  FORBIDDEN_MESSAGE,
  INVALID_MESSAGE,
  USER_NOT_AUTHORISED,
} from "../../constants/AppConstants";

const ApiEndPoint = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Extend AxiosRequestConfig to include showToastOn404
export interface CustomAxiosRequestConfig extends AxiosRequestConfig {
  showToastOn404?: boolean;
  showToastOn403?: boolean;
  showToastOn500?: boolean;
  showLoader?: boolean;
}

const pathAfterCom = location.pathname.startsWith("/")
  ? location.pathname.substring(1).split("/")[0]
  : "";

let activeRequests = 0;
const showLoader = () => {
  activeRequests++;
  const loaderElement = document.getElementById("loader") as HTMLElement;
  if (loaderElement) {
    loaderElement.style.display = "block";
    loaderElement.style.zIndex = "999999999999";
  }
};
const hideLoader = () => {
  activeRequests = Math.max(0, activeRequests - 1); // Prevent negative count
  if (activeRequests === 0) {
    const loaderElement = document.getElementById("loader") as HTMLElement;
    if (loaderElement) {
      loaderElement.style.display = "none";
    }
  }
};

ApiEndPoint.interceptors.request.use(
  (request: InternalAxiosRequestConfig) => {
    const customConfig = request as CustomAxiosRequestConfig;
    if (customConfig?.showLoader !== false) showLoader();
    if (request?.url !== "login/validate-user") {
      const token = "Bearer" + " " + localStorage.getItem("token");
      request.headers.Authorization = token;
    }
    return request;
  },
  (error: any) => {
    // Hide loader for request errors (if loader was shown)
    const customConfig = error?.config as CustomAxiosRequestConfig | undefined;
    if (customConfig?.showLoader !== false) hideLoader();
    return Promise.reject(error);
  }
);

ApiEndPoint.interceptors.response.use(
  (response: AxiosResponse) => {
    const customConfig = response?.config as CustomAxiosRequestConfig;
    if (customConfig?.showLoader !== false) hideLoader();
    return response;
  },
  (error) => {
    // Cast the config to CustomAxiosRequestConfig to access showToastOn404
    const config = error?.config as CustomAxiosRequestConfig | undefined;

    // Always hide loader first to prevent stuck loader
    if (config?.showLoader !== false) hideLoader();

    // Extract the status code and the optional showToastOn404 value
    const showToastOn404 = config?.showToastOn404 ?? true;
    const showToastOn403 = config?.showToastOn403 ?? true;
    const showToastOn500 = config?.showToastOn500 ?? true;

    // Safely parse URL - network errors might not have response
    let path = "";
    try {
      const url = error?.response?.request?.responseURL;
      if (url) {
        const parsedUrl = new URL(url);
        const fullPath = parsedUrl?.pathname;
        path = fullPath?.split("/api")[1] || "";
      }
    } catch {
      // Continue with empty path if URL parsing fails
    }
    if (path === "/login/validate-user") {
      if (error?.response?.status === 400) {
        const invalidUser = INVALID_USER;
        const invalidSSOUser = INVALID_SSO_USER;
        const invalidUserMatch =
          error?.response?.data?.errorMessage.match(invalidUser);
        const invalidSSOUserMatch =
          error?.response?.data?.errorMessage.match(invalidSSOUser);
        if (invalidUserMatch || invalidSSOUserMatch) {
          localStorage.clear();
          sessionStorage.clear();
          localStorage.setItem("InvalidUser", INVALID_MESSAGE);
          window.location.href = "/";
        } else if (globalRouter && globalRouter.navigate) {
          globalRouter.navigate(
            pathAfterCom
              ? pathAfterCom
              : import.meta.env.VITE_SITE_NAME + "/no-access"
          );
          const errorMessage = error?.response?.data.errorMessage;
          errorMessage && showToast(errorMessage, "error");
        }
      }
    } else if (error?.response?.status === 401) {
      if (globalRouter && globalRouter.navigate) {
        globalRouter.navigate("/no-access");
        const errorMessage = error?.response?.data.errorMessage;
        errorMessage && showToast(errorMessage, "error");
      }
    } else if (error?.response?.status === 403) {
      showToastOn403?showToast(FORBIDDEN_MESSAGE, "error"):null;
    } else {
      const errorData = error?.response?.data as
        | Record<string, unknown>
        | undefined;

      let errorMessage: string | undefined;

      if (
        typeof errorData?.errorMessage === "string" &&
        errorData.errorMessage.trim() !== ""
      ) {
        errorMessage = errorData.errorMessage;
      } else if (
        errorData &&
        typeof errorData === "object" &&
        !Array.isArray(errorData)
      ) {
        const firstValue = Object.values(errorData)[0];
        if (
          Array.isArray(firstValue) &&
          typeof firstValue[0] === "string" &&
          firstValue[0].trim() !== ""
        ) {
          errorMessage = firstValue[0];
        }
      }

      // Only show error message if we have a valid error status code and error message
      // Don't show "Internal Server Error" for success responses (2xx) or when errorMessage is missing
      if (error?.response?.status && error.response.status >= 400) {
        if (!errorMessage) {
          // Only default to "Internal Server Error" for actual error status codes (4xx, 5xx)
          errorMessage = "Internal Server Error";
        }

        const displayedErrorMessage = errorMessage;
        if (!displayedErrorMessage.includes(USER_NOT_AUTHORISED)) {
          if (error?.response?.status === 500) {
            showToastOn500 ? showToast(displayedErrorMessage, "error") : null;
          } else {
            showToastOn404 ? showToast(displayedErrorMessage, "error") : null;
          }
        }
      }
      // const errorMessage =
      //   error?.response?.data?.errorMessage ?? "Internal Server Error";
    }
  }
);

export default ApiEndPoint;
