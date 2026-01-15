import { useCallback, useEffect, useMemo, useState } from "react";

import { useTranslation } from "react-i18next";
import {
  AllTicketsList,
  CanCelTicketsApi,
  formatDownloadFilePath,
  GetDataByfieldName,
  GetTaskAttachments,
  GetWorkFlowTaskById,
  GetWorkflowUsers,
  IsSubmitForm,
  SubmitFormTickets,
} from "../providers/TicketsProvider";
import { setFormData, setRefreshTicketTimeline } from "../redux/TicketsRedux";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import * as Yup from "yup";
import {
  FormData,
  FormVariable,
  SectionModified,
  URL_TICKET_DETAILS,
} from "../constants/TicketsConstants";
import { useMsal } from "@azure/msal-react";
import { showToast } from "../../../components/toast/Toast";

const TicketsDetailshandlers = () => {
  const { accounts } = useMsal();
  const userEmail = useSelector((store: any) => store.appState.userEmail);
  const fullName = accounts[0]?.name || "";
  const [userList, setUserList] = useState<any[]>([]);
  const initialValue = useSelector((store: any) => store.TicketsState);
  const initialFormData: FormData = initialValue?.FormData;
  const [formValues, setFormValues] = useState<FormData | null>(null);
  const [localFormValues, setLocalFormValues] = useState<FormData | null>(null);
  const [downloadingFiles, setDownloadingFiles] = useState<{
    [key: string]: boolean;
  }>({});
  const [reason, setReason] = useState("");
  const { id } = useParams();
  const { t } = useTranslation(["common", "AllTickets"]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const defaultSite = useSelector((store: any) => store.appState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [suggestions, setSuggestions] = useState<Array<any>>([]);
  const [loading, setLoading] = useState(false);
  const [cardDatamain, setcardDatamain] = useState<any>({});
  const [isAddTaskAttachmentModalOpen, setIsAddTaskAttachmentModalOpen] =
    useState<boolean>(false);

  const [sectionModified, setSectionModified] = useState<SectionModified>({
    pendingTask:
      cardDatamain?.status === "Pending" ||
      cardDatamain?.status === "InProgress",
    resolvedTask: true,
    logs: false,
    relations: false,
    costs: false,
  });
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
  const [open, setOpen] = useState(false);

  const [openModal, setOpenModal] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedUser, setSelectedUser] = useState("");
  const [isAddLogsModalOpen, setIsAddLogsModalOpen] = useState(false);
  const [assignUserPayload, setAssignUserPayload] = useState({
    taskid: 0,
    emailid: "",
    ownerGroup: "",
  });
  const [isOpenWorkflowModal, setIsOpenWorkflowModal] = useState(false);
  const [TicketSubmittable, setTicketSubmittable] = useState({
    ticketId: "",
    canSubmit: false,
    message: "",
  });
  const [taskAttachments, setTaskAttachments] = useState<any[]>([]);

  const NavigatePage = useNavigate();

  // Handler for opening the modal
  const handleOpenAddLogsModal = () => {
    setIsAddLogsModalOpen(true);
  };

  // Handler for closing the modal
  const handleCloseAddLogsModal = () => {
    setIsAddLogsModalOpen(false);
  };

  const openDrop = Boolean(anchorEl);
  const handleConfirm = (reason: any) => {
    CancelTickets(reason);
  };
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const validateForm = async () => {
    try {
      const validationSchema = buildValidationSchema();
      await validationSchema.validate(formValues, { abortEarly: false });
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
            value: t("Ticket", { ns: ["AllTickets"] }),
            path: `/${defaultSite.defaultSite}/tickets/alltickets`,
            isActive: true,
          },
          {
            value: t("All-Tickets", { ns: ["AllTickets"] }),
            path: "#",
            isActive: false,
          },
        ],
      },
    ],
    []
  );
  const fetchWorkflowTaskDetails = useCallback(
    (id: any) => {
      return GetWorkFlowTaskById(id)
        .then((res: any) => {
          dispatch(setFormData(res?.data));
          setLocalFormValues(res?.data);
          setFormValues(res?.data);
          setSelectedUser(res?.data?.pendingTask?.assignee);
          return res?.data;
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
    (id: any, shouldOpenNewTab = false) => {
      return fetchWorkflowTaskDetails(id).then((data) => {
        if (shouldOpenNewTab && data) {
          navigateToTicketDetails(id);
        }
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

      showToast("File downloaded successfully", "success");
    } catch (error) {
      console.error("Error downloading file:", error);
      showToast("Failed to download file", "error");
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
          taskid: localFormValues?.pendingTask.taskId,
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
      const keys = path.split(".");
      let current: any = newValues;

      const sectionMatch = path.match(/^([^.\[]+)/);
      if (sectionMatch && sectionMatch[1]) {
        const sectionName = sectionMatch[1] as keyof SectionModified;
        setSectionModified((prev) => ({
          ...prev,
          [sectionName]: true,
        }));
      }

      for (let i = 0; i < keys.length - 1; i++) {
        const key = keys[i];
        const arrayMatch = key.match(/\[(\d+)\]/);
        if (arrayMatch) {
          const arrayIndex = parseInt(arrayMatch[1]);
          const arrayKey = key.split("[")[0];
          current = current[arrayKey][arrayIndex];
        } else {
          current = current[key];
        }
      }

      const lastKey = keys[keys.length - 1];
      current[lastKey] = value;
      return newValues;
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
  const getTicketsList = (SiteName: any) => {
    let payload = {
      siteName: defaultSite?.defaultSite || SiteName,
      pageNumber: 1,
      pageSize: 10,
      sortOrder: "",
      sortColumn: "",
      searchQuery: id,
    };
    Is_Submit_Allowed();
    AllTicketsList(payload).then((res: any) => {
      if (res?.data.allTickets) {
        setcardDatamain(res?.data.allTickets[0]);
      } else {
        NavigatePage(`/${defaultSite?.defaultSite}/tickets/alltickets/`);
      }
    });
  };

  // Add function to handle API calls for suggestions
  const fetchSuggestions = async (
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
    }
  ) => {
    try {
      setLoading(true);

      // Handle GET requests without requestBody (like your ticket status API)
      if (Param.method === "GET" && !Param.requestBody) {
        // Replace dynamic values in URL
        let apiUrl = Param.url || url;
        apiUrl = apiUrl.replace("{ticketId}", id || "");
        apiUrl = apiUrl.replace("{siteName}", defaultSite?.defaultSite || "");

        const cleanUrl = apiUrl.replace(/^\/api/, "");

        const response = await GetDataByfieldName({
          processedRequestBody: {},
          RemovedApiURL: cleanUrl,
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

        // Map to dropdown options
        const options = items.map((item: any) => ({
          ...item,
          label: item[Param.textField] || item.label || "",
          value: item[Param.valueField] || item.value || "",
          assetId: item[Param.valueField] || item.value || "",
          assetName: item[Param.textField] || item.label || "",
        }));

        setSuggestions(options);
        return options;
      }

      // Handle existing search-based APIs with requestBody
      if (Param.requestBody) {
        const processedRequestBody = Object.entries(Param.requestBody).reduce(
          (acc, [key, value]) => {
            if (typeof value === "string") {
              let processedValue = value
                .replace("{keyword}", keyword)
                .replace("{siteName}", defaultSite?.defaultSite || "");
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
        });

        if (response?.data?.assets && Array.isArray(response.data.assets)) {
          const assets = response.data.assets.map((asset: any) => ({
            ...asset,
            label: asset[Param.textField] || "",
            value: asset[Param.valueField] || "",
          }));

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
  };

  // Modified handleFieldChange to update local state
  const handleLocalFieldChange = useCallback(
    (path: string, value: string) => {
      setLocalFormValues((prev: any) => {
        const newValues = JSON.parse(JSON.stringify(prev));
        const keys = path.split(".");
        let current: any = newValues;

        for (let i = 0; i < keys.length - 1; i++) {
          const key = keys[i];
          const arrayMatch = key.match(/\[(\d+)\]/);
          if (arrayMatch) {
            const arrayIndex = parseInt(arrayMatch[1]);
            const arrayKey = key.split("[")[0];
            current = current[arrayKey][arrayIndex];
          } else {
            current = current[key];
          }
        }

        const lastKey = keys[keys.length - 1];
        current[lastKey] = value;
        return newValues;
      });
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
          return;
        }

        // Otherwise set the value from the selected option
        const value = selectedOption[sourceProperty];
        if (value !== undefined) {
          handleFieldChange(targetPath, value.toString());
        }
      }
    });
  };
  const buildValidationSchema = () => {
    const formVariableSchema = Yup.object().shape({
      variableValue: Yup.string().test(
        "required-check",
        "This field is required",
        function (value) {
          const variableInfo = parseVariableInfo(this.parent.variableValueInfo);
          if (variableInfo.IsRequired) {
            return Boolean(value);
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
  const CurrentDateANDTime = (type: string): string => {
    if (type === "Date") {
      return new Date().toISOString().split("T")[0];
    }
    if (type === "Time") {
      const now = new Date();
      const hours = now.getHours().toString().padStart(2, "0");
      const minutes = now.getMinutes().toString().padStart(2, "0");
      return `${hours}:${minutes}`;
    }
    return "";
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

    // Ensure Site, RequestorName, and RequestorEmail values are set in the form values
    if (localFormValues?.pendingTask?.workFlowFormVariables) {
      const updatedFormValues = JSON.parse(JSON.stringify(localFormValues));

      // Process each form variable
      updatedFormValues.pendingTask.workFlowFormVariables.forEach(
        (variable: FormVariable) => {
          const variableInfo = parseVariableInfo(variable.variableValueInfo);

          // Handle Site field (always required)
          if (variable.formVariableName === "Site") {
            if (!variable.variableValue && defaultSite?.defaultSite) {
              variable.variableValue = defaultSite.defaultSite;
            }
          }
          // Handle RequestorName field
          else if (variable.formVariableName === "RequestorName") {
            if (!variable.variableValue) {
              variable.variableValue = fullName;
            }
          }
          // Handle RequestorEmail field
          else if (variable.formVariableName === "RequestorEmail") {
            if (!variable.variableValue) {
              variable.variableValue = userEmail;
            }
          }
          // Handle ReportedBy field
          else if (variable.formVariableName === "ReportedBy") {
            if (!variable.variableValue) {
              variable.variableValue = userEmail;
            }
          }
          // Handle CreatedDate field
          else if (variable.formVariableName === "CreatedDate") {
            if (!variable.variableValue) {
              variable.variableValue = CurrentDateANDTime("Date");
            }
          }
          // Handle CreatedTime field
          else if (variable.formVariableName === "CreatedTime") {
            if (!variable.variableValue) {
              variable.variableValue = CurrentDateANDTime("Time");
            }
          }
          // Handle RequestorPhoneNumber field
          else if (variable.formVariableName === "RequestorPhoneNumber") {
            if (!variable.variableValue) {
              variable.variableValue = "";
            }
          }
          // Handle all other fields
          else {
            // Check if field is required
            if (!variableInfo.IsRequired) {
              // For non-required fields, set N/A if no value exists
              if (!variable.variableValue || variable.variableValue === "") {
                variable.variableValue = "N/A";
              }
            }
            // Required fields without values will be caught by validation
          }
        }
      );

      setLocalFormValues(updatedFormValues);
    }

    const payload = {
      id: localFormValues?.pendingTask.taskId,
      assigneeUserId: selectedUser,
      ticketId: localFormValues?.pendingTask.ticketId,
      userId: userEmail,
      action: action,
      workFlowFormVariables: localFormValues?.pendingTask.workFlowFormVariables,
    };

    try {
      const isValid = await validateForm();
      if (isValid) {
        SubmitFormTickets(payload)
          .then((_res) => {
            getWorkflowTaskDetails(id, false);
            getTicketsList(defaultSite?.defaultSite);
            dispatch(setRefreshTicketTimeline(true));
          })
          .catch((err) => {
            console.log(err);
          });
      } else {
        console.log("Form validation failed", errors);
      }
    } catch (error) {
      console.error("Error during form submission:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const parseFormConfig = (formConfigString: string) => {
    try {
      if (!formConfigString) return null;
      const config = JSON.parse(formConfigString);
      return {
        dataSource: config.dataSource || null,
        populatesFields: config.populatesFields || [],
        isDisabled: config.isDisabled || false,
      };
    } catch (error) {
      console.error("Error parsing formConfig:", error);
      return null;
    }
  };

  useEffect(() => {
    if (!localFormValues?.pendingTask?.workFlowFormVariables) return;

    localFormValues.pendingTask.workFlowFormVariables.forEach(
      (variable, index) => {
        const fieldPath = `pendingTask.workFlowFormVariables[${index}].variableValue`;

        if (
          variable.formVariableName === "Site" &&
          !variable.variableValue &&
          defaultSite?.defaultSite
        ) {
          handleLocalFieldChange(fieldPath, defaultSite.defaultSite);
        }
        if (
          variable.formVariableName === "RequestorName" &&
          !variable.variableValue &&
          fullName
        ) {
          handleLocalFieldChange(fieldPath, fullName);
        }
        if (
          variable.formVariableName === "RequestorEmail" &&
          !variable.variableValue &&
          userEmail
        ) {
          handleLocalFieldChange(fieldPath, userEmail);
        }
        if (
          variable.formVariableName === "ReportedBy" &&
          !variable.variableValue &&
          userEmail
        ) {
          handleLocalFieldChange(fieldPath, userEmail);
        }
        if (
          variable.formVariableName === "CreatedDate" &&
          !variable.variableValue
        ) {
          handleLocalFieldChange(fieldPath, CurrentDateANDTime("Date"));
        }
        if (
          variable.formVariableName === "CreatedTime" &&
          !variable.variableValue
        ) {
          handleLocalFieldChange(fieldPath, CurrentDateANDTime("Time"));
        }
        if (
          variable.formVariableName === "RequestorPhoneNumber" &&
          !variable.variableValue
        ) {
          handleLocalFieldChange(fieldPath, "");
        }
      }
    );
    // Only run when these values change
  }, [localFormValues, defaultSite?.defaultSite, fullName, userEmail]);

  const areRequiredFieldsFilled = useCallback(() => {
    if (!formValues?.pendingTask?.workFlowFormVariables) return false;

    return formValues.pendingTask.workFlowFormVariables.every((variable) => {
      const variableInfo = parseVariableInfo(variable.variableValueInfo);

      if (!variableInfo?.IsRequired) return true;

      const value = variable.variableValue;

      // Site fallback
      if (
        variable.formVariableName === "Site" &&
        (!value || value === "") &&
        defaultSite?.defaultSite
      ) {
        return true;
      }

      if (typeof value === "string") {
        // HTML string used as placeholder? (invalid)
        if (value.includes("<option")) return false;
        return value.trim() !== "";
      }

      // Number is fine
      if (typeof value === "number") return true;

      // If null or undefined
      if (value === null || value === undefined) return false;

      // For other types, fallback to truthy check
      return Boolean(value);
    });
  }, [formValues, defaultSite]);

  useEffect(() => {
    if (initialFormData) {
      setLocalFormValues(initialFormData);
      setFormValues(initialFormData);
    }
  }, [initialFormData]);
  useEffect(() => {
    if (
      cardDatamain?.status === "Pending" ||
      cardDatamain?.status === "InProgress"
    ) {
      setActiveTab(0);
    } else if (
      cardDatamain?.status === "Resolved" ||
      cardDatamain?.status === "Cancelled"
    ) {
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
  const handleAssignUserModalClose = () => {
    // getWorkflowTaskDetails(id);
    // getTicketsList();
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
    isAddTaskAttachmentModalOpen,
    assignUserPayload,
    isOpenWorkflowModal,
    TicketSubmittable,
    taskAttachments,
    setOpen,
    setIsSubmitting,
    setFormValues,
    setSelectedUser,
    getWorkflowTaskDetails,
    handleClose,
    handleClick,
    setReason,
    handleAssignUserModalClose,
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
  };
};

export default TicketsDetailshandlers;
