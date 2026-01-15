import axios, { AxiosResponse } from "axios";
import { useCallback } from "react";
import ApiEndPoint, {
  CustomAxiosRequestConfig,
} from "../../../core/providers/interceptors/AxiosInterceptor";
import {
  API_ADVANCE_FILTER,
  API_DATES_OFFSET,
  API_STANDARD_FREQUENCY,
  BULK_UPDATE,
  CLEAN_PLANNER_ENDPOINT,
  CREATE_TICKET,
  EXPORT_LIST_ENDPOINT,
  FREEZE_DATES_ENDPOINT,
  GENERATE_PLANNER_ENDPOINT,
  langDefaultValues,
  PLAN_AHEAD_ENDPOINT,
  PLANNER_LIST_API,
  PLANNER_STATUS_LIST,
  RESET_PLAN_ENDPOINT,
} from "../constants/PlannerConstants";
import {
  EditTaskPayload,
  MaintenanceTaskModel,
  BatchUpdatePayload,
} from "../models/PlannerModel";
import { toast } from "react-toastify";
import { t } from "i18next";

const API_BASE_URL_V2 = import.meta.env.VITE_API_URL;

export const useMaintenanceService = (siteId: any) => {
  const getMaintenanceTaskList = useCallback(async (): Promise<any> => {
    try {
      const response: AxiosResponse<any> = await ApiEndPoint.post(
        `${API_BASE_URL_V2}${PLANNER_LIST_API}`,
        { siteId },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
          showToastOn404: true,
          showLoader: true,
        } as CustomAxiosRequestConfig
      );
      return response?.data?.planner || [];
    } catch (error) {
      throw error;
    }
  }, [siteId]);

  const updateMaintenanceTask = useCallback(
    async (
      taskId: number,
      updates: Partial<MaintenanceTaskModel>
    ): Promise<MaintenanceTaskModel> => {
      try {
        const response: AxiosResponse<MaintenanceTaskModel> = await axios.put(
          `${API_BASE_URL_V2}/MaintenanceTasks/${taskId}`,
          updates
        );
        return response.data;
      } catch (error) {
        throw error;
      }
    },
    []
  );

  return { getMaintenanceTaskList, updateMaintenanceTask };
};
const fetchWithGet = async (
  url: string,
  siteId: string = "",
  customHeaders: Record<string, string> = {},
  isWaitingMessage: boolean = false
) => {
  const token = localStorage.getItem("token");
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
    ...customHeaders,
  };

  try {
    isWaitingMessage &&
      toast.info(
        t("pleaseWait", {
          ns: "planner",
          defaultValue: langDefaultValues.PLEASE_WAIT,
        })
      );
    const response = await axios.get(siteId ? url + "/" + siteId : url, {
      headers,
    });
    if (response?.status >= 200 && response?.status <= 299) {
      return response;
    } else if (response?.status > 299 && response.data?.errorMessage) {
      toast.error(response.data?.errorMessage);
    } else {
      toast.error(
        t("somethingWentWrong", {
          ns: "planner",
          defaultValue: langDefaultValues.SOMETHING_WENT_WRONG,
        })
      );
    }
    return response;
  } catch (error: any) {
    toast.error(
      error?.message ||
        t("somethingWentWrong", {
          ns: "planner",
          defaultValue: langDefaultValues.SOMETHING_WENT_WRONG,
        })
    );
    throw error;
  }
};

const fetchWithPost = async (
  url: string,
  siteName?: string,
  customHeaders: Record<string, string> = {},
  isWaitingMessage: boolean = false
) => {
  const token = localStorage.getItem("token");
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
    ...customHeaders,
  };

  try {
    isWaitingMessage &&
      toast.info(
        t("pleaseWait", {
          ns: "planner",
          defaultValue: langDefaultValues.PLEASE_WAIT,
        })
      );
    const response = await axios.post(url, { siteName }, { headers });

    if (response?.status === 204 && url) {
      const urlParts = url?.split("/").filter(Boolean); // filters out empty strings
      const secondLastPart = urlParts[urlParts.length - 2];

      if (secondLastPart === "clean-planner") {
        toast.success(
          t("plannerClearedSuccessfully", {
            ns: "planner",
            defaultValue: langDefaultValues.PLANNER_CLEARED_SUCCESSFULLY,
          })
        );
      }
    } else if (response?.status >= 200 && response?.status <= 299) {
      toast.success(
        response.data?.message ||
          response.data?.errorMessage ||
          t("plannerRequestSuccess", {
            ns: "planner",
            defaultValue: langDefaultValues.PLANNER_REQUEST_SUCCESS,
          })
      );
    } else if (response?.status > 299 && response.data?.errorMessage) {
      toast.error(response.data?.errorMessage);
    } else {
      toast.error(
        t("somethingWentWrong", {
          ns: "planner",
          defaultValue: langDefaultValues.SOMETHING_WENT_WRONG,
        })
      );
    }
    return response;
  } catch (error: any) {
    toast.error(
      error?.message ||
        t("somethingWentWrong", {
          ns: "planner",
          defaultValue: langDefaultValues.SOMETHING_WENT_WRONG,
        })
    );
    throw error;
  }
};

