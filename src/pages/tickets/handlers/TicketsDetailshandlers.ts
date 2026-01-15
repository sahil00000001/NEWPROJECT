import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  // AllTicketsList,
  CanCelTicketsApi,
  CreateSubTicket,
  DeferMaintenanceTicket,
  editTicketTitle,
  formatDownloadFilePath,
  getAssetList,
  GetDataByfieldName,
  GetTaskAttachments,
  getTaskList,
  GetTicketByID,
  GetTicketStatusUpadate,
  GetWorkFlowTaskById,
  GetWorkflowUsers,
  IsSubmitForm,
  PublishToNotification,
  SubmitFormTickets,
} from "../providers/TicketsProvider";
import {
  setAssignee,
  setCardDatamainState,
  setFormData,
  setRefreshTicketTimeline,
  setIsOpenAssetListModal,
  setAssetListData,
  setWorkflowTaskData,
  setSelectedAsset,
  setFormErrors,
} from "../redux/TicketsRedux";
import { useDispatch, useSelector } from "react-redux";
import * as Yup from "yup";
import {
  FormData,
  FormVariable,
  localeMap,
  SectionModified,
  SUCCESS,
  URL_TICKET_DETAILS,
} from "../constants/TicketsConstants";
import { useMsal } from "@azure/msal-react";
import { showToast } from "../../../components/toast/Toast";
import { useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";
import "dayjs/locale/en";
import "dayjs/locale/en-gb";
import "dayjs/locale/es";
import "dayjs/locale/fr";
import "dayjs/locale/de";
import "dayjs/locale/it";
import "dayjs/locale/pt";
import "dayjs/locale/ru";
import "dayjs/locale/ja";
import "dayjs/locale/ko";
import "dayjs/locale/zh";
import "dayjs/locale/ar";
import "dayjs/locale/he";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import localizedFormat from "dayjs/plugin/localizedFormat";
import {
  extractTimeFromDate,
  formatDateTime,
  // getSiteTimeZone,
  // getSiteTimeZone,
  // getSiteTimeZone,
} from "../../../core/utilities/localizationUtils";
import i18n from "../../../core/i18n/i18n";
import useUrlConfig from "../../../core/utilities/urlConfig";
import { RootState } from "../../../store/Store";
import { getformattedDateTime } from "../../../core/utilities/Misc";
import { TicketApprovalPayload } from "../model/TicketsInterface";

// Configure dayjs plugins
dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(localizedFormat);

// Get user's locale for date localization
export const getUserLocale = () => {
  const browserLocale =
    navigator.language || navigator.languages?.[0] || "en-US";

  const baseLocale = browserLocale.split("-")[0];
  const selectedLocale =
    localeMap[browserLocale] || localeMap[baseLocale] || "en";

  return selectedLocale;
};

const TicketsDetailshandlers = (siteTimeZone?: string): any => {
  const SiteTimeData = useSelector(
    (store: RootState) => store.TicketsState.siteTimeZoneData
  );
  const allSites = useSelector((store: RootState) => store.appState.allSitesId);
  const Navigate = useNavigate();
  const defaultSite = useSelector((store: RootState) => store.appState);
  const cardDatamainState = useSelector(
    (store: RootState) => store.TicketsState.cardDatamainState
  );
  const { accounts } = useMsal();
  const { redirectToAssetDetails } = useUrlConfig();
  // Initialize dayjs locale
  const userLocale = getUserLocale();
  dayjs.locale(userLocale);
  const userEmail = useSelector((store: RootState) => store.appState.userEmail);
  const UserName = useSelector((store: RootState) => store.appState.userName);
  const fullName = accounts[0]?.name || UserName || "";
  const [userList, setUserList] = useState<any[]>([]);
  const initialValue = useSelector((store: RootState) => store.TicketsState);
  const initialFormData: FormData = initialValue?.FormData;
  const [formValues, setFormValues] = useState<FormData | null>(null);
  const [localFormValues, setLocalFormValues] = useState<FormData | null>(null);
  const [resolvedTask, setResolvedTask] = useState<FormData | null>(null);
  const [riskTypevalue, setRiskTypevalue] = useState<String | null>(null);
  const assetTypeValue = useSelector(
    (state: RootState) => state.TicketsState.assetTypeData
  );

  const selectedAssetvalue = useSelector(
    (state: RootState) => state.TicketsState.selectedAsset
  );
  const isOpenModalassetList = useSelector(
    (state: RootState) => state.TicketsState.isOpenAssetListModal
  );
  const assetlistData = useSelector(
    (state: RootState) => state.TicketsState.assetListData
  );
  const [tasklistData, setTasklistData] = useState<any[]>([]);
  // assetlistData is now managed by Redux
  const [isAddLinksModalOpen, setIsAddLinksModalOpen] =
    useState<boolean>(false);
  const [downloadingFiles, setDownloadingFiles] = useState<{
    [key: string]: boolean;
  }>({});
  const [reason, setReason] = useState("");
  const { id } = useParams();
  const { t } = useTranslation(["common", "AllTickets"]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [suggestions, setSuggestions] = useState<Array<any>>([]);
  const [loading, setLoading] = useState(false);

  const [cardDatamain, setcardDatamain] = useState<any>({});
  const [isAddTaskAttachmentModalOpen, setIsAddTaskAttachmentModalOpen] =
    useState<boolean>(false);
  const [loader, setLoader] = useState<boolean>(false);
  const [sectionModified, setSectionModified] = useState<SectionModified>({
    pendingTask:
      cardDatamain?.status === "Pending" ||
      cardDatamain?.status === "InProgress",
    resolvedTask: true,
    logs: false,
    relations: false,
    costs: false,
  });
  const [isOpenModaltaskList, setIsOpenModaltaskList] = useState(false);
  const isAdmin = useSelector((store: any) => store.appState.permissions);

  const [activeTab, setActiveTab] = useState(() => {
    if (
      cardDatamain?.status === "Pending" ||
      cardDatamain?.status === "InProgress"
    )
      return 0;
    if (
      cardDatamain?.status === "Resolved" ||
      cardDatamain?.status === "Cancelled"
    )
      return 1;
    return 0;
  });

  const ReportedByDateAndTime = formatDateTime(
    cardDatamainState.createdOn,
    true,
    SiteTimeData
  );

  const setNestedValue = (obj: any, path: string, value: any) => {
    const keys = path.replace(/\[(\d+)\]/g, ".$1").split(".");

    const newObj = JSON.parse(JSON.stringify(obj)); // Deep copy
    let current = newObj;
    for (let i = 0; i < keys.length - 1; i++) {
      const key = keys[i];

      if (!isNaN(Number(keys[i + 1]))) {
        if (!current[key]) current[key] = [];
      } else {
        if (!current[key]) current[key] = {};
      }
      current = current[key];
    }
    const finalKey = keys[keys.length - 1];

    current[finalKey] = value;

    return newObj; // Return the new object
  };
  const [open, setOpen] = useState(false);
  const [openDefer, setOpenDefer] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedUser, setSelectedUser] = useState("");
  const [isAddLogsModalOpen, setIsAddLogsModalOpen] = useState(false);
  const [assignUserPayload, setAssignUserPayload] = useState({
    ticketId: 0,
    emailid: "",
    ownerGroup: "",
  });
  const [isOpenWorkflowModal, setIsOpenWorkflowModal] = useState(false);
  const [isOpenPlannerTaskModal, setIsOpenPlannerTaskModal] = useState(false);
  const [TicketSubmittable, setTicketSubmittable] = useState({
    ticketId: "",
    canSubmit: false,
    message: "",
  });
  const [taskAttachments, setTaskAttachments] = useState<any[]>([]);
  const typeIncidentId = useSelector(
    (store: RootState) => store.TicketsState.typeIncidentId
  );
  // const NavigatePage = useNavigate();

  // Handler for opening the modal
  const handleOpenAddLogsModal = () => {
    setIsAddLogsModalOpen(true);
  };

  // Handler for closing the modal
  const handleCloseAddLogsModal = () => {
    setIsAddLogsModalOpen(false);
  };

  const handleOpenAddLinksModal = () => {
    setIsAddLinksModalOpen(true);
  };

  const handleCloseAddLinksModal = () => {
    setIsAddLinksModalOpen(false);
  };

  const handlePendingApproval = (reason: any) => {
    const payload = {
      reason: reason,
      ticketId: id,
    };
    GetTicketStatusUpadate(payload).then((_res: any) => {
      getTicketsList(defaultSite?.defaultSite);
      getWorkflowTaskDetails(id, false);
      dispatch(setRefreshTicketTimeline(true));
      setOpen(false);
    });
  };

  const openDrop = Boolean(anchorEl);
  const handleConfirm = (reason: any) => {
    if (isAdmin?.administrator?.read) {
      CancelTickets(reason);
    } else {
      CreateSPAWN(reason);
      handlePendingApproval(reason);

      // showToast(
      //   t("You are not authorized to cancel this ticket", {
      //     ns: ["AllTickets"],
      //   }),
      //   "error"
      // );
    }
    // CancelTickets(reason);
  };

  const handleConfirmDefer = (data: TicketApprovalPayload) => {
    const payload = {
      ticketId: id,
      isApproved: data?.isApproved,
      proposedStart: data?.startDate,
      proposedEnd: data?.endDate,
      rejectionReason: data?.reason,
    };
    if (isAdmin?.administrator?.read) {
      DeferMaintenanceTicket(payload)
        .then((res) => {
          if (res?.status === 200) {
            getTicketsList(defaultSite?.defaultSite);
            getWorkflowTaskDetails(id, false);
            dispatch(setRefreshTicketTimeline(true));
            setOpenDefer(false);
          }
        })
        .catch((err) => {
          console.log(err);
        });
    } else {
      CreateSubTicket({
        WorkflowName: "DeferApproval",
        SiteId: defaultSite?.currentSiteId || "",
        SourceTicketId: id,
        FormVariables: [
          {
            formVariableName: "DeferralReason",
            variableType: "String",
            variableValue: data?.reason,
            variableValueInfo: "",
            formVariableLabel: "Deferral Reason",
            formConfig: '{"readOnly":{"default":true,"value":"true"}}',
            orderIndex: 1,
            isDeleted: false,
          },
          {
            formVariableName: "ProposedStart",
            variableType: "date",
            variableValue: data?.startDate,
            variableValueInfo: "",
            formVariableLabel: "Proposed Start Date",
            formConfig: '{"readOnly":{"default":true,"value":"true"}}',
            orderIndex: 2,
            isDeleted: false,
          },
          {
            formVariableName: "ProposedEnd",
            variableType: "date",
            variableValue: data?.endDate,
            variableValueInfo: "",
            formVariableLabel: "Proposed End Date",
            formConfig: '{"readOnly":{"default":true,"value":"true"}}',
            orderIndex: 3,
            isDeleted: false,
          },
          {
            formVariableName: "ReviewApproval",
            variableType: "object",
            variableValue: data?.isApproved,
            variableValueInfo: "",
            formVariableLabel: "Approve/Reject ? *",
            formConfig: '{"readOnly":{"default":true,"value":"true"}}',
            orderIndex: 4,
            isDeleted: false,
          },
        ],
      })
        .then((res: any) => {
          setOpen(false);
          handlePendingApproval(data?.reason);
          showToast(t(res?.data?.message), "success");
        })
        .catch((err) => {
          console.log(err);
          showToast(
            t("Failed to defer ticket", { ns: ["AllTickets"] }),
            "error"
          );
        });
    }
  };

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const validateForm = async (formValuesToValidate?: any) => {
    try {
      const valuesToValidate = formValuesToValidate || localFormValues;
      const validationSchema = buildValidationSchema(valuesToValidate);

      await validationSchema.validate(valuesToValidate, { abortEarly: false });
      dispatch(setFormErrors({}));
      setErrors({});
      return true;
    } catch (yupError: any) {
      const newErrors: Record<string, string> = {};
      if (yupError.inner) {
        yupError.inner.forEach((error: any) => {
          newErrors[error.path] = error.message;
        });
      }
      setErrors(newErrors);

      // Scroll to the first error field - REMOVED per user request
      // setTimeout(() => {
      //   const firstErrorElement = document.querySelector(
      //     ".MuiFormHelperText-root.Mui-error"
      //   );
      //   if (firstErrorElement) {
      //     firstErrorElement.scrollIntoView({
      //       behavior: "smooth",
      //       block: "center",
      //     });
      //   }
      // }, 100);

      return false;
    }
  };

  const CancelTickets = (reason: any) => {
    const payload = {
      reason: reason,
      ticketId: id,
    };

    CanCelTicketsApi(payload)
      .then((_res) => {
        getTicketsList(defaultSite?.defaultSite);
        getWorkflowTaskDetails(id, false);
        dispatch(setRefreshTicketTimeline(true));
        setOpen(false);
      })
      .catch((err) => {
        console.log(err);
      });
  };
  const CreateSPAWN = (reason: string) => {
    CreateSubTicket({
      SiteId: defaultSite?.currentSiteId || "",
      workflowName: "CancelApproval",
      SourceTicketId: id,
      formVariables: [
        {
          id: 0,
          workFlowTaskId: 0,
          formVariableName: "CancelReason",
          variableType: "String",
          variableValue: reason,
          variableValueInfo: "",
          createTime: "",
          isDeleted: false,
          orderIndex: 19,
          formVariableLabel: "CancelReason",
          formConfig: `{\"readOnly\":{\"default\":true,\"value\":\"true\"}}`,
        },
      ],
    })
      .then((res: any) => {
        if (res?.status === 200) {
          getTicketsList(defaultSite?.defaultSite);
        }
        setOpen(false);
        showToast(
          t("TicketcancelledApproval", { ns: ["AllTickets"] }),
          "success"
        );
      })
      .catch((err) => {
        console.log(err);
        showToast(t("Failedtocancelticket", { ns: ["AllTickets"] }), "error");
      });
  };
  const dispatch = useDispatch();
  const breadcrumbs = useMemo(
    () => [
      {
        parent: t("Home", { ns: ["home"] }),
        parentPath: defaultSite?.defaultSite
          ? "/" + defaultSite?.defaultSite + "/home"
          : "/home",
        isActive: true,
        children: [
          {
            value: t("All-Tickets", { ns: ["AllTickets"] }),
            path: `/${defaultSite.defaultSite}/tickets/alltickets`,
            isActive: true,
          },
          {
            value: id ? id : null,
            path: "#",
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language]
  );
  const fetchWorkflowTaskDetails = useCallback(
    (id: any, DataCall?: string) => {
      return GetWorkFlowTaskById(id)
        .then((res: any) => {
          setResolvedTask(res?.data?.resolvedTask);
          if (res?.data && res?.data?.pendingTask) {
            const creator = res?.data?.pendingTask?.creator;
            const formVariables = res?.data?.pendingTask?.workFlowFormVariables;

            const reportedByVariable = formVariables?.find(
              (variable: { formVariableName: string }) =>
                variable.formVariableName === "ReportedBy"
            );
            if (reportedByVariable) {
              reportedByVariable.variableValue = creator;
            }
          }
          const data = res?.data;

          dispatch(setWorkflowTaskData(res?.data));
          if (DataCall === "adduser") {
            const newAssignee = data?.pendingTask?.assignee;
            if (newAssignee) {
              setLocalFormValues((prev: any) => {
                if (!prev) return data;
                const newValues = JSON.parse(JSON.stringify(prev));
                newValues.pendingTask.assignee = newAssignee;
                return newValues;
              });
              setSelectedUser(newAssignee);
              dispatch(setAssignee(newAssignee));
            }
          } else {
            dispatch(setFormData(data));
            setLocalFormValues(data);

            dispatch(setAssignee(data?.pendingTask?.assignee));
            setSelectedUser(data?.pendingTask?.assignee);
            for (const Obj of data?.pendingTask?.workFlowFormVariables) {
              if (Obj?.variableValue?.includes("<option")) {
                // Check if variableValueInfo contains JSON with IsRequired:true

                const parsedInfo = JSON.parse(Obj?.variableValueInfo);

                if (parsedInfo?.DefaultValue) {
                  Obj.variableValueInfo = parsedInfo?.DefaultValue;
                }
              }
            }

            setFormValues(data);
          }
          return data;
        })
        .catch(() => {
          dispatch(setFormData({}));
          setLocalFormValues(null);
          setFormValues(null);
          return null;
        });
    },
    [dispatch]
  );

  const navigateToTicketDetails = useCallback(
    (id: any) => {
      window.open(
        "/" + defaultSite?.defaultSite + URL_TICKET_DETAILS + id,
        "_blank"
      );
    },
    [defaultSite?.defaultSite]
  );

  const getWorkflowTaskDetails = useCallback(
    (id: any, shouldOpenNewTab = false, DataCall?: string) => {
      return fetchWorkflowTaskDetails(id, DataCall).then((data) => {
        if (shouldOpenNewTab && data) {
          navigateToTicketDetails(id);
        }
        setLoader(false);
        return data;
      });
    },
    [fetchWorkflowTaskDetails, navigateToTicketDetails]
  );

  const cleanFileName = (fileName: string) => {
    const lastDotIndex = fileName.lastIndexOf(".");
    const extension = lastDotIndex !== -1 ? fileName.slice(lastDotIndex) : "";
    const nameWithoutExtension =
      lastDotIndex !== -1 ? fileName.slice(0, lastDotIndex) : fileName;

    const cleanedName = nameWithoutExtension
      .replace(/[0-9_]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    return cleanedName + extension;
  };

  const handleDownload = async (
    filePath: string,
    fileName: string,
    fileId: string
  ) => {
    try {
      setDownloadingFiles((prev) => ({ ...prev, [fileId]: true }));

      const formattedUrl = formatDownloadFilePath(filePath);
      const response = await fetch(formattedUrl);

      if (!response.ok) {
        throw new Error("Download failed");
      }

      const blob = await response.blob();
      if (blob.size === 0) {
        throw new Error("Downloaded file is empty");
      }

      const cleanedFileName = cleanFileName(fileName);
      const finalFileName = cleanedFileName || fileName;
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = finalFileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 100);

      showToast(t("Filedownloaded", { ns: ["AllTickets"] }), "success");
    } catch (error) {
      console.error("Error downloading file:", error);
      showToast(t("FailedDownload", { ns: ["AllTickets"] }), "error");
    } finally {
      setDownloadingFiles((prev) => ({ ...prev, [fileId]: false }));
    }
  };

  const getUsersList = (OwnerGroup: any, Assigne: any) => {
    let payload = {
      siteName: defaultSite?.defaultSite,
      userGroup: OwnerGroup,
    };
    GetWorkflowUsers(payload).then((res: any) => {
      if (res?.data?.length > 0) {
        const simplifiedUsers = res?.data.map((user: any) => ({
          ...user,
          id: user.email,
          name: `${user.firstName} ${user.lastName}`,
        }));
        const user = res?.data?.find(
          (u: any) =>
            `${u.firstName} ${u.lastName}`.toLowerCase() ===
            Assigne.toLowerCase()
        );

        setAssignUserPayload({
          ticketId: id ? Number(id) : 0,
          emailid: user?.email,
          ownerGroup: OwnerGroup,
        });
        setUserList(simplifiedUsers);
        setOpenModal(true);
      } else {
        setUserList([]);
        setOpenModal(true);
      }
    });
  };

  //  field Change
  const handleFieldChange = useCallback((path: string, value: string) => {
    setFormValues((prevValues) => {
      const newValues = JSON.parse(JSON.stringify(prevValues));
      const updatedValues = setNestedValue(newValues, path, value);
      return updatedValues;
    });
  }, []);

  const parseVariableInfo = (infoString: string) => {
    try {
      const info = JSON.parse(infoString);
      return {
        IsRequired: false,
        MaxLength: 0,
        IsDisabled: false,
        ...info,
      };
    } catch {
      return {
        IsRequired: false,
        MaxLength: 0,
        IsDisabled: false,
      };
    }
  };

  const Is_Submit_Allowed = () => {
    IsSubmitForm(Number(id))
      .then((res) => {
        setTicketSubmittable(res.data);
      })
      .catch((_err) => {});
  };

  const getTicketsList = (_SiteName: any) => {
    Is_Submit_Allowed();
    GetTicketByID(id).then((res: any) => {
      if (res?.data) {
        setcardDatamain(res?.data);
        dispatch(setCardDatamainState(res?.data));

        dispatch(
          setCardDatamainState({
            ...res?.data,
            createddateandtimebasedonSite: formatDateTime(
              res?.data.createdOn,
              true,
              SiteTimeData
            ),
          })
        );
      } else {
        // NavigatePage(`/${defaultSite?.defaultSite}/tickets/alltickets/`);
      }
    });
  };

  // Add function to handle API calls for suggestions
  const fetchSuggestions = useCallback(
    async (
      url: string,
      keyword: string,
      Param: {
        type: string;
        url: string;
        method: string;
        valueField: string;
        textField: string;
        requestBody?: {
          siteName: string;
          pageNumber: number;
          pageSize: number;
          sortOrder: string;
          sortColumn: string;
          searchQuery: string;
        };
        minChars?: number;
        populatesFields?: Array<{
          sourceProperty: string;
          targetField: string;
        }>;
        formConfig?: any;
      },
      formConfig?: any // Add formConfig as an optional fourth argument
    ) => {
      try {
        setLoading(true);

        // Handle Asset fields with existing values - fetch suggestions to populate dropdown
        if (
          Param.type === "api" &&
          Param.url &&
          Param.url.includes("TicketDropdown/dropdown-ticket")
        ) {
          // Replace dynamic values in URL
          let apiUrl = Param.url;
          apiUrl = apiUrl.replace("{textQuery}", keyword || "");
          apiUrl = apiUrl.replace("{SiteId}", defaultSite?.currentSiteId || "");

          const cleanUrl = apiUrl.replace(/^\/api/, "");

          const response = await GetDataByfieldName({
            processedRequestBody: {},
            RemovedApiURL: cleanUrl,
            method: Param.method,
          });

          if (response?.data) {
            const assets = response.data.map((asset: any) => ({
              ...asset,
              assetId:
                asset[Param.valueField] ||
                asset.Asset ||
                asset.id ||
                asset.ticketId,
              assetName:
                asset[Param.textField] ||
                asset.Asset ||
                asset.description ||
                asset.assetName,
              label:
                asset[Param.textField] ||
                asset.Asset ||
                asset.description ||
                asset.assetName,
              value:
                asset[Param.valueField] ||
                asset.Asset ||
                asset.id ||
                asset.ticketId,
              // Preserve the type field if it exists in the response
              type: asset.type || asset.Type || "Asset",
              clientAssetAlias: asset.clientAssetAlias || "",
              siteAssetAlias: asset.siteAssetAlias || "",
              location: asset.location || "",
              locationDescription: asset.locationDescription || "",
            }));

            setSuggestions(assets);
            return assets;
          }
        }

        // Handle Asset fields without explicit API configuration but with existing values
        if (Param.type === "default" && formConfig) {
          // For Asset fields, we'll use a default API endpoint or mock data
          // You can replace this with your actual Asset API endpoint
          const mockAssetData = [
            {
              id: "1",
              assetId: "1",
              description: "Asset 1",
              assetName: "Asset 1",
              clientAssetAlias: "Client Alias 1",
              siteAssetAlias: "Site Alias 1",
              location: "Location 1",
              locationDescription: "Location Description 1",
              label: "Asset 1",
              value: "1",
            },
            {
              id: "2",
              assetId: "2",
              description: "Asset 2",
              assetName: "Asset 2",
              clientAssetAlias: "Client Alias 2",
              siteAssetAlias: "Site Alias 2",
              location: "Location 2",
              locationDescription: "Location Description 2",
              label: "Asset 2",
              value: "2",
            },
            // Add the existing value if it's not in the mock data
            {
              id: "uhbn",
              assetId: "uhbn",
              description: "Asset uhbn",
              assetName: "Asset uhbn",
              clientAssetAlias: "Client Alias uhbn",
              siteAssetAlias: "Site Alias uhbn",
              location: "Location uhbn",
              locationDescription: "Location Description uhbn",
              label: "Asset uhbn",
              value: "uhbn",
            },
          ];

          // Filter based on keyword if provided
          const filteredAssets = keyword
            ? mockAssetData.filter(
                (asset) =>
                  asset.description
                    .toLowerCase()
                    .includes(keyword.toLowerCase()) ||
                  asset.assetName
                    .toLowerCase()
                    .includes(keyword.toLowerCase()) ||
                  asset.clientAssetAlias
                    .toLowerCase()
                    .includes(keyword.toLowerCase()) ||
                  asset.siteAssetAlias
                    .toLowerCase()
                    .includes(keyword.toLowerCase()) ||
                  asset.location
                    .toLowerCase()
                    .includes(keyword.toLowerCase()) ||
                  asset.assetId.toLowerCase().includes(keyword.toLowerCase())
              )
            : mockAssetData;

          setSuggestions(filteredAssets);
          return filteredAssets;
        }

        // Handle GET requests without requestBody (like your ticket status API)

        if (Param.method === "GET" && !Param.requestBody) {
          // Replace dynamic values in URL
          let apiUrl = Param.url || url;
          apiUrl = apiUrl.replace("{ticketId}", id || "");
          apiUrl = apiUrl.replace("{siteName}", defaultSite?.defaultSite || "");
          apiUrl = apiUrl.replace("{textQuery}", keyword || "");
          apiUrl = apiUrl.replace("{SiteId}", defaultSite.currentSiteId);
          apiUrl = apiUrl.replace("{typeId}", typeIncidentId.toString());

          const cleanUrl = apiUrl.replace(/^\/api/, "");

          const response = await GetDataByfieldName({
            processedRequestBody: {},
            RemovedApiURL: cleanUrl,
            method: Param.method,
          });

          // Handle different response structures
          let items = [];
          if (response?.data) {
            if (Array.isArray(response.data)) {
              items = response.data;
            } else if (typeof response.data === "object") {
              items = [response.data]; // Single object response
            }
          }

          const populatesFields =
            Param.populatesFields || formConfig?.populatesFields || [];
          // Get valueField and textField from dataSource config
          const valueField =
            Param.valueField || formConfig?.dataSource?.valueField || "id";
          const textField =
            Param.textField || formConfig?.dataSource?.textField || "label";

          let options: any[] = [];
          if (populatesFields.length > 0) {
            // Use valueField for value, textField for label
            // Keep sourceProperty for populating other fields
            const { sourceProperty } = populatesFields[0];
            options = items.map((item: any) => ({
              ...item,
              // Use textField for display label
              label:
                item[textField] ||
                item[sourceProperty] ||
                item.label ||
                item.text ||
                "",
              // Use valueField for stored value
              value: item[valueField] || item.value || item.id || "",
              assetId: item.id || item[valueField] || item.value || "",
            }));
          } else {
            options = items.map((item: any) => ({
              ...item,
              // Use textField for display label
              label: item[textField] || item.label || item.text || "",
              // Use valueField for stored value
              value: item[valueField] || item.value || item.id || "",
              assetId: item[valueField] || item.value || item.id || "",
            }));
          }

          setSuggestions(options);
          return options;
        }

        // Handle existing search-based APIs with requestBody (This is for Post API)
        if (Param.requestBody) {
          // Helper: get selected Asset / Asset Group display name
          const getSelectedAssetLabel = (): string => {
            try {
              const vars =
                localFormValues?.pendingTask?.workFlowFormVariables || [];
              const agVar = vars.find(
                (v: any) =>
                  v.formVariableLabel
                    ?.toLowerCase()
                    .includes("asset / asset group") ||
                  v.formVariableName === "Asset"
              );
              if (!agVar) return "";
              // Prefer variableValue (we store the readable label there)
              const label =
                agVar.variableValue || agVar.variableValueInfo || "";
              return typeof label === "string" ? label : String(label ?? "");
            } catch {
              return "";
            }
          };

          // Determine if this request actually needs the selected Asset value
          const needsAsset = Object.values(Param.requestBody || {}).some(
            (val: any) => typeof val === "string" && val.includes("{Asset}")
          );

          const selectedAssetLabel = getSelectedAssetLabel();
          if (needsAsset && String(selectedAssetLabel).trim() === "") {
            setSuggestions([]);
            return [];
          }

          const processedRequestBody = Object.entries(Param.requestBody).reduce(
            (acc, [key, value]) => {
              if (typeof value === "string") {
                let processedValue = value
                  .replace("{keyword}", keyword)
                  .replace("{siteName}", defaultSite?.defaultSite || "")
                  .replace("{currentTicketId}", id || "")
                  .replace("{siteName}", defaultSite?.defaultSite || "")
                  .replace("{searchTerm}", keyword || "")
                  .replace("{siteId}", defaultSite.currentSiteId)
                  .replace("{textQuery}", keyword || "");
                // Only replace {Asset} if present
                if (processedValue.includes("{Asset}")) {
                  processedValue = processedValue.replace(
                    "{Asset}",
                    selectedAssetLabel
                  );
                }
                acc[key] = processedValue;
              } else {
                acc[key] = value;
              }
              return acc;
            },
            {} as any
          );

          const RemovedApiURL = url.replace(/^\/api/, "");
          const response = await GetDataByfieldName({
            processedRequestBody,
            RemovedApiURL,
            method: Param.method,
          });
          // Normalize different response shapes into a single array and map once
          const rawItems =
            (response?.data && (response.data as any).vendorManagement) ||
            (response?.data && (response.data as any).manufacturers) ||
            response?.data ||
            [];
          const items = Array.isArray(rawItems) ? rawItems : [rawItems];

          if (items.length) {
            const assets = items.map((item: any) => {
              const assetId =
                item.ticketId || item.assetId || item.id || item.value || "";
              const name =
                item.name ||
                item.assetName ||
                item.description ||
                item.label ||
                "";
              const label =
                item.name ||
                (item.description && item.ticketId
                  ? `${item.description} (ID: ${item.ticketId})`
                  : item.label || name);
              const value = item.id || item.ticketId || item.value || assetId;

              return {
                ...item,
                label,
                value,
                assetName: item.assetName || name,
                assetId,
                clientAssetAlias: item.clientAssetAlias,
                siteAssetAlias: item.siteAssetAlias,
              };
            });

            setSuggestions(assets);
            return assets;
          }
        }

        setSuggestions([]);
        return [];
      } catch (error) {
        console.error("API Error:", error);
        setSuggestions([]);
        return [];
      } finally {
        setLoading(false);
      }
    },
    [defaultSite?.currentSiteId, typeIncidentId]
  );

  // Modified handleFieldChange to update local state
  const handleLocalFieldChange = useCallback(
    (path: string, value: string) => {
      setLocalFormValues((prev: any) => {
        if (!prev) {
          return null;
        }
        const newValues = setNestedValue(prev, path, value); // Use the returned new object

        return newValues;
      });

      // Clear error for this field if value is provided
      // NA is only valid for object type fields (stored in variableValueInfo)
      // For non-object types, NA should never be set, so don't clear errors for NA in variableValue
      const shouldClearError =
        value &&
        value.trim() !== "" &&
        (value !== "NA" || path.includes("variableValueInfo")); // Only allow NA for variableValueInfo (object types only)

      if (shouldClearError) {
        setErrors((prevErrors) => {
          const newErrors = { ...prevErrors };
          // Clear error for this path
          delete newErrors[path];

          // Also clear error for the corresponding variableValue path if this is variableValueInfo
          if (path.includes("variableValueInfo")) {
            const valuePath = path.replace(
              "variableValueInfo",
              "variableValue"
            );
            delete newErrors[valuePath];
          }
          // Also clear error for the corresponding variableValueInfo path if this is variableValue
          if (
            path.includes("variableValue") &&
            !path.includes("variableValueInfo")
          ) {
            const valueInfoPath = path.replace(
              "variableValue",
              "variableValueInfo"
            );
            delete newErrors[valueInfoPath];
          }

          return newErrors;
        });
      }

      // Also update the main form values (if needed, this might be redundant or cause issues if not carefully managed)
      handleFieldChange(path, value);
    },
    [handleFieldChange]
  );

  // function to handle populating Data
  const handlePopulateFields = (
    selectedOption: any,
    populatesFields: any[],
    variables: FormVariable[]
  ) => {
    if (!populatesFields) return;

    populatesFields.forEach(({ sourceProperty, targetField }) => {
      // Find the target variable
      const targetVariable = variables.find(
        (v) => v.formVariableLabel === targetField
      );
      if (targetVariable) {
        const targetIndex = variables.indexOf(targetVariable);
        const targetPath = `pendingTask.workFlowFormVariables[${targetIndex}].variableValue`;

        // clear the field
        if (!selectedOption) {
          handleFieldChange(targetPath, "");
          handleLocalFieldChange(targetPath, "");
          return;
        }

        // Otherwise set the value from the selected option
        const value = selectedOption[sourceProperty];
        if (value !== undefined) {
          handleFieldChange(targetPath, value.toString());
          handleLocalFieldChange(targetPath, value.toString());
        }
      }
    });
  };
  const parseFormConfig = (formConfigString: string) => {
    try {
      if (!formConfigString || formConfigString == "") return null;
      if (!isValidJSON(formConfigString)) return null;
      const config = JSON.parse(formConfigString);
      return {
        dataSource: config.dataSource || null,
        populatesFields: config.populatesFields || [],
        isDisabled: config.isDisabled || false,
        visibility: config.visibility || null,
        validation: config.validation || null,
        required: config.required || null,
        readOnly: config.readOnly || null, // Add readOnly property
        label: config.label || null, // Add label property
        group: config.group || null, //  parent-child relationships
        defaultValue: config.defaultValue || null, // Add defaultValue property
      };
    } catch (error) {
      console.error("Error parsing formConfig:", error);
      return null;
    }
  };

  const parseSubmitConfig = (formConfigString: string) => {
    try {
      if (!formConfigString || formConfigString.trim() === "") return null;

      const parsed =
        typeof formConfigString === "string"
          ? JSON.parse(formConfigString)
          : formConfigString;

      if (!parsed.submit) return null;

      const submit = parsed.submit;

      return {
        default: typeof submit.default === "boolean" ? submit.default : true,
        conditions: Array.isArray(submit.conditions)
          ? submit.conditions.map((c: any) => ({
              field: c.field || null,
              operator: c.operator || null,
              value: c.value ?? null,
              isEmpty: c.isEmpty ?? null,
            }))
          : [],
      };
    } catch (err) {
      console.error("Error parsing submit config:", err);
      return null;
    }
  };

  // Helper function to get field value from multiple sources (prioritized)
  const getFieldValue = (
    localFormValues: any,
    taskType: string,
    index: number,
    variable: FormVariable,
    latestVariable?: FormVariable
  ): string => {
    const pathInfo = `${taskType}.workFlowFormVariables[${index}].variableValueInfo`;
    const pathValue = `${taskType}.workFlowFormVariables[${index}].variableValue`;

    // For object types, check variableValueInfo first, then variableValue
    if (variable.variableType === "object") {
      let valueInfo =
        getValueFromPath(localFormValues, pathInfo) ||
        latestVariable?.variableValueInfo ||
        variable.variableValueInfo ||
        getValueFromPath(localFormValues, pathValue) ||
        latestVariable?.variableValue ||
        variable.variableValue ||
        "";

      if (valueInfo && typeof valueInfo === "string") {
        try {
          const parsed = JSON.parse(valueInfo);
          // If it's a config object, extract DefaultValue; otherwise use the value
          if (
            parsed.hasOwnProperty("IsRequired") ||
            parsed.hasOwnProperty("MaxLength")
          ) {
            return parsed.DefaultValue || "";
          }
          return valueInfo;
        } catch {
          return valueInfo;
        }
      }
      return valueInfo || "";
    }

    // For Boolean types, normalize to "true"/"false"
    if (variable.variableType === "Boolean") {
      const boolValue =
        getValueFromPath(localFormValues, pathValue) ||
        latestVariable?.variableValue ||
        variable.variableValue;
      return boolValue === "true" || boolValue === true ? "true" : "false";
    }

    // For other types, return variableValue
    return (
      getValueFromPath(localFormValues, pathValue) ||
      latestVariable?.variableValue ||
      variable.variableValue ||
      ""
    );
  };

  // Helper function to evaluate condition
  const evaluateCondition = (
    currentValue: string,
    operator: string,
    conditionValue: any
  ): boolean => {
    const normalize = (val: any) =>
      String(val || "")
        .trim()
        .toLowerCase();
    const current = normalize(currentValue);
    const condition = normalize(conditionValue);

    switch (operator) {
      case "==":
      case "===":
        return current === condition;
      case "!=":
      case "!==":
        return current !== condition;
      case ">":
        return Number(currentValue) > Number(conditionValue);
      case "<":
        return Number(currentValue) < Number(conditionValue);
      case ">=":
        return Number(currentValue) >= Number(conditionValue);
      case "<=":
        return Number(currentValue) <= Number(conditionValue);
      case "contains":
        return current.includes(condition);
      case "in":
        return Array.isArray(conditionValue)
          ? conditionValue.map((v) => normalize(v)).includes(current)
          : false;
      default:
        return false;
    }
  };

  // Helper function to check conditional requirements
  const checkConditionalRequired = (
    formConfig: any,
    variables: FormVariable[],
    localFormValues: any,
    currentFieldPath: string
  ): boolean => {
    if (!formConfig?.required?.conditions?.length) {
      return formConfig?.required?.default || false;
    }

    const taskType = currentFieldPath.includes("pendingTask")
      ? "pendingTask"
      : currentFieldPath.includes("resolvedTask")
      ? "resolvedTask"
      : "pendingTask";

    for (const condition of formConfig.required.conditions) {
      const { field, operator, value } = condition;

      // Find field (case-insensitive)
      let targetIndex = variables.findIndex(
        (v) => v.formVariableName === field
      );
      if (targetIndex === -1) {
        targetIndex = variables.findIndex(
          (v) => v.formVariableName?.toLowerCase() === field?.toLowerCase()
        );
      }

      if (targetIndex === -1) continue;

      const targetVariable = variables[targetIndex];
      const latestVariable =
        localFormValues?.[taskType]?.workFlowFormVariables?.[targetIndex];
      const currentValue = getFieldValue(
        localFormValues,
        taskType,
        targetIndex,
        targetVariable,
        latestVariable
      );

      if (evaluateCondition(currentValue, operator, value)) {
        return true;
      }
    }

    return formConfig.required.default || false;
  };

  const checkConditionalSubmit = (
    submitConfig: any,
    allVariables: any[],
    _currentValues: any,
    _fieldName: string
  ) => {
    if (!submitConfig || !submitConfig.conditions) {
      return { allowed: true, errors: [] };
    }

    const errors: any[] = [];

    for (const condition of submitConfig.conditions) {
      const target = allVariables.find(
        (v) => v.formVariableName === condition.field
      );

      if (!target) {
        errors.push({
          field: condition.field,
          message: `Field "${condition.field}" is missing.`,
        });
        continue;
      }

      const fieldValue = (target.variableValue || "").trim();
      let conditionPassed = true;

      if (condition.isEmpty === "true") {
        conditionPassed = fieldValue === "";
      }

      if (condition.operator === "==" && condition.value !== null) {
        conditionPassed = fieldValue == condition.value;
      }

      if (!conditionPassed) {
        errors.push({
          field: condition.field,
          message:
            condition.message ||
            `Submit is blocked because "${condition.field}" did not meet condition.`,
        });
      }
    }

    return {
      allowed: errors.length === 0,
      errors,
    };
  };

  // Helper function to get value from nested object path
  const getValueFromPath = (obj: any, path: string): any => {
    if (!obj || !path) return undefined;

    const keys = path.replace(/\[(\d+)\]/g, ".$1").split(".");
    let current = obj;

    for (const key of keys) {
      if (current === null || current === undefined) return undefined;
      current = current[key];
    }

    return current;
  };

  // Helper function to check if field should be number type
  const isNumberField = (formConfig: any) => {
    if (!formConfig?.validation?.rules) return false;
    return formConfig.validation.rules.some(
      (rule: any) => rule.type === "number"
    );
  };

  // Helper function to get min value from validation rules
  const getMinValue = (formConfig: any) => {
    if (!formConfig?.validation?.rules) return null;
    const minValueRule = formConfig.validation.rules.find(
      (rule: any) => rule.type === "minValue"
    );
    return minValueRule?.value || null;
  };

  // Helper function to get max value from validation rules
  const getMaxValue = (formConfig: any) => {
    if (!formConfig?.validation?.rules) return null;
    const maxValueRule = formConfig.validation.rules.find(
      (rule: any) => rule.type === "maxValue"
    );
    return maxValueRule?.value || null;
  };

  const buildValidationSchema = (formValuesToValidate?: any) => {
    const valuesToUse = formValuesToValidate || localFormValues;

    const formVariableSchema = Yup.object().shape({
      variableValue: Yup.string()
        .test("required-check", "This field is required", function (value) {
          const variableInfo = parseVariableInfo(this.parent.variableValueInfo);
          const formConfig = parseFormConfig(this.parent.formConfig);

          // Check if field is disabled - skip validation for disabled fields
          const isDisabled = variableInfo.IsDisabled || formConfig?.isDisabled;

          // Check readOnly conditions
          let readOnly = false;
          if (formConfig?.readOnly) {
            readOnly = formConfig.readOnly.default || false;

            // Check readOnly conditions if they exist
            if (
              formConfig.readOnly.conditions &&
              Array.isArray(formConfig.readOnly.conditions)
            ) {
              const variables =
                valuesToUse?.pendingTask?.workFlowFormVariables || [];

              for (const condition of formConfig.readOnly.conditions) {
                const targetVariable = variables.find(
                  (v: any) => v.formVariableName === condition.field
                );

                if (targetVariable) {
                  let fieldValue = targetVariable.variableValue;

                  if (!fieldValue || fieldValue.trim() === "") {
                    const valueInfo = targetVariable.variableValueInfo;
                    if (valueInfo && typeof valueInfo === "string") {
                      try {
                        const parsedInfo = JSON.parse(valueInfo);
                        if (
                          parsedInfo.DefaultValue !== undefined &&
                          !parsedInfo.hasOwnProperty("IsRequired") &&
                          !parsedInfo.hasOwnProperty("MaxLength")
                        ) {
                          fieldValue = parsedInfo.DefaultValue;
                        }
                      } catch {
                        fieldValue = valueInfo;
                      }
                    }
                  }

                  let conditionMet = false;
                  switch (condition.operator) {
                    case "==":
                      conditionMet = fieldValue == condition.value;
                      break;
                    case "!=":
                      conditionMet = fieldValue != condition.value;
                      break;
                    case "isNotEmpty":
                      conditionMet = Boolean(
                        fieldValue &&
                          fieldValue.trim() !== "" &&
                          fieldValue !== "NA"
                      );
                      break;
                    case "isEmpty":
                      conditionMet =
                        !fieldValue ||
                        fieldValue.trim() === "" ||
                        fieldValue === "NA";
                      break;
                  }

                  if (conditionMet) {
                    readOnly = !readOnly;
                    break;
                  }
                }
              }
            }
          }

          // Skip validation if field is disabled or readOnly
          if (isDisabled || readOnly) {
            return true;
          }

          // Skip validation for auto-filled fields that might be disabled
          const autoFilledFields = [
            "Site",
            "RequestorName",
            "RequestorEmail",
            "ReportedBy",
            "CreatedDate",
            "CreatedTime",
            "RequestorPhoneNumber",
          ];

          if (autoFilledFields.includes(this.parent.formVariableName)) {
            // These fields are auto-filled, so skip validation if they have values
            if (value && value.trim() !== "") {
              return true;
            }
          }

          // Check original required flag
          const isOriginallyRequired = variableInfo.IsRequired;

          // Check conditional required
          const isConditionallyRequired = checkConditionalRequired(
            formConfig,
            valuesToUse?.pendingTask?.workFlowFormVariables || [],
            valuesToUse,
            this.path
          );

          // Field is required if either original or conditional requirement is met
          const isRequired = isOriginallyRequired || isConditionallyRequired;

          // For object type (dropdown) fields, check variableValueInfo for the actual selected value
          if (this.parent.variableType === "object") {
            // Get the current value from the form data being validated (most up-to-date)
            let valueInfo = this.parent.variableValueInfo;

            // Try to get the latest value from the form values being validated
            try {
              const pathParts = this.path.split(".");
              if (pathParts.length >= 3) {
                const indexMatch = pathParts[2].match(/\[(\d+)\]/);
                if (indexMatch) {
                  const varIndex = parseInt(indexMatch[1], 10);
                  const taskType = pathParts[0];
                  const currentVar =
                    valuesToUse?.[taskType]?.workFlowFormVariables?.[varIndex];
                  if (currentVar && currentVar.variableValueInfo) {
                    valueInfo = currentVar.variableValueInfo;
                  }
                }
              }
            } catch {
              // Fallback to this.parent value
            }

            let actualSelectedValue: string | null = null;

            // Determine the actual selected value from variableValueInfo
            if (valueInfo && typeof valueInfo === "string") {
              try {
                const parsedInfo = JSON.parse(valueInfo);
                // If it has validation keys, it's a config object, check DefaultValue
                if (
                  parsedInfo.hasOwnProperty("IsRequired") ||
                  parsedInfo.hasOwnProperty("MaxLength")
                ) {
                  actualSelectedValue = parsedInfo.DefaultValue || null;
                } else {
                  actualSelectedValue = parsedInfo;
                }
              } catch {
                actualSelectedValue = valueInfo;
              }
            } else if (valueInfo) {
              actualSelectedValue = String(valueInfo);
            }

            if (actualSelectedValue && actualSelectedValue.trim() !== "") {
              return true;
            }

            // Only fail validation if no value is selected at all
            if (isRequired) {
              return false; // Required field with no value selected
            }

            // Not required and no value - valid
            return true;
          }

          if (isRequired) {
            if (this.parent.variableType === "Boolean") {
              return value === "true";
            }

            return Boolean(value && value.trim() !== "");
          }

          return true;
        })
        .test("number-validation", function (value) {
          if (!value) return true; // Skip validation if no value

          const formConfig = parseFormConfig(this.parent.formConfig);
          if (!formConfig?.validation?.rules) return true;

          // Check if field should be number
          const isNumber = formConfig.validation.rules.some(
            (rule: any) => rule.type === "number"
          );
          if (isNumber) {
            const numValue = Number(value);
            if (isNaN(numValue)) {
              return this.createError({ message: "Must be a valid number" });
            }

            // Check minValue
            const minValueRule = formConfig.validation.rules.find(
              (rule: any) => rule.type === "minValue"
            );
            if (minValueRule && numValue < minValueRule.value) {
              return this.createError({
                message: `Value must be at least ${minValueRule.value}`,
              });
            }

            // Check maxValue
            const maxValueRule = formConfig.validation.rules.find(
              (rule: any) => rule.type === "maxValue"
            );
            if (maxValueRule && numValue > maxValueRule.value) {
              return this.createError({
                message: `Value must be at most ${maxValueRule.value}`,
              });
            }
          }

          return true;
        })
        .test("time-validation", function (value) {
          if (!value) return true; // Skip validation if no value

          // Only validate time fields (check for both "Time" and "Actual Time")
          const fieldName = this.parent.formVariableName;
          if (
            !fieldName.includes("Time") &&
            !fieldName.includes("Actual Time")
          ) {
            return true;
          }

          // Get all variables for date/time validation
          const allVariables =
            valuesToUse?.pendingTask?.workFlowFormVariables || [];
          const restrictions = getDateRestrictions(this.parent, allVariables);

          // Convert value to 24-hour format for comparison
          let timeForComparison = value;
          if (/^\d{1,2}:\d{2}\s*(AM|PM)$/i.test(value)) {
            const [timePart, period] = value.split(/\s+/);
            const [hours, minutes] = timePart.split(":");
            let hour24 = parseInt(hours);

            if (period.toUpperCase() === "PM" && hour24 !== 12) {
              hour24 += 12;
            } else if (period.toUpperCase() === "AM" && hour24 === 12) {
              hour24 = 0;
            }

            timeForComparison = `${hour24
              .toString()
              .padStart(2, "0")}:${minutes}`;
          }

          // Check maxTime restriction (Actual Time should be BEFORE Reported Time)
          if (
            restrictions.maxTime &&
            timeForComparison >= restrictions.maxTime
          ) {
            return this.createError({
              message: `Actual Time must be before Reported Time (${formatTimeWithAMPM(
                restrictions.maxTime
              )})`,
            });
          }

          // Check minTime restriction (Actual Time should be AFTER Reported Time)
          if (
            restrictions.minTime &&
            timeForComparison <= restrictions.minTime
          ) {
            return this.createError({
              message: `Actual Time must be after Reported Time (${formatTimeWithAMPM(
                restrictions.minTime
              )})`,
            });
          }

          return true;
        })
        .test(
          "submit-conditions",
          "This field does not meet submit conditions",
          function (_value) {
            const formConfig = parseSubmitConfig(this.parent.formConfig);

            const allVariables =
              valuesToUse?.pendingTask?.workFlowFormVariables || [];

            const result = checkConditionalSubmit(
              formConfig,
              allVariables,
              valuesToUse,
              this.parent.formVariableName
            );

            if (!result.allowed) {
              dispatch(setFormErrors({ submit: result.errors }));
              return this.createError({
                message: "This field does not meet submit conditions",
              });
            }
            return true;
          }
        ),
    });

    const taskSchema = Yup.object().shape({
      workFlowTasks: Yup.array()
        .of(
          Yup.object().shape({
            workFlowFormVariables: Yup.array()
              .of(formVariableSchema)
              .optional(),
          })
        )
        .optional(),
      workFlowFormVariables: Yup.array().of(formVariableSchema).optional(),
    });

    return Yup.object().shape({
      pendingTask: taskSchema,
      resolvedTask: taskSchema,
    });
  };

  const parseHtmlOptions = (optionsHtml: string) => {
    const options: Array<{ value: string; label: string; selected: boolean }> =
      [];
    const optionRegex =
      /<option\s+value=['"]([^'"]+)['"][^>]*>([^<]+)<\/option>/g;
    let match;

    while ((match = optionRegex.exec(optionsHtml)) !== null) {
      const fullOptionMatch = match[0]; // Get the full option tag
      const isSelected = fullOptionMatch.includes("selected");

      options.push({
        value: match[1],
        label: match[2],
        selected: isSelected,
      });
    }

    return options;
  };

  const CurrentDateANDTime = (
    type: string,
    date?: string,
    siteTimeZone?: string
  ): string => {
    if (type === "Date") {
      if (siteTimeZone) {
        const inputDate = date ? new Date(date) : new Date();
        const formatted = formatDateTime(inputDate, false, siteTimeZone);
        const [day, month, year] = formatted.split("/");
        return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
      }
      return date
        ? dayjs(new Date(date)).format("YYYY-MM-DD")
        : dayjs().format("YYYY-MM-DD");
    }
    if (type === "Time") {
      const inputDate = date ? date : new Date();

      return extractTimeFromDate(inputDate, siteTimeZone);
    }
    return "";
  };

  const formatDate = (
    date: string | Date | null | undefined,
    showTime?: boolean
  ) => {
    return getformattedDateTime({
      date: date,
      showTime: showTime ?? true,
      defaultSite: defaultSite,
    });
  };

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const handleSubmit = async (
    e: React.FormEvent,
    action: "Save" | "Complete"
  ) => {
    e.preventDefault();
    setIsSubmitting(true);
    setLoader(true);

    const approvalField =
      localFormValues?.pendingTask?.workFlowFormVariables?.find(
        (v) => v.formVariableName === "Approval"
      );
    function isJsonObjectString(value: string | undefined) {
      if (typeof value !== "string") return false;

      try {
        const parsed = JSON.parse(value);
        return typeof parsed === "object" && parsed !== null;
      } catch {
        return false;
      }
    }

    const variableValueInfo = approvalField?.variableValueInfo;

    const isApproved =
      variableValueInfo === "Yes" ||
      (typeof variableValueInfo === "object" && variableValueInfo !== null) ||
      isJsonObjectString(variableValueInfo)
        ? "Yes"
        : "No";

    const workflowTasks: any = localFormValues?.resolvedTask?.workFlowTasks;

    if (
      Array.isArray(workflowTasks) &&
      workflowTasks[0]?.workflowName === "AssetApproval" &&
      (isApproved === "Yes" || isApproved === "No")
    ) {
      const rejectionReason =
        localFormValues?.pendingTask?.workFlowFormVariables?.find(
          (v) => v.formVariableName === "Memo"
        );

      const memo = rejectionReason?.variableValue;

      if (isApproved === "No" && memo === "") {
        showToast(
          t("Please enter memo for rejection", { ns: ["AllTickets"] }),
          "error"
        );
        setIsSubmitting(false);
        setLoader(false);
        return;
      }
    }

    let updatedFormValues = localFormValues
      ? JSON.parse(JSON.stringify(localFormValues))
      : null;

    if (updatedFormValues?.pendingTask?.workFlowFormVariables) {
      updatedFormValues.pendingTask.workFlowFormVariables =
        updatedFormValues.pendingTask.workFlowFormVariables.map(
          (variable: any) => {
            if (
              variable.variableType === "object" &&
              variable.variableValueInfo
            ) {
              try {
                const parsed = JSON.parse(variable.variableValueInfo);
                if (parsed.DefaultValue && parsed.DefaultValue !== "") {
                  return {
                    ...variable,
                    variableValueInfo: parsed.DefaultValue,
                  };
                }
              } catch {}
            }
            return variable;
          }
        );
    }

    // Ensure Site, RequestorName, and RequestorEmail values are set in the form values
    if (updatedFormValues?.pendingTask?.workFlowFormVariables) {
      updatedFormValues.pendingTask.workFlowFormVariables.forEach(
        (variable: FormVariable, index: number) => {
          if (!variable) {
            return;
          }
          const variableInfo = parseVariableInfo(variable.variableValueInfo);
          const fieldPath = `pendingTask.workFlowFormVariables[${index}].variableValue`;

          // Handle Site field (always required)
          if (variable.formVariableName === "Site") {
            if (!variable?.variableValue && defaultSite?.defaultSite) {
              variable.variableValue = defaultSite.defaultSite;
            }
          }
          // Handle RequestorName field
          else if (variable.formVariableName === "RequestorName") {
            if (!variable?.variableValue) {
              variable.variableValue = fullName;
            }
          }
          // Handle RequestorEmail field
          else if (variable.formVariableName === "RequestorEmail") {
            if (!variable?.variableValue) {
              variable.variableValue = userEmail;
            }
          }
          // Handle ReportedBy field
          else if (variable.formVariableName === "ReportedBy") {
            if (!variable?.variableValue) {
              variable.variableValue = cardDatamain?.creator;
            }
          }
          // Handle CreatedDate field
          else if (variable.formVariableName === "CreatedDate") {
            if (!variable?.variableValue) {
              variable.variableValue = CurrentDateANDTime(
                "Date",
                cardDatamain?.createdOn
              );
            }
          }
          // Handle CreatedTime field
          else if (variable.formVariableName === "CreatedTime") {
            if (!variable?.variableValue) {
              variable.variableValue = extractTimeFromFormattedString(
                ReportedByDateAndTime
              );
            }
          }
          // Handle RequestorPhoneNumber field
          else if (variable.formVariableName === "RequestorPhoneNumber") {
            if (!variable?.variableValue) {
              variable.variableValue = "";
            }
          }
          // Handle all other fields
          else {
            // Check if field is originally required
            const originalIsRequired = variableInfo.IsRequired || false;

            // Check if field is conditionally required
            const formConfig = parseFormConfig(variable.formConfig);
            const isConditionallyRequired = checkConditionalRequired(
              formConfig,
              updatedFormValues?.pendingTask?.workFlowFormVariables || [],
              updatedFormValues,
              fieldPath
            );

            // Field is required if originally required OR conditionally required
            const isRequired = originalIsRequired || isConditionallyRequired;

            // Check if field is required (originally or conditionally)
            if (!isRequired && variable.variableType === "object") {
              // For non-required fields, set N/A if no value exists AND NA option exists in dropdown
              if (!variable.variableValue || variable?.variableValue === "") {
                // Check if "NA" option exists in the dropdown options
                // variableValue might contain HTML options when empty, or we need to check original formValues
                let optionsHtml = variable?.variableValue || "";
                // If variableValue is empty, try to get options from original formValues
                if (!optionsHtml || !optionsHtml.includes("<option")) {
                  const originalVariable =
                    formValues?.pendingTask?.workFlowFormVariables?.[index];
                  if (
                    originalVariable?.variableValue &&
                    originalVariable.variableValue.includes("<option")
                  ) {
                    optionsHtml = originalVariable.variableValue;
                  }
                }
                const options = parseHtmlOptions(optionsHtml);
                const hasNAOption = options.some(
                  (opt: any) => opt.value === "NA"
                );
                if (hasNAOption) {
                  variable.variableValue = "NA";
                }
              }
            }
            // Handle required Boolean fields - leave empty so validation can catch them
            // Don't initialize with "false" as that would make them invalid for required fields
            // Required fields without values will be caught by validation
          }
        }
      );
    }

    const payload = {
      id: updatedFormValues?.pendingTask.taskId,
      assigneeUserId: selectedUser,
      ticketId: updatedFormValues?.pendingTask.ticketId,
      userId: userEmail,
      action: action,
      workFlowFormVariables:
        updatedFormValues?.pendingTask.workFlowFormVariables,
    };

    try {
      // Only validate for "Complete" (Submit) action, not for "Save"
      let isValid = true;
      if (action === "Complete") {
        isValid = await validateForm(updatedFormValues);

        // Update localFormValues after validation completes
        // Use setTimeout to ensure errors state is updated first
        setTimeout(() => {
          setLocalFormValues(updatedFormValues);
        }, 0);
      } else {
        // For "Save" action, clear any existing errors and just save
        setErrors({});
        setLocalFormValues(updatedFormValues);
      }

      if (isValid) {
        // Function to find form variable by formVariableName
        const findFormVariableByName = (
          workFlowFormVariables: any[],
          formVariableName: string
        ) => {
          if (!workFlowFormVariables || !Array.isArray(workFlowFormVariables)) {
            return null;
          }
          return (
            workFlowFormVariables.find(
              (variable) => variable.formVariableName === formVariableName
            ) || null
          );
        };

        // Reusable function to calculate informTypeValue from formConfig
        const calculateInformTypeValue = (
          workFlowFormVariables: any[],
          informTypeObject: any
        ): string | null => {
          if (!informTypeObject) {
            return null;
          }

          const getFieldValue = (fieldName: string) => {
            const field = findFormVariableByName(
              workFlowFormVariables,
              fieldName
            );

            if (!field) {
              return "";
            }

            // For object type fields (dropdowns), use variableValueInfo which contains the selected value
            // For other types, use variableValue
            let value = "";
            if (field.variableType === "object") {
              // Try to parse variableValueInfo if it's a JSON string, otherwise use it directly
              try {
                const parsed = JSON.parse(field.variableValueInfo || "");
                value =
                  typeof parsed === "string"
                    ? parsed
                    : field.variableValueInfo || "";
              } catch {
                // If not JSON, use variableValueInfo directly
                value = field.variableValueInfo || "";
              }
            } else {
              value = field.variableValue || "";
            }

            return value;
          };

          // Function to evaluate a single check condition
          const evaluateCheck = (check: any) => {
            const fieldValue = getFieldValue(check.field);
            const checkValue = check.value;

            let result = false;
            switch (check.operator) {
              case "==":
                result = String(fieldValue) === String(checkValue);
                break;
              case "!=":
                result = String(fieldValue) !== String(checkValue);
                break;
              case ">":
                result = Number(fieldValue) > Number(checkValue);
                break;
              case "<":
                result = Number(fieldValue) < Number(checkValue);
                break;
              case ">=":
                result = Number(fieldValue) >= Number(checkValue);
                break;
              case "<=":
                result = Number(fieldValue) <= Number(checkValue);
                break;
              default:
                result = false;
            }

            return result;
          };

          // Function to evaluate a condition with checks
          const evaluateCondition = (condition: any) => {
            if (!condition.checks || condition.checks.length === 0) {
              return false;
            }

            const checkResults = condition?.checks?.map((check: any) =>
              evaluateCheck(check)
            );

            // Default to AND if no operator is specified
            const operator = condition?.operator || "AND";

            let conditionResult = false;
            if (operator === "AND") {
              conditionResult = checkResults.every(
                (result: boolean) => result === true
              );
            } else if (operator === "OR") {
              conditionResult = checkResults.some(
                (result: boolean) => result === true
              );
            }

            return conditionResult;
          };

          // Function to get defaultValue from formConfig (handles both simple and conditional)
          const getDefaultValueFromConfig = () => {
            try {
              if (informTypeObject?.formConfig) {
                const formConfig = JSON.parse(informTypeObject.formConfig);

                if (formConfig?.defaultValue) {
                  const defaultValue = formConfig?.defaultValue;

                  // If defaultValue is a simple string, return it
                  if (typeof defaultValue === "string") {
                    return defaultValue;
                  }

                  // If defaultValue is an object with conditions
                  if (
                    typeof defaultValue === "object" &&
                    defaultValue.conditions &&
                    Array.isArray(defaultValue.conditions)
                  ) {
                    // Evaluate each condition - if any condition matches, return its result
                    for (const condition of defaultValue.conditions) {
                      if (evaluateCondition(condition)) {
                        return condition.result;
                      }
                    }

                    // If no condition matches, return the default value (may be empty)
                    const defaultVal = defaultValue.default || "";
                    // Return empty string explicitly, not null, so we know conditions were evaluated
                    return defaultVal === "" ? "" : defaultVal;
                  }
                }
              }
            } catch (error) {
              console.error("Error parsing formConfig:", error);
            }
            // Return null only if formConfig doesn't exist or can't be parsed
            return null;
          };

          // Get informType value
          let informTypeValue = getDefaultValueFromConfig();

          // Only fallback to variableValue if formConfig doesn't exist or couldn't be parsed
          if (informTypeValue === null) {
            informTypeValue = informTypeObject?.variableValue;
          }

          return informTypeValue;
        };

        // Find the InformType object
        const informTypeObject = findFormVariableByName(
          payload.workFlowFormVariables,
          "InformType"
        );

        // Calculate informTypeValue and update payload before submission
        if (informTypeObject !== null) {
          const informTypeValue = calculateInformTypeValue(
            payload.workFlowFormVariables,
            informTypeObject
          );

          // Update the InformType field's variableValue in the payload
          if (informTypeValue && informTypeValue.trim() !== "") {
            // Loop through workFlowFormVariables and update InformType field
            if (
              payload.workFlowFormVariables &&
              Array.isArray(payload.workFlowFormVariables)
            ) {
              payload.workFlowFormVariables = payload.workFlowFormVariables.map(
                (variable: any) => {
                  if (variable.formVariableName === "InformType") {
                    return {
                      ...variable,
                      variableValue: informTypeValue,
                    };
                  }
                  return variable;
                }
              );
            }
          }
        }

        SubmitFormTickets(payload)
          .then((res) => {
            if (res?.status === 201 || res?.status === 200) {
              showToast(
                t(res?.data?.message, { ns: ["AllTickets"] }),
                "success"
              );

              if (action === "Complete") {
                if (informTypeObject !== null) {
                  // Get informType value using the reusable function
                  const informTypeValue = calculateInformTypeValue(
                    payload.workFlowFormVariables,
                    informTypeObject
                  );

                  // Only call PublishToNotification if we have a valid informType value
                  console.log("informTypeValue", informTypeValue);

                  if (informTypeValue && informTypeValue.trim() !== "") {
                    PublishToNotification(
                      {
                        ticketID: payload.ticketId,
                        process: cardDatamainState.workflowName,
                        informType: informTypeValue,
                      },
                      false
                    ).then((_response: any) => {
                      showToast(
                        t("NotificationPublished", { ns: ["AllTickets"] }),
                        SUCCESS
                      );
                    });
                  }
                }
              }
            }
            getWorkflowTaskDetails(id, false);
            getTicketsList(defaultSite?.defaultSite);
            dispatch(setRefreshTicketTimeline(true));
          })
          .catch((err) => {
            console.log(err);
          })
          .finally(() => {
            setIsSubmitting(false);
            setLoader(false);
          });
      } else {
        setIsSubmitting(false);
        setLoader(false);
      }
    } catch (error) {
      console.error("Error during form submission:", error);
      setIsSubmitting(false);
      setLoader(false);
    }
  };

  useEffect(() => {
    const pathParts = location.pathname.split("/");
    const pathSiteName = pathParts[1];
    if (pathSiteName && allSites?.length > 0) {
      const isInList = allSites?.some(
        (site: { name: string }) => site.name === pathSiteName
      );
      if (!isInList) {
        Navigate("/not-found");
      }
    }
  }, [location.pathname, allSites]);

  useEffect(() => {
    if (!localFormValues?.pendingTask?.workFlowFormVariables) return;

    localFormValues.pendingTask.workFlowFormVariables.forEach(
      (variable, index) => {
        const fieldPath = `pendingTask.workFlowFormVariables[${index}].variableValue`;

        if (
          variable.formVariableName === "Site" &&
          !variable?.variableValue &&
          defaultSite?.defaultSite
        ) {
          handleLocalFieldChange(fieldPath, defaultSite.defaultSite);
        }
        if (
          variable.formVariableName === "RequestorName" &&
          !variable?.variableValue &&
          fullName
        ) {
          handleLocalFieldChange(fieldPath, fullName);
        }
        if (
          variable.formVariableName === "RequestorEmail" &&
          !variable?.variableValue &&
          userEmail
        ) {
          handleLocalFieldChange(fieldPath, userEmail);
        }
        if (
          variable.formVariableName === "ReportedBy" &&
          !variable?.variableValue &&
          cardDatamain?.creator
        ) {
          handleLocalFieldChange(fieldPath, userEmail);
        }
        if (
          variable.formVariableName === "CreatedDate" &&
          !variable?.variableValue
        ) {
          handleLocalFieldChange(
            fieldPath,
            CurrentDateANDTime("Date", cardDatamain?.createdOn)
          );
        }
        if (
          variable.formVariableName === "CreatedTime" &&
          !variable?.variableValue &&
          cardDatamainState?.createdOn
        ) {
          handleLocalFieldChange(
            fieldPath,
            extractTimeFromFormattedString(ReportedByDateAndTime)
          );
        }
        if (
          variable.formVariableName === "RequestorPhoneNumber" &&
          !variable?.variableValue
        ) {
          handleLocalFieldChange(fieldPath, "");
        }

        // Handle non-required dropdown fields - set N/A in variableValueInfo if empty
        try {
          const parsed = JSON.parse(variable?.variableValueInfo);
          const originalIsRequired = parsed.IsRequired || false;

          // Check if field is conditionally required
          const formConfig = parseFormConfig(variable?.formConfig);
          const isConditionallyRequired = checkConditionalRequired(
            formConfig,
            localFormValues?.pendingTask?.workFlowFormVariables || [],
            localFormValues,
            fieldPath
          );

          // Field is required if originally required OR conditionally required
          const isRequired = originalIsRequired || isConditionallyRequired;

          if (!isRequired) {
            // NA functionality is only for object type (dropdown) fields
            // Only check if the field is an object type, not just fields with option tags
            const isObjectType = variable?.variableType === "object";

            if (isObjectType) {
              // If no value is selected or value is empty, set N/A in variableValueInfo
              if (
                !variable?.variableValue ||
                variable?.variableValue === "" ||
                (typeof variable?.variableValue === "string" &&
                  variable?.variableValue.includes("<option"))
              ) {
                const infoPath = fieldPath.replace(
                  "variableValue",
                  "variableValueInfo"
                );
                if (parsed.DefaultValue && parsed.DefaultValue !== "") {
                  // Only set variableValueInfo to DefaultValue for dropdowns
                  handleLocalFieldChange(infoPath, parsed.DefaultValue);
                } else {
                  // No DefaultValue, set NA in variableValueInfo only if NA option exists
                  // variableValue should contain HTML options when empty or has <option> tags
                  let optionsHtml = variable?.variableValue || "";
                  // If variableValue doesn't contain options, try to get from original formValues
                  if (!optionsHtml || !optionsHtml.includes("<option")) {
                    const originalVariable =
                      formValues?.pendingTask?.workFlowFormVariables?.find(
                        (v: FormVariable) =>
                          v.formVariableName === variable.formVariableName
                      );
                    if (
                      originalVariable?.variableValue &&
                      originalVariable.variableValue.includes("<option")
                    ) {
                      optionsHtml = originalVariable.variableValue;
                    }
                  }
                  const options = parseHtmlOptions(optionsHtml);
                  const hasNAOption = options.some(
                    (opt: any) => opt.value === "NA"
                  );
                  if (hasNAOption) {
                    handleLocalFieldChange(infoPath, "NA");
                  }
                }
              }
            }
          }
        } catch (error) {
          // If variableValueInfo is not valid JSON, skip this processing
        }

        // Handle required Boolean fields - leave empty so validation can catch them
        // Don't initialize with "false" as that would make them invalid for required fields
      }
    );
    // Only run when these values change
  }, [localFormValues, defaultSite?.defaultSite, fullName, userEmail]);

  const areRequiredFieldsFilled = useCallback(() => {
    const pendingVars = formValues?.pendingTask?.workFlowFormVariables;
    const localPendingVars =
      localFormValues?.pendingTask?.workFlowFormVariables;

    if (!pendingVars || !localPendingVars) return false;

    const isValidDropdownValue = (val: string | undefined) =>
      val && val.trim() !== "" && val !== "NA";

    const tryParseJSON = (jsonString: string) => {
      try {
        return JSON.parse(jsonString);
      } catch {
        return null;
      }
    };

    const results = pendingVars.map((variable, index) => {
      const variableInfo = parseVariableInfo(variable?.variableValueInfo);
      const formConfig = parseFormConfig(variable?.formConfig);
      const isOriginallyRequired = variableInfo?.IsRequired;

      const isConditionallyRequired = checkConditionalRequired(
        formConfig,
        pendingVars,
        localFormValues,
        `pendingTask.workFlowFormVariables[${index}].variableValue`
      );

      const isRequired = isOriginallyRequired || isConditionallyRequired;

      if (!isRequired) {
        return {
          field: variable.formVariableName,
          required: false,
          filled: true,
          reason: "not required",
        };
      }

      const currentVar = localPendingVars[index];
      const value = currentVar?.variableValue;
      const valueDropdown = currentVar?.variableValueInfo;

      // Site fallback
      if (
        variable.formVariableName === "Site" &&
        (!value || value === "") &&
        defaultSite?.defaultSite
      ) {
        return {
          field: variable.formVariableName,
          required: true,
          filled: true,
          reason: "site fallback",
        };
      }

      // Boolean type
      if (variable.variableType === "Boolean") {
        // For required boolean fields, only "true" values are considered valid
        // "false" values are not allowed for required checkboxes
        const isValid = value === "true";
        return {
          field: variable.formVariableName,
          required: true,
          filled: isValid,
          reason: `boolean: ${value} (isValid: ${isValid})`,
        };
      }

      // String type
      if (typeof value === "string") {
        if (value.includes("<option")) {
          const parsedInfo = tryParseJSON(valueDropdown);

          if (variable.variableType === "object") {
            if (!isValidDropdownValue(valueDropdown)) {
              return {
                field: variable.formVariableName,
                required: true,
                filled: false,
                reason: `dropdown empty: "${valueDropdown}"`,
              };
            }

            if (
              parsedInfo?.IsRequired !== undefined ||
              parsedInfo?.MaxLength !== undefined
            ) {
              return {
                field: variable.formVariableName,
                required: true,
                filled: Boolean(parsedInfo?.DefaultValue),
                reason: parsedInfo?.DefaultValue
                  ? `dropdown has default: "${parsedInfo.DefaultValue}"`
                  : `dropdown config JSON: ${valueDropdown}`,
              };
            }

            return {
              field: variable.formVariableName,
              required: true,
              filled: true,
              reason: `dropdown selected: "${valueDropdown}"`,
            };
          } else {
            if (parsedInfo) {
              const filled = !parsedInfo?.IsRequired || parsedInfo.DefaultValue;
              return {
                field: variable.formVariableName,
                required: true,
                filled,
                reason: filled
                  ? "has default value"
                  : "required but no default",
              };
            } else {
              return {
                field: variable.formVariableName,
                required: true,
                filled: isValidDropdownValue(valueDropdown),
                reason: `non-JSON dropdown: "${valueDropdown}"`,
              };
            }
          }
        }

        return {
          field: variable.formVariableName,
          required: true,
          filled: value.trim() !== "",
          reason: `string: "${value}"`,
        };
      }

      // Number
      if (typeof value === "number") {
        return {
          field: variable.formVariableName,
          required: true,
          filled: true,
          reason: `number: ${value}`,
        };
      }

      // Null/undefined
      if (value === null || value === undefined) {
        return {
          field: variable.formVariableName,
          required: true,
          filled: false,
          reason: "null/undefined",
        };
      }

      // Fallback
      return {
        field: variable.formVariableName,
        required: true,
        filled: Boolean(value),
        reason: `other: ${value}`,
      };
    });

    const unfilled = results.filter((r) => r.required && !r.filled);

    return unfilled.length === 0;
  }, [
    formValues,
    defaultSite,
    localFormValues,
    checkConditionalRequired,
    parseVariableInfo,
    parseFormConfig,
  ]);

  useEffect(() => {
    if (initialFormData) {
      setLocalFormValues(initialFormData);
      setFormValues(initialFormData);

      const data = initialFormData?.resolvedTask?.workFlowTasks?.[1];

      const riskTypeObj = data?.workFlowFormVariables?.find(
        (item: any) => item.formVariableName === "RiskType"
      );

      setRiskTypevalue(riskTypeObj?.variableValueInfo ?? null);
    }
  }, [initialFormData]);
  useEffect(() => {
    const status = cardDatamain?.status;

    if (["Pending", "InProgress"].includes(status)) {
      setActiveTab(0);
    } else if (["Resolved", "Cancelled"].includes(status)) {
      setActiveTab(1);
    }
  }, [cardDatamain?.status]);

  useEffect(() => {
    setSectionModified((prev) => ({
      ...prev,
      pendingTask:
        cardDatamain?.status === "Pending" ||
        cardDatamain?.status === "InProgress",
      // resolvedTask: cardDatamain?.status !== "Cancelled"
    }));
  }, [cardDatamain?.status]);

  const handleTaskAttachmentModal = () => {
    setIsAddTaskAttachmentModalOpen(true);
  };

  const handleCloseAddTaskAttachmentModal = () => {
    setIsAddTaskAttachmentModalOpen(false);
  };
  const handleOpenWorkflowModal = () => {
    setIsOpenWorkflowModal(true);
  };
  const handleOpenPlannerTaskModal = () => {
    setIsOpenPlannerTaskModal(true);
  };
  const handleAssignUserModalClose = (wasUserAssigned?: boolean) => {
    if (wasUserAssigned) {
      getWorkflowTaskDetails(id, false, "adduser");
    }
    setOpenModal(false);
  };

  const checkAttechment = (ID: any) => {
    GetTaskAttachments(ID)
      .then((res: any) => {
        setTaskAttachments(res.data);
      })
      .catch((err: any) => {
        console.log(err);
      });
  };

  // Helper function to determine field visibility based on formConfig
  const checkVisibility = (
    formConfig: any,
    variables: FormVariable[]
  ): boolean => {
    if (!formConfig?.visibility) {
      return true;
    }

    let isVisible = formConfig.visibility.default;
    const conditions = formConfig.visibility.conditions || [];

    // If there are conditions, we need to check them
    if (conditions.length > 0) {
      isVisible = false; // Start with false, only show if condition is met

      for (const condition of conditions) {
        const dependentVariable = variables.find(
          (v) => v.formVariableName === condition.field
        );

        if (dependentVariable) {
          let dependentValue: any = null;

          // For dropdowns
          if (dependentVariable.variableType === "object") {
            try {
              // `variableValueInfo` can be a JSON config string or a simple selected value.
              const parsedInfo = JSON.parse(
                dependentVariable.variableValueInfo
              );

              // Check if it's the config object.
              if (
                parsedInfo.IsRequired !== undefined ||
                parsedInfo.MaxLength !== undefined
              ) {
                dependentValue = parsedInfo.DefaultValue || null;
              } else {
                dependentValue = dependentVariable.variableValueInfo;
              }
            } catch (e) {
              dependentValue = dependentVariable.variableValueInfo;
            }
          } else {
            dependentValue = dependentVariable.variableValue;
          }

          let conditionMet = false;

          // Handle isEmpty condition first
          if (condition.hasOwnProperty("isEmpty")) {
            const isEmpty =
              condition.isEmpty === "true" || condition.isEmpty === true;
            const fieldIsEmpty =
              !dependentValue ||
              dependentValue.trim() === "" ||
              dependentValue === "NA";

            if (condition.operator === "!=") {
              // If operator is "!=" and isEmpty is true, then condition is met when field is NOT empty
              conditionMet = isEmpty ? !fieldIsEmpty : fieldIsEmpty;
            } else if (condition.operator === "==") {
              // If operator is "==" and isEmpty is true, then condition is met when field IS empty
              conditionMet = isEmpty ? fieldIsEmpty : !fieldIsEmpty;
            }
          } else {
            // Handle regular value comparisons
            switch (condition.operator) {
              case "==":
                conditionMet = dependentValue == condition.value;
                break;
              case "!=":
                conditionMet = dependentValue != condition.value;
                break;
              case "isNotEmpty":
                conditionMet =
                  dependentValue &&
                  dependentValue.trim() !== "" &&
                  dependentValue !== "NA";
                break;
              case "isEmpty":
                conditionMet =
                  !dependentValue ||
                  dependentValue.trim() === "" ||
                  dependentValue === "NA";
                break;
              // Add more operators here in the future if needed.
            }
          }

          if (conditionMet) {
            isVisible = true;
            break;
          }
        }
      }
    }

    return isVisible;
  };

  // Helper function to get date and time restrictions from validation rules
  const getDateRestrictions = (
    currentVariable: FormVariable,
    allVariables: FormVariable[]
  ) => {
    const restrictions: {
      min: string | null;
      max: string | null;
      minTime: string | null;
      maxTime: string | null;
      isFieldEnabled: boolean;
    } = {
      min: null,
      max: null,
      minTime: null,
      maxTime: null,
      isFieldEnabled: true,
    };

    try {
      // **NEW: Business rules for specific fields**

      // ActualTime validation: must be ≤ ReportedTime
      if (currentVariable.formVariableName === "ActualTime") {
        // Find possible reported time fields (check multiple possible field names)
        const possibleReportedTimeFields = [
          "ReportedTime",
          "CreatedTime",
          "IncidentTime",
          "StartTime",
          "InitialTime",
        ];

        let reportedTimeField = null;

        // Search for any of the possible reported time fields
        for (const fieldName of possibleReportedTimeFields) {
          reportedTimeField = allVariables.find(
            (v: FormVariable) => v.formVariableName === fieldName
          );
          if (reportedTimeField) break;
        }

        // Alternative: Search by label if field name search fails
        if (!reportedTimeField) {
          reportedTimeField = allVariables.find(
            (v: FormVariable) =>
              v.formVariableLabel?.toLowerCase().includes("reported time") ||
              v.formVariableLabel?.toLowerCase().includes("incident time") ||
              v.formVariableLabel?.toLowerCase().includes("start time")
          );
        }

        if (reportedTimeField) {
          // Get the reported time value
          let reportedTimeValue =
            reportedTimeField.variableValue ||
            reportedTimeField.variableValueInfo;
          // Parse variable info if needed
          if (!reportedTimeValue && reportedTimeField.variableValueInfo) {
            try {
              const parsedInfo = JSON.parse(
                reportedTimeField.variableValueInfo
              );
              reportedTimeValue = parsedInfo?.DefaultValue;
            } catch {
              // If parsing fails, use the raw value
              reportedTimeValue = reportedTimeField.variableValueInfo;
            }
          }

          // Validate time format and set as maxTime
          // if (
          //   reportedTimeValue &&
          //   /^\d{2}:\d{2}(:\d{2})?$/.test(reportedTimeValue)
          // ) {
          //   // Convert HH:MM:SS to HH:MM if needed
          //   const formattedTime = reportedTimeValue.slice(0, 5);
          //   restrictions.maxTime = formattedTime;
          // } else if (reportedTimeValue) {
          // }
        }
      }

      // CreatedDate validation: typically should not be in the future
      if (currentVariable.formVariableName === "CreatedDate") {
        // Set max date to today (prevent future dates)
        const today = new Date();
        const todayString = today.toISOString().split("T")[0]; // YYYY-MM-DD format
        restrictions.max = todayString;

        // Optional: Set minimum date (e.g., not older than 1 year)
        const oneYearAgo = new Date();
        oneYearAgo.setFullYear(today.getFullYear() - 1);
        const minDateString = oneYearAgo.toISOString().split("T")[0];
        restrictions.min = minDateString;
      }
      // **END: Business rules**

      // Check if current field has formConfig with validation rules
      if (!currentVariable.formConfig) {
        return restrictions;
      }

      // Parse the formConfig string - handle double-escaped JSON
      let parsedConfig = currentVariable.formConfig;

      // First parse if it's a string
      if (typeof parsedConfig === "string") {
        parsedConfig = JSON.parse(parsedConfig);
      }

      // If the result is still a string, parse again (double-escaped JSON)
      if (typeof parsedConfig === "string") {
        parsedConfig = JSON.parse(parsedConfig);
      }

      const validation = parsedConfig?.validation;
      let minDates: string[] = [];
      let maxDates: string[] = [];
      let minTimes: string[] = [];
      let maxTimes: string[] = [];
      let hasFieldDependency = false;
      let allFieldDependenciesMet = true;

      if (validation?.rules && Array.isArray(validation.rules)) {
        validation.rules.forEach((rule: any) => {
          // Handle conditional validation rules
          if (rule.type === "conditional" && rule.conditions && rule.rules) {
            // Check if all conditions are met
            let conditionsMet = true;

            for (const condition of rule.conditions) {
              const { field, operator, value } = condition;

              // Find the referenced field
              const referenceField = allVariables.find(
                (v: FormVariable) => v.formVariableName === field
              );

              if (referenceField) {
                let fieldValue = referenceField.variableValue;

                // Parse variableValueInfo if needed
                if (!fieldValue || fieldValue.trim() === "") {
                  const valueInfo = referenceField.variableValueInfo;
                  if (valueInfo && typeof valueInfo === "string") {
                    try {
                      const parsedInfo = JSON.parse(valueInfo);
                      if (
                        parsedInfo.DefaultValue !== undefined &&
                        !parsedInfo.hasOwnProperty("IsRequired") &&
                        !parsedInfo.hasOwnProperty("MaxLength")
                      ) {
                        fieldValue = parsedInfo.DefaultValue;
                      }
                    } catch {
                      fieldValue = valueInfo;
                    }
                  }
                }

                // Handle field reference in value
                let compareValue = value;
                if (value && typeof value === "object" && value.field) {
                  const compareField = allVariables.find(
                    (v: FormVariable) => v.formVariableName === value.field
                  );
                  if (compareField) {
                    let compareFieldValue = compareField.variableValue;
                    if (!compareFieldValue || compareFieldValue.trim() === "") {
                      const compareValueInfo = compareField.variableValueInfo;
                      if (
                        compareValueInfo &&
                        typeof compareValueInfo === "string"
                      ) {
                        try {
                          const parsedInfo = JSON.parse(compareValueInfo);
                          if (
                            parsedInfo.DefaultValue !== undefined &&
                            !parsedInfo.hasOwnProperty("IsRequired") &&
                            !parsedInfo.hasOwnProperty("MaxLength")
                          ) {
                            compareFieldValue = parsedInfo.DefaultValue;
                          }
                        } catch {
                          compareFieldValue = compareValueInfo;
                        }
                      }
                    }
                    compareValue = compareFieldValue;
                  }
                }

                // Evaluate condition
                let conditionMet = false;
                switch (operator) {
                  case "==":
                    conditionMet = fieldValue === compareValue;
                    break;
                  case "!=":
                    conditionMet = fieldValue !== compareValue;
                    break;
                  case ">":
                    conditionMet = fieldValue > compareValue;
                    break;
                  case "<":
                    conditionMet = fieldValue < compareValue;
                    break;
                  case ">=":
                    conditionMet = fieldValue >= compareValue;
                    break;
                  case "<=":
                    conditionMet = fieldValue <= compareValue;
                    break;
                  case "contains":
                    conditionMet = Boolean(
                      fieldValue && fieldValue.includes(compareValue)
                    );
                    break;
                }

                if (rule.logic === "and" && !conditionMet) {
                  conditionsMet = false;
                  break;
                } else if (rule.logic === "or" && conditionMet) {
                  conditionsMet = true;
                  break;
                }
              } else {
                conditionsMet = false;
                break;
              }
            }

            // If conditions are met, process the nested rules
            if (conditionsMet) {
              for (const nestedRule of rule.rules) {
                if (
                  nestedRule.type === "minTime" ||
                  nestedRule.type === "maxTime"
                ) {
                  if (nestedRule.value?.field) {
                    const timeField = allVariables.find(
                      (v: FormVariable) =>
                        v.formVariableName === nestedRule.value.field
                    );

                    if (timeField) {
                      let timeValue = timeField.variableValue;
                      if (!timeValue || timeValue.trim() === "") {
                        const timeValueInfo = timeField.variableValueInfo;
                        if (
                          timeValueInfo &&
                          typeof timeValueInfo === "string"
                        ) {
                          try {
                            const parsedInfo = JSON.parse(timeValueInfo);
                            if (
                              parsedInfo.DefaultValue !== undefined &&
                              !parsedInfo.hasOwnProperty("IsRequired") &&
                              !parsedInfo.hasOwnProperty("MaxLength")
                            ) {
                              timeValue = parsedInfo.DefaultValue;
                            }
                          } catch {
                            timeValue = timeValueInfo;
                          }
                        }
                      }

                      if (
                        timeValue &&
                        /^\d{2}:\d{2}(:\d{2})?$/.test(timeValue)
                      ) {
                        const formattedTime = timeValue.slice(0, 5);
                        if (nestedRule.type === "minTime") {
                          minTimes.push(formattedTime);
                        } else if (nestedRule.type === "maxTime") {
                          maxTimes.push(formattedTime);
                        }
                      }
                    }
                  }
                }
              }
            }
          }
          // Handle conditional validation rules with condition
          else if (rule.condition && rule.value) {
            // Check if the condition is met
            const { field, operator, value } = rule.condition;

            // Find the referenced field
            const referenceField = allVariables.find(
              (v: FormVariable) => v.formVariableName === field
            );

            if (referenceField) {
              let fieldValue = referenceField.variableValue;

              // Parse variableValueInfo if needed
              if (!fieldValue || fieldValue.trim() === "") {
                const valueInfo = referenceField.variableValueInfo;
                if (valueInfo && typeof valueInfo === "string") {
                  try {
                    const parsedInfo = JSON.parse(valueInfo);
                    if (
                      parsedInfo.DefaultValue !== undefined &&
                      !parsedInfo.hasOwnProperty("IsRequired") &&
                      !parsedInfo.hasOwnProperty("MaxLength")
                    ) {
                      fieldValue = parsedInfo.DefaultValue;
                    }
                  } catch {
                    fieldValue = valueInfo;
                  }
                }
              }

              // Special handling for date fields - check if it's a date field and get the actual value
              if (
                (!fieldValue || fieldValue.trim() === "") &&
                (referenceField.formVariableName.includes("Date") ||
                  referenceField.formVariableLabel
                    ?.toLowerCase()
                    .includes("date"))
              ) {
                // Try to get the value from localFormValues if available
                if (localFormValues) {
                  const taskType = "pendingTask"; // or determine from context
                  const fieldIndex = allVariables.findIndex(
                    (v) => v === referenceField
                  );
                  if (fieldIndex !== -1) {
                    const fieldPath = `${taskType}.workFlowFormVariables[${fieldIndex}].variableValue`;
                    const localValue = getValueFromPath(
                      localFormValues,
                      fieldPath
                    );
                    if (localValue && localValue.trim() !== "") {
                      fieldValue = localValue;
                    }
                  }
                }

                // If still empty and it's ActualDate, try to get from CreatedDate as fallback
                if (
                  (!fieldValue || fieldValue.trim() === "") &&
                  referenceField.formVariableName === "ActualDate"
                ) {
                  // Find CreatedDate field
                  const createdDateField = allVariables.find(
                    (v: FormVariable) => v.formVariableName === "CreatedDate"
                  );

                  if (createdDateField) {
                    let createdDateValue = createdDateField.variableValue;

                    // Try to get from localFormValues if not available
                    if (!createdDateValue || createdDateValue.trim() === "") {
                      if (localFormValues) {
                        const taskType = "pendingTask";
                        const createdDateIndex = allVariables.findIndex(
                          (v) => v === createdDateField
                        );
                        if (createdDateIndex !== -1) {
                          const createdDatePath = `${taskType}.workFlowFormVariables[${createdDateIndex}].variableValue`;
                          createdDateValue = getValueFromPath(
                            localFormValues,
                            createdDatePath
                          );
                        }
                      }
                    }

                    // If still not found, try to get from cardDatamain
                    if (!createdDateValue || createdDateValue.trim() === "") {
                      createdDateValue = cardDatamain?.createdOn;
                      if (createdDateValue) {
                        // Convert to YYYY-MM-DD format
                        const date = new Date(createdDateValue);
                        if (!isNaN(date.getTime())) {
                          createdDateValue = date.toISOString().split("T")[0];
                        }
                      }
                    }

                    if (createdDateValue && createdDateValue.trim() !== "") {
                      fieldValue = createdDateValue;
                    }
                  }
                }
              }

              // Handle field reference in condition value
              let compareValue = value;
              if (value && typeof value === "object" && value.field) {
                const compareField = allVariables.find(
                  (v: FormVariable) => v.formVariableName === value.field
                );
                if (compareField) {
                  let compareFieldValue = compareField.variableValue;
                  if (!compareFieldValue || compareFieldValue.trim() === "") {
                    const compareValueInfo = compareField.variableValueInfo;
                    if (
                      compareValueInfo &&
                      typeof compareValueInfo === "string"
                    ) {
                      try {
                        const parsedInfo = JSON.parse(compareValueInfo);
                        if (
                          parsedInfo.DefaultValue !== undefined &&
                          !parsedInfo.hasOwnProperty("IsRequired") &&
                          !parsedInfo.hasOwnProperty("MaxLength")
                        ) {
                          compareFieldValue = parsedInfo.DefaultValue;
                        }
                      } catch {
                        compareFieldValue = compareValueInfo;
                      }
                    }
                  }
                  compareValue = compareFieldValue;
                }
              }

              // Evaluate condition
              let conditionMet = false;
              switch (operator) {
                case "==":
                  conditionMet = fieldValue === compareValue;
                  break;
                case "!=":
                  conditionMet = fieldValue !== compareValue;
                  break;
                case ">":
                  conditionMet = fieldValue > compareValue;
                  break;
                case "<":
                  conditionMet = fieldValue < compareValue;
                  break;
                case ">=":
                  conditionMet = fieldValue >= compareValue;
                  break;
                case "<=":
                  conditionMet = fieldValue <= compareValue;
                  break;
                case "contains":
                  conditionMet = Boolean(
                    fieldValue && fieldValue.includes(compareValue)
                  );
                  break;
              }

              // If condition is met, apply the validation rule
              if (conditionMet) {
                // Handle time validation with field reference
                if (rule.type === "maxTime" || rule.type === "minTime") {
                  if (
                    rule.value &&
                    typeof rule.value === "object" &&
                    rule.value.field
                  ) {
                    const timeField = allVariables.find(
                      (v: FormVariable) =>
                        v.formVariableName === rule.value.field
                    );

                    if (timeField) {
                      let timeValue = timeField.variableValue;
                      if (!timeValue || timeValue.trim() === "") {
                        const timeValueInfo = timeField.variableValueInfo;
                        if (
                          timeValueInfo &&
                          typeof timeValueInfo === "string"
                        ) {
                          try {
                            const parsedInfo = JSON.parse(timeValueInfo);
                            if (
                              parsedInfo.DefaultValue !== undefined &&
                              !parsedInfo.hasOwnProperty("IsRequired") &&
                              !parsedInfo.hasOwnProperty("MaxLength")
                            ) {
                              timeValue = parsedInfo.DefaultValue;
                            }
                          } catch {
                            timeValue = timeValueInfo;
                          }
                        }
                      }

                      // Always use cardDatamainState for CreatedTime to ensure consistency
                      if (timeField.formVariableName === "CreatedTime") {
                        timeValue = extractTimeFromFormattedString(
                          ReportedByDateAndTime
                        );
                      }

                      // Check for both 24-hour format (HH:MM) and 12-hour format (H:MM AM/PM)
                      const is24HourFormat = /^\d{2}:\d{2}$/.test(timeValue);
                      const is12HourFormat = /^\d{1,2}:\d{2}\s*(AM|PM)$/i.test(
                        timeValue
                      );

                      if (timeValue && (is24HourFormat || is12HourFormat)) {
                        let formattedTime = timeValue;

                        // Convert 12-hour format to 24-hour format for consistent validation
                        if (is12HourFormat) {
                          const [timePart, period] = timeValue.split(/\s+/);
                          const [hours, minutes] = timePart.split(":");
                          let hour24 = parseInt(hours);

                          if (period.toUpperCase() === "PM" && hour24 !== 12) {
                            hour24 += 12;
                          } else if (
                            period.toUpperCase() === "AM" &&
                            hour24 === 12
                          ) {
                            hour24 = 0;
                          }

                          formattedTime = `${hour24
                            .toString()
                            .padStart(2, "0")}:${minutes}`;
                        }

                        // For maxTime: Actual Time should be BEFORE Reported Time
                        // For minTime: Actual Time should be AFTER Reported Time
                        if (rule.type === "maxTime") {
                          maxTimes.push(formattedTime);
                        } else if (rule.type === "minTime") {
                          minTimes.push(formattedTime);
                        }
                        // Only set hasFieldDependency when condition is met and restriction is applied
                        hasFieldDependency = true;
                      }
                    }
                  }
                }
                // Handle date validation with field reference
                if (rule.type === "maxDate" || rule.type === "minDate") {
                  if (
                    rule.value &&
                    typeof rule.value === "object" &&
                    rule.value.field
                  ) {
                    const dateField = allVariables.find(
                      (v: FormVariable) =>
                        v.formVariableName === rule.value.field
                    );

                    if (dateField) {
                      let dateValue = dateField.variableValue;
                      if (!dateValue || dateValue.trim() === "") {
                        const dateValueInfo = dateField.variableValueInfo;
                        if (
                          dateValueInfo &&
                          typeof dateValueInfo === "string"
                        ) {
                          try {
                            const parsedInfo = JSON.parse(dateValueInfo);
                            if (
                              parsedInfo.DefaultValue !== undefined &&
                              !parsedInfo.hasOwnProperty("IsRequired") &&
                              !parsedInfo.hasOwnProperty("MaxLength")
                            ) {
                              dateValue = parsedInfo.DefaultValue;
                            }
                          } catch {
                            dateValue = dateValueInfo;
                          }
                        }
                      }

                      if (dateValue && /^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
                        if (rule.type === "minDate") {
                          minDates.push(dateValue);
                        } else if (rule.type === "maxDate") {
                          maxDates.push(dateValue);
                        }
                        // Only set hasFieldDependency when condition is met and restriction is applied
                        hasFieldDependency = true;
                      }
                    }
                  }
                }
              } else {
                // Condition not met - NO restrictions should be applied
                // User can select any time freely when ActualDate != CreatedDate
              }
            }
          }
          // Handle regular validation rules
          else if (
            rule.type === "maxDate" ||
            rule.type === "minDate" ||
            rule.type === "maxTime" ||
            rule.type === "minTime" ||
            rule.type === "maxDateTime"
          ) {
            if (rule.value?.system === "currentDate") {
              const currentDate = new Date();

              if (rule.type === "maxDate" || rule.type === "minDate") {
                let dateString;

                if (rule.type === "maxDate") {
                  dateString = currentDate.toISOString().split("T")[0];
                  maxDates.push(dateString);
                } else if (rule.type === "minDate") {
                  if (rule.value?.includeCurrent === false) {
                    const tomorrow = new Date(currentDate);
                    tomorrow.setDate(currentDate.getDate() + 1);
                    dateString = tomorrow.toISOString().split("T")[0];
                  } else {
                    const year = currentDate.getFullYear();
                    const month = String(currentDate.getMonth() + 1).padStart(
                      2,
                      "0"
                    );
                    const day = String(currentDate.getDate()).padStart(2, "0");
                    dateString = `${year}-${month}-${day}`;
                  }
                  minDates.push(dateString);
                }
              }
            }
            // Handle system field references like "CreatedDate"
            else if (rule.value?.system === "CreatedDate") {
              // Get the CreatedDate value from cardDatamain
              const createdDateValue = cardDatamainState?.createdOn;

              if (createdDateValue) {
                let referenceDate: Date;

                // Parse the created date - handle different formats
                if (typeof createdDateValue === "string") {
                  referenceDate = new Date(createdDateValue);
                } else {
                  referenceDate = createdDateValue;
                }

                // Validate the date
                if (!isNaN(referenceDate.getTime())) {
                  let dateString = referenceDate.toISOString().split("T")[0];

                  if (rule.type === "minDate") {
                    // For minDate with CreatedDate, user must select future dates
                    // By default, include the current date unless explicitly set to false
                    if (rule.value?.includeCurrent === false) {
                      // Add one day to make it future-only
                      const futureDate = new Date(referenceDate);
                      futureDate.setDate(referenceDate.getDate() + 1);
                      dateString = futureDate.toISOString().split("T")[0];
                    } else {
                      // Default behavior: allow the same date as created date
                      // This means user can select from the created date onwards
                      dateString = referenceDate.toISOString().split("T")[0];
                    }
                    minDates.push(dateString);
                  } else if (rule.type === "maxDate") {
                    // For maxDate with CreatedDate, user can select up to the created date
                    maxDates.push(dateString);
                  }
                }
              }
            }
            // Handle other system field references
            else if (
              rule.value?.system &&
              typeof rule.value.system === "string"
            ) {
              // Try to find the system field value from various sources
              let systemFieldValue = null;

              // Check if it's a field name that exists in the form variables
              const systemField = allVariables.find(
                (v: FormVariable) => v.formVariableName === rule.value.system
              );

              if (systemField) {
                // Get value from form variable
                systemFieldValue =
                  systemField.variableValue || systemField.variableValueInfo;

                // Parse variableValueInfo if it's JSON
                if (!systemFieldValue && systemField.variableValueInfo) {
                  try {
                    const parsedInfo = JSON.parse(
                      systemField.variableValueInfo
                    );
                    if (parsedInfo.DefaultValue !== undefined) {
                      systemFieldValue = parsedInfo.DefaultValue;
                    }
                  } catch {
                    systemFieldValue = systemField.variableValueInfo;
                  }
                }
              } else {
                // Check common system fields from cardDatamain
                switch (rule.value.system) {
                  case "CreatedDate":
                    systemFieldValue = cardDatamain?.createdOn;
                    break;
                  case "CreatedTime":
                    systemFieldValue = extractTimeFromFormattedString(
                      ReportedByDateAndTime
                    );
                    break;
                  case "ReportedDate":
                    systemFieldValue = cardDatamain?.createdOn;
                    break;
                  case "ReportedTime":
                    systemFieldValue = cardDatamain?.createdOn;
                    break;
                  default:
                    // Try to find in cardDatamain by property name
                    systemFieldValue = cardDatamain?.[rule.value.system];
                    break;
                }
              }

              if (systemFieldValue) {
                let referenceDate: Date;

                // Parse the date value - handle different formats
                if (typeof systemFieldValue === "string") {
                  referenceDate = new Date(systemFieldValue);
                } else if (systemFieldValue instanceof Date) {
                  referenceDate = systemFieldValue;
                } else {
                  referenceDate = new Date(systemFieldValue);
                }

                // Validate the date
                if (!isNaN(referenceDate.getTime())) {
                  let dateString = referenceDate.toISOString().split("T")[0];

                  if (rule.type === "minDate") {
                    // For minDate with system field, user must select future dates
                    if (rule.value?.includeCurrent === false) {
                      // Add one day to make it future-only
                      const futureDate = new Date(referenceDate);
                      futureDate.setDate(referenceDate.getDate() + 1);
                      dateString = futureDate.toISOString().split("T")[0];
                    }
                    minDates.push(dateString);
                  } else if (rule.type === "maxDate") {
                    // For maxDate with system field, user can select up to the reference date
                    maxDates.push(dateString);
                  }
                }
              }
            }

            if (rule.type === "maxTime" || rule.type === "minTime") {
              const currentDate = new Date();
              const currentTime = currentDate.toTimeString().slice(0, 5); // HH:MM format

              if (rule.type === "maxTime") {
                maxTimes.push(currentTime);
              } else if (rule.type === "minTime") {
                minTimes.push(currentTime);
              }
            }

            // Handle maxDateTime rule - enable field only if ALL referenced fields have values
            else if (
              rule.type === "maxDateTime" &&
              (rule.value?.fields || rule.value?.field)
            ) {
              hasFieldDependency = true;
              // Handle both single field and multiple fields
              const referencedFields = rule.value.fields || [rule.value.field];
              let allFieldsHaveValue = true;

              // Check if ALL of the referenced fields have values
              for (const fieldName of referencedFields) {
                const referenceField = allVariables.find(
                  (v: FormVariable) => v.formVariableName === fieldName
                );

                if (referenceField) {
                  // For maxDateTime validation, we only care about the actual user input (variableValue)
                  // not the field configuration (variableValueInfo)
                  let fieldValue = referenceField.variableValue;

                  // Only check variableValueInfo if variableValue is empty and it's not a JSON config
                  if (!fieldValue || fieldValue.trim() === "") {
                    const valueInfo = referenceField.variableValueInfo;
                    if (valueInfo && typeof valueInfo === "string") {
                      try {
                        const parsedInfo = JSON.parse(valueInfo);
                        // Only use DefaultValue if it's not a field configuration object
                        if (
                          parsedInfo.DefaultValue !== undefined &&
                          !parsedInfo.hasOwnProperty("IsRequired") &&
                          !parsedInfo.hasOwnProperty("MaxLength")
                        ) {
                          fieldValue = parsedInfo.DefaultValue;
                        }
                      } catch {
                        // If not JSON, use the raw value
                        fieldValue = valueInfo;
                      }
                    }
                  }

                  const hasValue =
                    fieldValue &&
                    fieldValue.trim() !== "" &&
                    fieldValue !== "NA";

                  if (!hasValue) {
                    allFieldsHaveValue = false;
                    break;
                  }
                } else {
                  // Field not found, consider it as not having value
                  allFieldsHaveValue = false;
                  break;
                }
              }

              // Only enable the field if ALL referenced fields have values
              if (!allFieldsHaveValue) {
                restrictions.isFieldEnabled = false;
              }
            }
            // Handle field-based restrictions
            else if (rule.value?.field || rule.value?.fields) {
              hasFieldDependency = true;
              // Handle both single field and multiple fields
              const referencedFields = rule.value.fields || [rule.value.field];

              // Check if all referenced fields have values (for date/time restrictions)

              for (const fieldName of referencedFields) {
                const referenceField = allVariables.find(
                  (v: FormVariable) => v.formVariableName === fieldName
                );

                if (
                  referenceField?.variableValue &&
                  referenceField.variableValue.trim() !== ""
                ) {
                  const fieldValue = referenceField.variableValue;

                  // Handle date validations
                  if (rule.type === "maxDate" || rule.type === "minDate") {
                    if (/^\d{4}-\d{2}-\d{2}$/.test(fieldValue)) {
                      if (rule.type === "maxDate") {
                        maxDates.push(fieldValue);
                      } else if (rule.type === "minDate") {
                        minDates.push(fieldValue);
                      }
                    }
                  }

                  // Handle time validations
                  if (rule.type === "maxTime" || rule.type === "minTime") {
                    if (/^\d{2}:\d{2}(:\d{2})?$/.test(fieldValue)) {
                      if (rule.type === "maxTime") {
                        maxTimes.push(fieldValue);
                      } else if (rule.type === "minTime") {
                        minTimes.push(fieldValue);
                      }
                    }
                  }
                } else {
                  // Field dependency not met - referenced field has no value
                  allFieldDependenciesMet = false;
                }
              }
            }
          }
        });

        // Apply field dependency logic
        if (hasFieldDependency) {
          // For maxDateTime rules, we already set isFieldEnabled in the rule processing
          // For other field dependencies, check if all are met
          if (!allFieldDependenciesMet) {
            restrictions.isFieldEnabled = false;
          }
        }

        // Calculate most restrictive dates when multiple rules exist (AND logic)
        if (minDates.length > 0) {
          // For min dates, take the latest (most restrictive) date
          restrictions.min = minDates.reduce((latest, current) =>
            current > latest ? current : latest
          );
        }

        if (maxDates.length > 0) {
          // For max dates, take the earliest (most restrictive) date
          restrictions.max = maxDates.reduce((earliest, current) =>
            current < earliest ? current : earliest
          );
        }

        if (minTimes.length > 0) {
          // For min times, take the latest time
          restrictions.minTime = minTimes.reduce((latest, current) =>
            current > latest ? current : latest
          );
        }

        if (maxTimes.length > 0) {
          // For max times, take the earliest time
          // **UPDATED: Combine with ActualTime business rule**
          const configMaxTimes = maxTimes.reduce((earliest, current) =>
            current < earliest ? current : earliest
          );

          // If ActualTime already has a maxTime set from business rule, take the more restrictive one
          if (restrictions.maxTime) {
            restrictions.maxTime =
              configMaxTimes < restrictions.maxTime
                ? configMaxTimes
                : restrictions.maxTime;
          } else {
            restrictions.maxTime = configMaxTimes;
          }
        }
      }
    } catch (error) {
      console.error("Error parsing validation rules:", error);
    }

    return restrictions;
  };

  const isValidJSON = (str: string) => {
    try {
      JSON.parse(str);
      return true;
    } catch (e) {
      return false;
    }
  };

  const EditTicketTitle = (title: string) => {
    const payload = {
      id: id,
      title: title,
    };
    editTicketTitle(payload)
      .then((_res: any) => {
        getTicketsList(defaultSite?.defaultSite);
      })
      .catch((err: Error) => {
        console.log(err);
      });
  };

  const isLoggedInUserInAssignmentList = useCallback(() => {
    if (!userList?.length || !userEmail) return false;
    return userList.some(
      (user: any) => user?.email?.toLowerCase() === userEmail.toLowerCase()
    );
  }, [userList, userEmail]);

  const isActiveTabInRange = (activeTab: number, max: number = 8) =>
    activeTab >= 0 && activeTab <= max;

  const handleAssetDetails = (assetId: number) => {
    if (assetId) {
      redirectToAssetDetails(assetId, defaultSite?.defaultSite);
    }
  };

  const gettaskListData = () => {
    // Get AssetType value from localFormValues

    getTaskList({
      SiteId: defaultSite.currentSiteId,
      // AssetType: "E12 - Diesel Generator - Engine",
      AssetType: assetTypeValue?.assetTypeName,
      textQuery: "",
    })
      .then((res: any) => {
        console.log(res);
        // setIsOpenModaltaskList(true);
        setTasklistData(res.data);
      })
      .catch((err: any) => {
        console.log(err);
      });
  };

  const getAssetListData = (assetGroupCode?: string) => {
    // Use provided assetGroupCode or fallback to Redux state
    const groupCode = assetGroupCode || selectedAssetvalue?.selectedAsset;

    if (!groupCode) {
      showToast(t("Select the Asset group", { ns: ["AllTickets"] }), "info");
      dispatch(setIsOpenAssetListModal(false));
      return;
    }

    // If groupCode is provided but not in Redux state, update Redux state immediately
    if (
      assetGroupCode &&
      (!selectedAssetvalue?.selectedAsset ||
        selectedAssetvalue?.selectedAsset !== assetGroupCode)
    ) {
      dispatch(
        setSelectedAsset({
          selectedAsset: assetGroupCode,
          selectedType: "Asset Group",
        })
      );
    }

    getAssetList({
      SiteId: defaultSite.currentSiteId,
      groupCode: groupCode,
    })
      .then((res: any) => {
        dispatch(setAssetListData(res.data));
        dispatch(setIsOpenAssetListModal(true));
      })
      .catch((_err: any) => {
        showToast(t("Select the Asset group", { ns: ["AllTickets"] }), "info");
        dispatch(setIsOpenAssetListModal(false));
      });
  };
  const extractTimeFromFormattedString = (dateTimeString: string): string => {
    if (!dateTimeString) return "";
    const timePart = dateTimeString.split(", ")[1];
    return timePart || "";
  };

  // Helper function to convert 24-hour format to 12-hour format with AM/PM
  const formatTimeWithAMPM = (time24: string): string => {
    if (!time24 || !/^\d{2}:\d{2}$/.test(time24)) {
      return time24; // Return as-is if not in expected format
    }

    const [hours, minutes] = time24.split(":");
    const hour24 = parseInt(hours, 10);

    let hour12 = hour24;
    let period = "AM";

    if (hour24 === 0) {
      hour12 = 12;
    } else if (hour24 === 12) {
      hour12 = 12;
      period = "PM";
    } else if (hour24 > 12) {
      hour12 = hour24 - 12;
      period = "PM";
    }

    return `${hour12}:${minutes} ${period}`;
  };

  return {
    initialFormData,
    breadcrumbs,
    formValues,
    initialValue,
    cardDatamain,
    openDrop,
    anchorEl,
    openModal,
    selectedUser,
    userList,
    reason,
    suggestions,
    loading,
    sectionModified,
    activeTab,
    errors,
    isSubmitting,
    localFormValues,
    open,
    isAddLogsModalOpen,
    isAddLinksModalOpen,
    isAddTaskAttachmentModalOpen,
    assignUserPayload,
    isOpenWorkflowModal,
    isOpenPlannerTaskModal,
    TicketSubmittable,
    taskAttachments,
    loader,
    siteTimeZone,
    formatDate,
    userEmail,
    riskTypevalue,
    setOpen,
    setIsSubmitting,
    setFormValues,
    setSelectedUser,
    getWorkflowTaskDetails,
    handleClose,
    handleClick,
    setReason,
    handleAssignUserModalClose,
    handleOpenPlannerTaskModal,
    setIsOpenPlannerTaskModal,
    fetchWorkflowTaskDetails,
    getUsersList,
    parseVariableInfo,
    fetchSuggestions,
    handleFieldChange,
    handleTabChange,
    handlePopulateFields,
    buildValidationSchema,
    validateForm,
    parseHtmlOptions,
    checkAttechment,
    handleSubmit,
    parseFormConfig,
    areRequiredFieldsFilled,
    handleConfirm,
    getTicketsList,
    handleLocalFieldChange,
    handleCloseAddLogsModal,
    handleOpenAddLogsModal,
    handleTaskAttachmentModal,
    handleCloseAddTaskAttachmentModal,
    handleOpenWorkflowModal,
    setIsOpenWorkflowModal,
    CancelTickets,
    setLocalFormValues,
    CurrentDateANDTime,
    downloadingFiles,
    handleDownload,
    checkVisibility,
    getDateRestrictions,
    handleCloseAddLinksModal,
    handleOpenAddLinksModal,
    isNumberField,
    getMinValue,
    getMaxValue,
    getUserLocale,
    checkConditionalRequired,
    getValueFromPath,
    isValidJSON,
    EditTicketTitle,
    resolvedTask,
    id,
    defaultSite,
    isLoggedInUserInAssignmentList,
    isActiveTabInRange,
    isOpenModaltaskList,
    isOpenModalassetList,
    // assetList,
    setIsOpenModaltaskList,
    handleAssetDetails,
    gettaskListData,
    tasklistData,
    getAssetListData,
    assetlistData,
    extractTimeFromDate,
    openDefer,
    setOpenDefer,
    handleConfirmDefer,
  };
};

export default TicketsDetailshandlers;