export const downloadServiceList = async (siteName: string) => {
  return fetchWithPost(`${API_BASE_URL_V2}${EXPORT_LIST_ENDPOINT}`, siteName, {
    __RequestVerificationToken: localStorage.getItem("token") || "",
  });
};

export const cleanPlannerService = async (siteName: string) => {
  return fetchWithPost(
    `${API_BASE_URL_V2}${CLEAN_PLANNER_ENDPOINT}/${siteName}`
  );
};

export const planAheadService = async (siteId: string) => {
  return fetchWithPost(
    `${API_BASE_URL_V2}${PLAN_AHEAD_ENDPOINT}${siteId}`,
    siteId,
    {}
  );
};

export const resetPlanService = async (siteName: string) => {
  return fetchWithPost(`${API_BASE_URL_V2}${RESET_PLAN_ENDPOINT}`, siteName);
};

export const generatePlanService = async (siteId: string) => {
  return fetchWithPost(
    `${API_BASE_URL_V2}${GENERATE_PLANNER_ENDPOINT}/${siteId}`
  );
};

export const StandardFrequency = async () => {
  return ApiEndPoint.get<any>(API_STANDARD_FREQUENCY);
};

// Updated to use the new API endpoint and payload structure
export const updateTaskService = async (
  payload: EditTaskPayload
): Promise<any> => {
  const token = localStorage.getItem("token");
  try {
    const response = await axios.put(
      `${API_BASE_URL_V2}/planner`, // Updated endpoint
      payload, // Using the new payload structure
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

// function to update multiple tasks at once
export const updateAllTasksService = async (
  payload: BatchUpdatePayload
): Promise<any> => {
  const token = localStorage.getItem("token");
  try {
    const response: AxiosResponse<any> = await ApiEndPoint.post(
      `${API_BASE_URL_V2}${BULK_UPDATE}`,
      payload,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const getStatusList = async () => {
  return fetchWithGet(`${API_BASE_URL_V2}${PLANNER_STATUS_LIST}`);
};

export const getFreezeDates = async (siteId: string): Promise<any> => {
  try {
    const response: AxiosResponse<any> = await ApiEndPoint.post(
      `${API_BASE_URL_V2}${FREEZE_DATES_ENDPOINT}`,
      {
        siteId: parseInt(siteId),
        pageNumber: 1,
        pageSize: 0, // 0 indicates no pagination, just fetch the freeze dates
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        showToastOn404: true,
        showToastOn403: false,
        showLoader: false,
      } as CustomAxiosRequestConfig
    );
    return response?.data?.freezeDate || [];
  } catch (_error) {
    return [];
  }
};

export const getAdvanceFilter = async (payload: any) => {
  try {
    const response = await ApiEndPoint.get<any>(
      API_ADVANCE_FILTER + `?siteId=${payload?.siteId}&type=${payload?.type}`,
      {
        showLoader: true,
        showToastOn404: false,
      } as CustomAxiosRequestConfig
    );
    return response;
  } catch (error) {
    console.error("API Error - getAdvanceFilter:", error);
  }
};

export const saveAdvanceFilter = async (payload: any) => {
  try {
    const response = await ApiEndPoint.post<any>(API_ADVANCE_FILTER, payload, {
      showLoader: false,
      showToastOn404: false,
      showToastOn500: false,
    } as CustomAxiosRequestConfig);
    return response;
  } catch (error) {
    console.error("API Error - SaveAdvanceFilter:", error);
    throw error;
  }
};

export const plannerApprovalTicketCreation = async (payload: any) => {
  return ApiEndPoint.post<any>(CREATE_TICKET, payload, {
    showLoader: false,
    showToastOn404: false,
    showToastOn500: false,
  } as CustomAxiosRequestConfig);
};

export const getDatesOffset = async (siteId: number) => {
  try {
    return await ApiEndPoint.get<any>(API_DATES_OFFSET + `${siteId}`, {
      showLoader: false,
      showToastOn404: false,
      showToastOn500: false,
    } as CustomAxiosRequestConfig);
  } catch (error) {
    console.error("API Error - getting dates offset:", error);
    throw error;
  }
};

export default useMaintenanceService;
