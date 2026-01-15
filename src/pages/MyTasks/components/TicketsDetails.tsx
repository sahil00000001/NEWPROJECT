import {
  Box,
  Typography,
  Button,
  Grid,
  Paper,
  Stack,
  // Link,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText,
  FormControlLabel,
  Checkbox,
  TextField,
  Autocomplete,
  CircularProgress,
  // Tooltip,
  IconButton,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Card,
  // CardContent,
  Divider,
  // Chip,
  // Divider,
  Drawer,
} from "@mui/material";
import { List, ListItem, ListItemText } from "@mui/material";
import { palette } from "../../../theme/palette";
import { useThemeContext } from "../../../theme/ThemeProvider";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
// import VisibilityIcon from "@mui/icons-material/Visibility";
// import EditIcon from "@mui/icons-material/Edit";

import TicketsDetailshandlers from "../handlers/TicketsDetailshandlers";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
// import AccessTimeIcon from "@mui/icons-material/AccessTime";
// import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
// import DescriptionIcon from "@mui/icons-material/Description";
// import GroupIcon from "@mui/icons-material/Group";
// import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
// import AppsIcon from "@mui/icons-material/Apps";
import { useParams } from "react-router-dom";
import { useCallback, useEffect, useState, useMemo, memo } from "react";
import { FormData, FormVariable } from "../constants/TicketsConstants";

import CancelTicketModal from "./CancelTicketModal";
import { FormattedDateTimeGrid } from "../../../components/DateDropDown/DateDropDown";
import AssignUserModal from "./AssingUserModal";
import { ChipGenarater } from "./TicketSystem";
import ClearIcon from "@mui/icons-material/Clear";
import Log from "./Log";
import AddLogsModal from "./AddLogsModal";
import TaskAttachments from "./TaskAttachments";
import AddTaskAttachmentModal from "./AddTaskAttachmentModal";
import ContentViewer from "./ContentViewer";
import { useSelector } from "react-redux";

import EditIcon from "@mui/icons-material/Edit";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import { useMsal } from "@azure/msal-react";
import ActivityTimeline from "./ActivityTimeline";
import AssignmentIcon from "@mui/icons-material/Assignment";
import AttachmentIcon from "@mui/icons-material/Attachment";
// import CloseIcon from "@mui/icons-material/Close";
// import BpmnFileView from "../../workflow/components/BpmnFileView";
import ActivityStats from "./ActivityStats";
import BpmnPopUp from "../../newTicket/components/BpmnPopUp";
import DownloadIcon from "@mui/icons-material/Download";

const AutocompleteField = memo(
  ({
    variable,
    fieldPath,
    variables,
    formConfig,
    isRequired,
    // isDisabled,
    hasError,
    errorText,
    suggestions,
    loading,
    onFieldChange,
    onPopulateFields,
    onFetchSuggestions,
  }: {
    variable: FormVariable;
    fieldPath: string;
    variables: FormVariable[];
    formConfig: any;
    isRequired: boolean;
    isDisabled: boolean;
    hasError: boolean;
    errorText: string;
    suggestions: any[];
    loading: boolean;
    onFieldChange: (path: string, value: string) => void;
    onPopulateFields: (
      option: any,
      populatesFields: any[],
      variables: FormVariable[]
    ) => void;
    onFetchSuggestions: (
      url: string,
      keyword: string,
      Param: {
        type: string;
        url: string;
        method: string;
        valueField: string;
        textField: string;
        requestBody: {
          siteName: string;
          pageNumber: number;
          pageSize: number;
          sortOrder: string;
          sortColumn: string;
          searchQuery: string;
        };
        minChars: number;
      }
    ) => Promise<void>;
  }) => {
    const [inputValue, setInputValue] = useState("");
    const [isClearing, setIsClearing] = useState(false);
    const [localValue, setLocalValue] = useState<any>(null);

    const currentValue = useMemo(() => {
      if (isClearing) return null;

      // Use localValue if available, otherwise find from suggestions
      if (localValue) return localValue;

      if (!variable?.variableValue) return null;

      return (
        suggestions.find(
          (option) =>
            option.assetId?.toString() === variable?.variableValue?.toString()
        ) || null
      );
    }, [variable?.variableValue, suggestions, isClearing, localValue]);

    const handleChange = useCallback(
      (_: any, newValue: any) => {
        // Clear the value and input
        if (!newValue) {
          setIsClearing(true);
          setLocalValue(null);
          setInputValue("");
          onFieldChange(fieldPath, "");

          // Clear related fields
          if (formConfig.populatesFields) {
            onPopulateFields(null, formConfig.populatesFields, variables);
          }

          setTimeout(() => {
            setIsClearing(false);
          }, 100);
          return;
        }

        // Set new value
        const newValueId = newValue.assetId?.toString() || "";
        setLocalValue(newValue);
        setInputValue(newValue.assetName || "");
        onFieldChange(fieldPath, newValueId);

        // Handle populating other fields
        if (formConfig.populatesFields) {
          onPopulateFields(newValue, formConfig.populatesFields, variables);
        }
      },
      [
        fieldPath,
        formConfig.populatesFields,
        variables,
        onFieldChange,
        onPopulateFields,
      ]
    );

    const handleInputChange = useCallback(
      (_: any, newInputValue: string) => {
        setInputValue(newInputValue);

        // If input is cleared (empty or just spaces), clear the selection and related fields
        if (!newInputValue || newInputValue.trim() === "") {
          setIsClearing(true);
          onFieldChange(fieldPath, ""); // Clear the main field

          // Clear related fields
          if (formConfig.populatesFields) {
            onPopulateFields(null, formConfig.populatesFields, variables);
          }

          setTimeout(() => {
            setIsClearing(false);
          }, 100);
          return;
        }

        // Make API call for suggestions if enough characters
        if (
          newInputValue &&
          newInputValue.length >= (formConfig.dataSource.minChars || 2)
        ) {
          onFetchSuggestions(
            formConfig.dataSource.url || "",
            inputValue,
            formConfig.dataSource
          );
        }
      },
      [
        fieldPath,
        formConfig.dataSource,
        formConfig.populatesFields,
        variables,
        onFieldChange,
        onPopulateFields,
        onFetchSuggestions,
      ]
    );

    const getOptionLabel = useCallback((option: any) => {
      if (!option) return "";
      return option?.assetName || option?.label || "";
    }, []);

    const isOptionEqualToValue = useCallback((option: any, value: any) => {
      if (!option || !value) return false;
      const optionId = option.assetId?.toString();
      const valueId =
        typeof value === "object"
          ? value.assetId?.toString()
          : value?.toString();
      return optionId === valueId;
    }, []);

    // Reset isClearing when component unmounts
    useEffect(() => {
      return () => {
        setIsClearing(false);
        setLocalValue(null);
      };
    }, []);

    // Add this useEffect right after the existing one in AutocompleteField
    useEffect(() => {
      // Load API options immediately for API-based fields
      if (
        formConfig?.dataSource?.type === "api" &&
        suggestions.length === 0 &&
        !loading
      ) {
        console.log(
          "Loading API options immediately for field:",
          variable.formVariableName
        );
        console.log("API URL:", formConfig.dataSource.url);

        // Call API immediately with empty keyword for initial load
        onFetchSuggestions(
          formConfig.dataSource.url || "",
          "", // Empty keyword since we want to load all options initially
          formConfig.dataSource
        );
      }
    }, [
      formConfig,
      suggestions.length,
      loading,
      onFetchSuggestions,
      variable.formVariableName,
    ]);

    // Auto-populate with first option when suggestions are loaded
    useEffect(() => {
      if (
        suggestions.length > 0 &&
        suggestions[0] && // Ensure first option exists and is valid
        suggestions[0].assetId && // Ensure it has a valid assetId
        !variable?.variableValue &&
        !localValue &&
        formConfig?.dataSource?.type === "api"
      ) {
        const firstOption = suggestions[0];
        console.log("Auto-selecting first option:", firstOption);

        // Auto-select the first option
        const newValueId = firstOption.assetId?.toString() || "";
        setLocalValue(firstOption);
        setInputValue(firstOption.assetName || "");
        onFieldChange(fieldPath, newValueId);

        // Handle populating other fields if needed
        if (formConfig.populatesFields) {
          onPopulateFields(firstOption, formConfig.populatesFields, variables);
        }
      } else if (suggestions.length === 0) {
        // Explicitly keep dropdown blank when no data
        console.log(
          "No suggestions available, keeping dropdown blank for field:",
          variable.formVariableName
        );
      }
    }, [
      suggestions,
      variable?.variableValue,
      localValue,
      formConfig,
      fieldPath,
      onFieldChange,
      onPopulateFields,
      variables,
    ]);

    return (
      <Autocomplete
        key={`${fieldPath}-${variable?.variableValue || "empty"}`}
        fullWidth
        options={suggestions}
        loading={loading}
        disabled={true}
        getOptionLabel={getOptionLabel}
        value={currentValue}
        inputValue={inputValue}
        isOptionEqualToValue={isOptionEqualToValue}
        onChange={handleChange}
        onInputChange={handleInputChange}
        clearOnBlur={false}
        clearOnEscape
        blurOnSelect
        forcePopupIcon
        openOnFocus
        sx={{
          height: "40px",
        }}
        // Add these props to improve clearing behavior
        clearText="Clear"
        clearIcon={<ClearIcon />}
        renderInput={(params) => (
          <TextField
            {...params}
            label={variable.formVariableLabel.replace(/\*$/, "")}
            required={isRequired}
            error={hasError}
            helperText={errorText}
            size="small"
            margin="normal"
            InputProps={{
              ...params.InputProps,
              endAdornment: (
                <>
                  {loading && <CircularProgress color="inherit" size={20} />}
                  {params.InputProps.endAdornment}
                </>
              ),
            }}
          />
        )}
        renderOption={(props, option) => (
          <li {...props}>
            <div>
              <div style={{ fontWeight: 500 }}>{option.assetName}</div>
              <div style={{ fontSize: "0.8em", color: "#666" }}>
                {option.location || ""}{" "}
                {option.assetType ? `- ${option.assetType}` : ""}
              </div>
            </div>
          </li>
        )}
        noOptionsText="No assets found"
        loadingText="Loading assets..."
      />
    );
  },
  (prevProps, nextProps) => {
    // Only re-render if these specific props change
    const shouldUpdate =
      prevProps.variable?.variableValue !== nextProps.variable?.variableValue ||
      prevProps.isDisabled !== nextProps.isDisabled ||
      prevProps.hasError !== nextProps.hasError ||
      prevProps.errorText !== nextProps.errorText ||
      prevProps.loading !== nextProps.loading ||
      !areArraysEqual(prevProps.suggestions, nextProps.suggestions);

    return !shouldUpdate;
  }
);

// Helper function to compare arrays
const areArraysEqual = (arr1: any[], arr2: any[]) => {
  if (arr1.length !== arr2.length) return false;
  return arr1.every((item, index) => {
    const item1 = item?.assetId?.toString();
    const item2 = arr2[index]?.assetId?.toString();
    return item1 === item2;
  });
};

const TicketsDetails = () => {
  const defaultSite = useSelector((store: any) => store.appState);
  const { id } = useParams();
  const userEmail = useSelector((store: any) => store.appState.userEmail);
  const IsAttachment = useSelector(
    (store: any) => store.TicketsState?.taskAttachstate
  );
  const {
    initialFormData,
    breadcrumbs,
    cardDatamain,
    openModal,
    userList,
    selectedUser,
    suggestions,
    loading,
    errors,
    isSubmitting,
    sectionModified,
    activeTab,
    localFormValues,
    open,
    isAddLogsModalOpen,
    isAddTaskAttachmentModalOpen,
    assignUserPayload,
    isOpenWorkflowModal,
    taskAttachments,

    checkAttechment,
    setOpen,
    handleSubmit,
    setSelectedUser,
    getUsersList,
    handleAssignUserModalClose,
    parseVariableInfo,
    fetchSuggestions,
    handleTabChange,
    handlePopulateFields,
    parseHtmlOptions,
    parseFormConfig,
    areRequiredFieldsFilled,
    handleConfirm,
    getTicketsList,
    getWorkflowTaskDetails,
    handleLocalFieldChange,
    handleCloseAddLogsModal,
    handleOpenAddLogsModal,
    handleTaskAttachmentModal,
    handleCloseAddTaskAttachmentModal,
    handleOpenWorkflowModal,
    setIsOpenWorkflowModal,
    CurrentDateANDTime,
    downloadingFiles,
    handleDownload,
    TicketSubmittable,
  } = TicketsDetailshandlers();
  const colors = palette();
  const { accounts } = useMsal();

  const fullName = accounts[0]?.name || "";
  const { mode } = useThemeContext();
  const buttonTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;
  const currentTheme = colors.TabSection[mode] || colors.TabSection.default;
  const currentThemebutton =
    colors.FormButtonTheam[mode] || colors.FormButtonTheam.default;
  const taskStatus = useSelector(
    (store: any) => store.TicketsState?.TicketTimeline
  );

  const renderFormField = useCallback(
    (variable: FormVariable, fieldPath: string, variables: FormVariable[]) => {
      // if (variable?.formVariableName === "Site") {
      //   return null;
      // }
      const variableInfo = parseVariableInfo(variable?.variableValueInfo);
      const isRequired = variableInfo.IsRequired;
      const formConfig = parseFormConfig(variable.formConfig);
      const isInResolvedTask = fieldPath.startsWith("resolvedTask");
      // const readOnly =
      //   JSON.parse(variable.formConfig)?.readOnly?.default || false;
      const textarea =
        JSON.parse(variable.formConfig)?.textarea?.default || false;
      // const getAutoPopulatedValue = () => {
      //   const existing = true;
      //   if (
      //     existing &&
      //     !isInResolvedTask &&
      //     localFormValues?.resolvedTask?.workFlowTasks
      //   ) {
      //     const workFlowTasks = localFormValues.resolvedTask.workFlowTasks;
      //     if (workFlowTasks.length > 0) {
      //       const lastResolvedTask = workFlowTasks[workFlowTasks.length - 1];
      //       const matchingField = lastResolvedTask?.workFlowFormVariables?.find(
      //         (resolvedVar: FormVariable) =>
      //           resolvedVar.formVariableName === variable.formVariableName
      //       );

      //       if (matchingField && !variable.variableValue) {
      //         return matchingField.variableValue;
      //       }
      //     }
      //   }
      //   return null;
      // };

      // const autoPopulatedValue = getAutoPopulatedValue();
      console.log("variableInfovariableInfo", variableInfo.DefaultValue);

      const isSiteField = variable?.formVariableName === "Site";
      const isRequestorNameField =
        variable?.formVariableName === "RequestorName";
      const isRequestorEmailField =
        variable?.formVariableName === "RequestorEmail";
      const isReportedByField = variable?.formVariableName === "ReportedBy";
      const isCreatedDateField = variable?.formVariableName === "CreatedDate";
      const isCreatedTimeField = variable?.formVariableName === "CreatedTime";
      const isRequestorPhoneNumberField =
        variable?.formVariableName === "RequestorPhoneNumber";

      const shouldAutofillName = isRequestorNameField && !!fullName;
      const shouldAutofillEmail = isRequestorEmailField && !!userEmail;
      const shouldAutofillReportedBy = isReportedByField && !!userEmail;
      const shouldAutofillCreatedDate =
        isCreatedDateField && CurrentDateANDTime("Date");
      const shouldAutofillCreatedTime =
        isCreatedTimeField && CurrentDateANDTime("Time");
      const shouldAutofillRequestorPhoneNumber =
        isRequestorPhoneNumberField && "";

      const fieldValue = isSiteField
        ? variable?.variableValue || defaultSite?.defaultSite || ""
        : shouldAutofillName
        ? variable?.variableValue || fullName
        : shouldAutofillEmail
        ? variable?.variableValue || userEmail
        : shouldAutofillReportedBy
        ? variable?.variableValue || userEmail
        : shouldAutofillCreatedDate
        ? variable?.variableValue || CurrentDateANDTime("Date")
        : shouldAutofillCreatedTime
        ? variable?.variableValue || CurrentDateANDTime("Time")
        : shouldAutofillRequestorPhoneNumber
        ? variable?.variableValue || ""
        : variable?.variableValue || variableInfo.DefaultValue || "";

      // Only disable if we have data to autofill
      const isDisabled =
        isInResolvedTask ||
        formConfig?.isDisabled ||
        variableInfo.IsDisabled ||
        isSiteField ||
        (shouldAutofillName && isRequestorNameField) ||
        (shouldAutofillEmail && isRequestorEmailField) ||
        (shouldAutofillReportedBy && isReportedByField) ||
        (shouldAutofillCreatedDate && isCreatedDateField) ||
        (shouldAutofillCreatedTime && isCreatedTimeField) ||
        (isRequestorPhoneNumberField && true) ||
        (variable.formVariableLabel === "Location" &&
          JSON.parse(variable.formConfig)?.disabled?.default === true);

      const hasError = Boolean(errors[fieldPath]);
      const errorText = errors[fieldPath] || " ";
      console.log("variableInfovariableInfo", formConfig?.dataSource?.type);
      if (formConfig?.dataSource?.type === "api") {
        return (
          <AutocompleteField
            variable={{
              ...variable,
              variableValue:
                variable?.variableValue || variableInfo.DefaultValue || "",
            }}
            fieldPath={fieldPath}
            variables={variables}
            formConfig={formConfig}
            isRequired={isRequired}
            isDisabled={isDisabled}
            hasError={hasError}
            errorText={errorText}
            suggestions={suggestions}
            loading={loading}
            onFieldChange={(path, value) => {
              handleLocalFieldChange(path, value);
            }}
            onPopulateFields={handlePopulateFields}
            onFetchSuggestions={fetchSuggestions}
          />
        );
      }

      switch (variable.variableType) {
        case "object": {
          const options = parseHtmlOptions(variable?.variableValue);
          const selectedValue = variableInfo.DefaultValue
            ? variableInfo.DefaultValue
            : isSiteField
            ? variable?.variableValueInfo || defaultSite?.defaultSite || ""
            : variable?.variableValueInfo || variableInfo.DefaultValue || "";
          const cleanLabel = variable.formVariableLabel.replace(/\*$/, "");
          return (
            <>
              <FormControl
                fullWidth
                margin="normal"
                error={hasError}
                required={isRequired}
                size="small"
                disabled={isDisabled}
                sx={{
                  height: "40px",
                }}
              >
                <InputLabel id={`${fieldPath}-label`}>{cleanLabel}</InputLabel>
                <Select
                  labelId={`${fieldPath}-label`}
                  name={fieldPath}
                  value={selectedValue}
                  onChange={(e: any) => {
                    const infoPath = fieldPath.replace(
                      "variableValue",
                      "variableValueInfo"
                    );
                    handleLocalFieldChange(infoPath, e.target.value);
                  }}
                  label={variable?.formVariableLabel}
                >
                  {options.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
                <FormHelperText>{errorText}</FormHelperText>
              </FormControl>
            </>
          );
        }

        case "Boolean": {
          const isChecked =
            (
              variable?.variableValue ||
              variableInfo.DefaultValue ||
              ""
            ).toLowerCase() === "true";
          const cleanLabel = variable.formVariableLabel.replace(/\*$/, "");
          return (
            <FormControl
              component="fieldset"
              margin="normal"
              error={hasError}
              required={isRequired}
              fullWidth
              disabled={isDisabled}
              sx={{
                height: "40px",
              }}
            >
              <FormControlLabel
                control={
                  <Checkbox
                    checked={isChecked}
                    onChange={(e: any) => {
                      handleLocalFieldChange(
                        fieldPath,
                        e.target.checked ? "true" : "false"
                      );
                    }}
                    name={fieldPath}
                    disabled={isDisabled}
                  />
                }
                label={cleanLabel}
              />
              <FormHelperText>{errorText}</FormHelperText>
            </FormControl>
          );
        }

        case "date": {
          const cleanLabel = variable.formVariableLabel.replace(/\*$/, "");
          const datePOP = shouldAutofillCreatedDate
            ? CurrentDateANDTime("Date")
            : variable?.variableValue || variableInfo.DefaultValue || "";
          return (
            <TextField
              type="date"
              name={fieldPath}
              label={cleanLabel}
              value={datePOP}
              onChange={(e: any) => {
                handleLocalFieldChange(fieldPath, e.target.value);
              }}
              error={hasError}
              helperText={errorText}
              fullWidth
              margin="normal"
              variant="outlined"
              size="small"
              required={isRequired}
              disabled={isDisabled}
              InputLabelProps={{
                shrink: true,
              }}
              sx={{
                height: "40px",
              }}
            />
          );
        }

        case "String":
        case "text":
        default: {
          const cleanLabel = variable.formVariableLabel.replace(/\*$/, "");
          if (variable.formVariableName === "RCAPath") {
            return (
              <>
                <ContentViewer
                  fieldPath={fieldPath}
                  label={cleanLabel}
                  htmlContent={
                    variable?.variableValue || variableInfo.DefaultValue || ""
                  }
                  documentTitle="RCA Body"
                  onChange={(value) => {
                    handleLocalFieldChange(fieldPath, value);
                  }}
                  hasError={hasError}
                  errorText={errorText}
                  isRequired={isRequired}
                  isDisabled={isDisabled}
                />
              </>
            );
          }

          if (variable.formVariableName.includes("Time")) {
            const timePOP = shouldAutofillCreatedTime
              ? CurrentDateANDTime("Time")
              : variable?.variableValue || variableInfo.DefaultValue || "";
            return (
              <TextField
                type="time"
                name={fieldPath}
                label={cleanLabel}
                value={timePOP}
                onChange={(e: any) =>
                  handleLocalFieldChange(fieldPath, e.target.value)
                }
                error={hasError}
                helperText={errorText}
                fullWidth
                margin="normal"
                variant="outlined"
                size="small"
                required={isRequired}
                disabled={isDisabled}
                InputLabelProps={{
                  shrink: true,
                }}
                inputProps={{
                  step: 300,
                }}
                sx={{
                  height: "40px",
                }}
              />
            );
          }
          return (
            <>
              <TextField
                name={fieldPath}
                label={cleanLabel}
                value={fieldValue}
                onChange={(e: any) => {
                  handleLocalFieldChange(fieldPath, e.target.value);
                }}
                error={hasError}
                helperText={errorText}
                fullWidth
                margin="normal"
                variant="outlined"
                size="small"
                required={isRequired}
                disabled={isDisabled}
                multiline={textarea}
                rows={textarea ? 4 : 1}
                sx={{
                  ...(textarea ? { my: 0 } : {}),
                  height: textarea ? "auto" : "40px",
                  display:
                    variable?.formVariableName === "Site" ? "none" : "block",
                  mt: 2,
                }}
              />
            </>
          );
        }
      }
    },
    [
      suggestions,
      loading,
      errors,
      handleLocalFieldChange,
      handlePopulateFields,
      defaultSite,
      localFormValues,
    ]
  );

  const renderFormVariables = (variables: FormVariable[], path: string) => {
    const isMultiline = (v: FormVariable) =>
      v.formVariableName.toLowerCase().includes("description") ||
      v.formVariableName.toLowerCase().includes("details");

    const nonMultilineFields = variables.filter((v) => !isMultiline(v));
    const multilineFields = variables.filter(isMultiline);

    const orderedVariables = [...nonMultilineFields, ...multilineFields];

    return (
      <Grid container spacing={2}>
        {orderedVariables.map((variable, _index) => {
          const originalIndex = variables.findIndex((v) => v === variable);
          const fieldPath = `${path}[${originalIndex}].variableValue`;

          if (variable?.formVariableName === "Site") {
            return renderFormField(variable, fieldPath, variables);
          } else {
            return (
              <Grid item xs={isMultiline(variable) ? 12 : 4} key={fieldPath}>
                {renderFormField(variable, fieldPath, variables)}
              </Grid>
            );
          }
        })}
      </Grid>
    );
  };

  const RenderHeadCard = ({
    title,
    Date,
    assignee,
    OwnerGroup,
    status,
    setSelectedUser,
  }: any) => {
    return (
      <Box
        sx={{
          backgroundColor: `${status === "Resolved" ? "#c8e6c9" : "#FEF5E7"}`,
          padding: 2,
          borderRadius: 2,
          mb: 2,
          width: "100%",
        }}
      >
        <Typography variant="h6">
          <strong>{title}</strong>
        </Typography>
        <Box
          sx={{
            backgroundColor: `${status === "Resolved" ? "#c8e6c9" : "#FEF5E7"}`,

            borderRadius: 2,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
          }}
        >
          {status === "Resolved" ? (
            <Typography>
              <strong>Closed on :</strong>{" "}
              {<FormattedDateTimeGrid date={Date} showTime={true} />}
            </Typography>
          ) : (
            <Typography>
              <strong>Opened On :</strong>{" "}
              {<FormattedDateTimeGrid date={Date} showTime={true} />}
            </Typography>
          )}

          <Typography>
            <strong>Assigned : </strong>

            <Box sx={{ display: "inline-block", position: "relative" }}>
              {assignee}
              {status !== "Resolved" && (
                <>
                  {" "}
                  {assignee === "" ? (
                    <IconButton
                      size="small"
                      onClick={(e: any) => {
                        e.stopPropagation();
                        getUsersList(OwnerGroup, assignee);
                        setSelectedUser(assignee);
                      }}
                      sx={{
                        color: buttonTheme.background,
                        "&:hover": {
                          backgroundColor: colors.grey[200],
                        },
                      }}
                    >
                      <PersonAddIcon fontSize="small" />
                    </IconButton>
                  ) : (
                    <IconButton
                      size="small"
                      onClick={(e: any) => {
                        e.stopPropagation();
                        getUsersList(OwnerGroup, assignee);
                        setSelectedUser(assignee);
                      }}
                      sx={{
                        color: buttonTheme.background,
                        "&:hover": {
                          backgroundColor: colors.grey[200],
                        },
                      }}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                  )}
                </>
              )}
            </Box>
          </Typography>
          <Typography>
            <strong>Owner Group :</strong> {OwnerGroup}
          </Typography>
          <Typography>
            <strong>Status :</strong> <ChipGenarater field={status} />
          </Typography>
        </Box>
      </Box>
    );
  };
  const RenderAttachments = useCallback(() => {
    return (
      <Box>
        {taskAttachments?.length > 0 && (
          <Paper
            elevation={1}
            sx={{
              mt: 2,
              maxHeight: 300,
              border: "1px solid rgba(0, 0, 0, 0.12)",
              borderRadius: 2,
            }}
          >
            <List dense>
              {taskAttachments.map((file: any, index: number) => (
                <Box
                  sx={{
                    cursor: "pointer",
                    "&:hover": {
                      backgroundColor: "rgba(0, 0, 0, 0.04)",
                    },
                  }}
                  key={index}
                >
                  {index > 0 && <Divider />}
                  <ListItem
                    sx={{
                      py: 0.3,
                      ml: 1,
                    }}
                    secondaryAction={
                      <>
                        <IconButton
                          edge="end"
                          onClick={() =>
                            handleDownload(
                              file.filePath,
                              file.fileName,
                              file.id
                            )
                          }
                          size="small"
                          sx={{ color: buttonTheme.background }}
                          disabled={downloadingFiles[file.id]}
                        >
                          {downloadingFiles[file.id] ? (
                            <CircularProgress size={20} color="inherit" />
                          ) : (
                            <DownloadIcon />
                          )}
                        </IconButton>
                      </>
                    }
                  >
                    <ListItemText
                      primary={
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 500,
                            maxWidth: "300px",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {file?.fileName}
                        </Typography>
                      }
                      secondary={file?.createdAt}
                    />
                  </ListItem>
                </Box>
              ))}
            </List>
          </Paper>
        )}
      </Box>
    );
  }, [taskAttachments]);

  const renderTaskSection = useCallback(
    (taskType: keyof FormData) => {
      if (!localFormValues) {
        return null;
      }

      const section = localFormValues[taskType];
      if (!section) {
        return null;
      }

      return (
        <Grid>
          {section?.workFlowFormVariables &&
            section?.workFlowFormVariables.length > 0 && (
              <Grid item xs={12}>
                <Box sx={{ mb: 2 }}>
                  {activeTab === 5 ? (
                    <Accordion
                      defaultExpanded={false}
                      onChange={(_event, isExpanded) => {
                        if (isExpanded) {
                          // Make your API call here when accordion is expanded
                          console.log(
                            "Accordion expanded, making API call for task:",
                            section.taskId
                          );
                          // Example API call - replace with your actual API endpoint
                          // fetchTaskDetails(section.taskId);
                          // GetTaskAttachments(section.taskId);
                        }
                      }}
                      sx={{
                        "&.MuiAccordion-root": {
                          border: "none",
                          boxShadow: "none",
                          "&:before": {
                            display: "none",
                          },
                        },
                      }}
                    >
                      <AccordionSummary
                        expandIcon={<ExpandMoreIcon />}
                        sx={{
                          backgroundColor: `${
                            section.taskStatus === "Resolved"
                              ? "#c8e6c9"
                              : "#FEF5E7"
                          }`,
                          borderRadius: "8px 8px 0 0",
                          padding: 0,
                          "& .MuiAccordionSummary-content": {
                            margin: 0,
                            width: "100%",
                          },
                        }}
                      >
                        <RenderHeadCard
                          title={section.taskName}
                          Date={section.createdDate}
                          assignee={section.assignee}
                          OwnerGroup={section.taskGroupName}
                          status={section.taskStatus}
                          setSelectedUser={setSelectedUser}
                        />
                      </AccordionSummary>
                      <AccordionDetails sx={{ padding: "16px 0" }}>
                        {section?.workFlowFormVariables?.length === 0 ? (
                          <Box
                            sx={{ display: "flex", justifyContent: "center" }}
                          >
                            <Typography>No record</Typography>
                          </Box>
                        ) : (
                          renderFormVariables(
                            section?.workFlowFormVariables,
                            `${taskType}.workFlowFormVariables`
                          )
                        )}
                      </AccordionDetails>
                    </Accordion>
                  ) : (
                    <>
                      <RenderHeadCard
                        title={section.taskName}
                        Date={section.createdDate}
                        assignee={section.assignee}
                        OwnerGroup={section.taskGroupName}
                        status={section.taskStatus}
                        setSelectedUser={setSelectedUser}
                      />
                      {section?.workFlowFormVariables?.length === 0 ? (
                        <Box sx={{ display: "flex", justifyContent: "center" }}>
                          <Typography>No record</Typography>
                        </Box>
                      ) : (
                        renderFormVariables(
                          section?.workFlowFormVariables,
                          `${taskType}.workFlowFormVariables`
                        )
                      )}
                    </>
                  )}
                </Box>
              </Grid>
            )}

          {section?.workFlowTasks &&
            section?.workFlowTasks.length > 0 &&
            [...section.workFlowTasks]
              ?.reverse()
              ?.map((task: any, taskIndex: any) => (
                <Grid item xs={12}>
                  <Box key={taskIndex} sx={{ mb: 3, width: "100%" }}>
                    <Accordion
                      defaultExpanded={false}
                      onChange={(_event, isExpanded) => {
                        if (isExpanded) {
                          // Make your API call here when accordion is expanded
                          console.log(
                            "Accordion expanded, making API call for task:",
                            task.taskId,
                            "resolved"
                          );
                          // Example API call - replace with your actual API endpoint
                          // fetchTaskDetails(task.taskId);
                          checkAttechment(task.taskId);
                        }
                      }}
                    >
                      <AccordionSummary
                        expandIcon={
                          task?.workFlowFormVariables?.length ? (
                            <ExpandMoreIcon />
                          ) : null
                        }
                        sx={{
                          backgroundColor:
                            task.workflowTaskStatus === "Resolved"
                              ? "#c8e6c9"
                              : "#FEF5E7",
                          borderRadius: "8px 8px 0 0",
                        }}
                      >
                        <RenderHeadCard
                          title={task.taskName}
                          Date={task.resolvedDate}
                          assignee={task.assignee}
                          OwnerGroup={task.taskGroupId}
                          status={task.workflowTaskStatus}
                          type={cardDatamain?.type}
                        />

                        {/* <TaskAttachments
                            taskId={initialFormData?.pendingTask?.taskId}
                          /> */}
                      </AccordionSummary>
                      <AccordionDetails>
                        <Box>
                          {task?.workFlowFormVariables?.length === 0 && (
                            <Box
                              sx={{ display: "flex", justifyContent: "center" }}
                            >
                              <Typography>No record</Typography>
                            </Box>
                          )}
                          <Grid container spacing={2}>
                            {task?.workFlowFormVariables &&
                              renderFormVariables(
                                task?.workFlowFormVariables,
                                `${taskType}.workFlowTasks[${taskIndex}].workFlowFormVariables`
                              )}
                          </Grid>
                          <RenderAttachments />
                        </Box>
                        <Box sx={{ mt: 5 }}>
                          <Log
                            FieldName="taskId"
                            id={task.taskId}
                            initialFormData={initialFormData}
                            Greyout={true}
                          />
                        </Box>
                      </AccordionDetails>
                    </Accordion>
                  </Box>
                </Grid>
              ))}
        </Grid>
      );
    },
    [localFormValues, renderFormVariables]
  );

  useEffect(() => {
    if (id) {
      getWorkflowTaskDetails(id);
      getTicketsList(defaultSite?.defaultSite);
    }
  }, []);

  return (
    <Box
      sx={{
        p: 4,
        bgcolor: "#f8f9fa",
        minHeight: "100vh",
        maxHeight: "calc(100vh - 64px)",
        overflowY: "auto",
      }}
    >
      <Box>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            mb: 2,
          }}
        >
          <Typography variant="h6">Ticket Id : #{id}</Typography>
          <Button
            variant="outlined"
            color="warning"
            onClick={handleOpenWorkflowModal}
            sx={{
              mt: -2,
              mr: -4,
              position: "fixed",
              top: 80,
              right: 32,
              zIndex: 1000,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textTransform: "none",
              fontWeight: "bold",
              lineHeight: 1,
              padding: "4px 18px",
              minWidth: "auto",
              borderColor:
                activeTab === 0 ||
                activeTab === 1 ||
                activeTab === 2 ||
                activeTab === 3 ||
                activeTab === 4 ||
                activeTab === 5
                  ? currentTheme.text
                  : "transparent",
              backgroundColor:
                activeTab === 0 ||
                activeTab === 1 ||
                activeTab === 2 ||
                activeTab === 3 ||
                activeTab === 4 ||
                activeTab === 5
                  ? currentTheme.activeBGcolor
                  : currentTheme.background,
              color:
                activeTab === 0 ||
                activeTab === 1 ||
                activeTab === 2 ||
                activeTab === 3 ||
                activeTab === 4 ||
                activeTab === 5
                  ? currentTheme.text
                  : colors.grey[500],
              "&:hover": {
                backgroundColor:
                  activeTab === 0 ||
                  activeTab === 1 ||
                  activeTab === 2 ||
                  activeTab === 3 ||
                  activeTab === 4 ||
                  activeTab === 5
                    ? currentTheme.activeBGcolor
                    : currentTheme.background,
                borderColor:
                  activeTab === 0 ||
                  activeTab === 1 ||
                  activeTab === 2 ||
                  activeTab === 3 ||
                  activeTab === 4 ||
                  activeTab === 5
                    ? currentTheme.text
                    : "transparent",
              },

              ".rotated-text": {
                transform: "rotate(-90deg)",
                whiteSpace: "nowrap",
                transformOrigin: "center",
                height: "100px",
                width: "20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              },
            }}
          >
            <span className="rotated-text">WORKFLOWS</span>
          </Button>
        </Box>
        <Box mt={2}>
          <CustomSeparator data={breadcrumbs} />
        </Box>
      </Box>
      <ActivityTimeline ticketId={Number(id)} />
      <Grid container spacing={2} sx={{ height: "100%" }}>
        {/* Left Column - Current Content */}
        <Grid item xs={12} md={3} sx={{ height: "100%" }}>
          <Card
            variant="outlined"
            sx={{
              borderRadius: "12px",
              backgroundColor: "#FFF7E0",
              p: 2,
              boxShadow: "none",
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-start",
              alignItems: "flex-start",
              height: "100%",
              minHeight: 0,
            }}
          >
            <Typography fontWeight={600} fontSize={20}>
              {cardDatamain?.title}
            </Typography>
            <Box
              sx={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 1,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <Box
                  sx={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    background: "#FF5A1F",
                  }}
                />
                <Typography fontWeight={600} fontSize={15}>
                  {cardDatamain?.type}
                </Typography>
                {/* <EditIcon fontSize="small" sx={{ ml: 0.5, cursor: "pointer" }} /> */}
              </Box>
              {cardDatamain?.status !== "Cancelled" &&
                cardDatamain?.status !== "Resolved" && (
                  <Button
                    onClick={() => setOpen(true)}
                    variant="outlined"
                    size="small"
                    sx={{
                      minWidth: 0,
                      px: 1.5,
                      py: 0.2,
                      fontSize: 12,
                      borderRadius: "8px",
                      ml: 1,
                      color: "#FF5A1F",
                      borderColor: "#FF5A1F",
                      textTransform: "none",
                      "&:hover": {
                        backgroundColor: "#FF5A1F11",
                        borderColor: "#FF5A1F",
                      },
                    }}
                  >
                    Cancel
                  </Button>
                )}
            </Box>
            {/* <Typography fontSize={14} sx={{ mb: 1 }}>
              <b>Severity :</b> {cardDatamain?.riskLevel}
            </Typography> */}
            <Typography fontSize={14} sx={{ mb: 1 }}>
              <b>Created Date :</b>{" "}
              {cardDatamain?.createdOn && (
                <FormattedDateTimeGrid
                  date={cardDatamain?.createdOn}
                  showTime={true}
                />
              )}
            </Typography>
            <Typography fontSize={14} sx={{ mb: 1 }}>
              <b>Creator :</b> {cardDatamain?.creator}
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
              <Typography fontSize={14} sx={{ mr: 1 }}>
                <b>Ticket Status :</b>
              </Typography>
              <ChipGenarater field={cardDatamain?.status} />
            </Box>
            <Typography fontSize={14} sx={{ mb: 1 }}>
              <b>Updated Date :</b>{" "}
              {cardDatamain?.lastLogDate && (
                <FormattedDateTimeGrid
                  date={cardDatamain?.lastLogDate}
                  showTime={true}
                />
              )}
            </Typography>
            <ActivityStats />
          </Card>
        </Grid>
        <Grid item xs={12} md={9} sx={{ height: "100%" }}>
          <>
            {" "}
            <Box
              sx={{
                background: currentTheme.paperSecondary.background,
                border: `1px solid #e0e0e0`,
                height: "100%",
                display: "flex",
                flexDirection: "column",
                // mb:-55,
              }}
            >
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                justifyContent="space-between"
                sx={
                  {
                    // padding: "10px",
                    // background: "white",
                    // mt: 3,
                    // border: `2px solid #e0e0e0`,
                  }
                }
              >
                <Stack direction="row" spacing={1}>
                  {sectionModified.pendingTask && (
                    <Button
                      variant="outlined"
                      color="warning"
                      onClick={(e: any) => handleTabChange(e, 0)}
                      size="large"
                      // startIcon={
                      //   <AccessTimeIcon
                      //     sx={{
                      //       color:
                      //         activeTab === 0
                      //           ? currentTheme.text
                      //           : currentTheme.activecolor,
                      //     }}
                      //   />
                      // }
                      sx={{
                        py: 2,
                        borderRadius: 0,
                        textTransform: "none",
                        fontWeight: 600,
                        borderColor:
                          activeTab === 0 ? currentTheme.text : "transparent",
                        backgroundColor:
                          activeTab === 0
                            ? currentTheme.activeBGcolor
                            : currentTheme.background,
                        color:
                          activeTab === 0
                            ? currentTheme.text
                            : colors.grey[500],
                        "&:hover": {
                          backgroundColor:
                            activeTab === 0
                              ? currentTheme.activeBGcolor
                              : currentTheme.background,
                          borderColor:
                            activeTab === 0 ? currentTheme.text : "transparent",
                        },
                      }}
                    >
                      Pending
                    </Button>
                  )}

                  {sectionModified.resolvedTask && (
                    <Button
                      variant="outlined"
                      color="warning"
                      size="large"
                      onClick={(e: any) => handleTabChange(e, 1)}
                      // startIcon={
                      //   <CheckCircleOutlineIcon
                      //     sx={{
                      //       color:
                      //         activeTab === 1
                      //           ? currentTheme.text
                      //           : currentTheme.activecolor,
                      //     }}
                      //   />
                      // }
                      sx={{
                        py: 2,
                        borderRadius: 0,
                        textTransform: "none",
                        fontWeight: 600,
                        borderColor:
                          activeTab === 1 ? currentTheme.text : "transparent",
                        backgroundColor:
                          activeTab === 1
                            ? currentTheme.activeBGcolor
                            : currentTheme.background,
                        color:
                          activeTab === 1
                            ? currentTheme.text
                            : colors.grey[500],
                        "&:hover": {
                          backgroundColor:
                            activeTab === 1
                              ? currentTheme.activeBGcolor
                              : currentTheme.background,
                          borderColor:
                            activeTab === 1 ? currentTheme.text : "transparent",
                        },
                      }}
                    >
                      Resolved
                    </Button>
                  )}

                  <Button
                    onClick={(e: any) => {
                      handleTabChange(e, 2);
                    }}
                    variant="outlined"
                    color="warning"
                    size="large"
                    // startIcon={
                    //   <DescriptionIcon
                    //     sx={{
                    //       color:
                    //         activeTab === 2
                    //           ? currentTheme.text
                    //           : currentTheme.activecolor,
                    //     }}
                    //   />
                    // }
                    sx={{
                      py: 2,
                      borderRadius: 0,
                      textTransform: "none",
                      fontWeight: 600,
                      borderColor:
                        activeTab === 2 ? currentTheme.text : "transparent",
                      backgroundColor:
                        activeTab === 2
                          ? currentTheme.activeBGcolor
                          : currentTheme.background,
                      color:
                        activeTab === 2 ? currentTheme.text : colors.grey[500],
                      "&:hover": {
                        backgroundColor:
                          activeTab === 2
                            ? currentTheme.activeBGcolor
                            : currentTheme.background,
                        borderColor:
                          activeTab === 2 ? currentTheme.text : "transparent",
                      },
                    }}
                  >
                    Logs
                  </Button>

                  <Button
                    onClick={(e: any) => {
                      handleTabChange(e, 3);
                    }}
                    variant="outlined"
                    color="warning"
                    size="large"
                    // startIcon={
                    //   <GroupIcon
                    //     sx={{
                    //       color:
                    //         activeTab === 3
                    //           ? currentTheme.text
                    //           : currentTheme.activecolor,
                    //     }}
                    //   />
                    // }
                    sx={{
                      py: 2,
                      borderRadius: 0,
                      textTransform: "none",
                      fontWeight: 600,
                      borderColor:
                        activeTab === 3 ? currentTheme.text : "transparent",
                      backgroundColor:
                        activeTab === 3
                          ? currentTheme.activeBGcolor
                          : currentTheme.background,
                      color:
                        activeTab === 3 ? currentTheme.text : colors.grey[500],
                      "&:hover": {
                        backgroundColor:
                          activeTab === 3
                            ? currentTheme.activeBGcolor
                            : currentTheme.background,
                        borderColor:
                          activeTab === 3 ? currentTheme.text : "transparent",
                      },
                    }}
                  >
                    Relations
                  </Button>

                  <Button
                    onClick={(e: any) => {
                      handleTabChange(e, 4);
                    }}
                    variant="outlined"
                    color="warning"
                    size="large"
                    // startIcon={
                    //   <AttachMoneyIcon
                    //     sx={{
                    //       color:
                    //         activeTab === 4
                    //           ? currentTheme.text
                    //           : currentTheme.activecolor,
                    //     }}
                    //   />
                    // }
                    sx={{
                      py: 2,
                      borderRadius: 0,
                      textTransform: "none",
                      fontWeight: 600,
                      borderColor:
                        activeTab === 4 ? currentTheme.text : "transparent",
                      backgroundColor:
                        activeTab === 4
                          ? currentTheme.activeBGcolor
                          : currentTheme.background,
                      color:
                        activeTab === 4 ? currentTheme.text : colors.grey[500],
                      "&:hover": {
                        backgroundColor:
                          activeTab === 4
                            ? currentTheme.activeBGcolor
                            : currentTheme.background,
                        borderColor:
                          activeTab === 4 ? currentTheme.text : "transparent",
                      },
                    }}
                  >
                    Costs
                  </Button>

                  <Button
                    onClick={(e: any) => {
                      handleTabChange(e, 5);
                    }}
                    variant="outlined"
                    color="warning"
                    size="large"
                    // startIcon={
                    //   <AppsIcon
                    //     sx={{
                    //       color:
                    //         activeTab === 5
                    //           ? currentTheme.text
                    //           : currentTheme.activecolor,
                    //     }}
                    //   />
                    // }
                    sx={{
                      py: 2,
                      borderRadius: 0,
                      textTransform: "none",
                      fontWeight: 600,
                      borderColor:
                        activeTab === 5 ? currentTheme.text : "transparent",
                      backgroundColor:
                        activeTab === 5
                          ? currentTheme.activeBGcolor
                          : currentTheme.background,
                      color:
                        activeTab === 5 ? currentTheme.text : colors.grey[500],
                      "&:hover": {
                        backgroundColor:
                          activeTab === 5
                            ? currentTheme.activeBGcolor
                            : currentTheme.background,
                        borderColor:
                          activeTab === 5 ? currentTheme.text : "transparent",
                      },
                    }}
                  >
                    All
                  </Button>
                </Stack>

                {/* <Typography variant="body1">
          <strong>Attachments :</strong>{" "}
          <Link href="#" color="primary" underline="hover">
            attachment.doc
          </Link>
        </Typography> */}
              </Stack>
            </Box>
            <Paper
              elevation={2}
              sx={{
                padding: 2,
                backgroundColor: currentTheme.paperSecondary.background,
                mb: 8,
                height: "100%",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <form noValidate>
                <Grid container spacing={2}>
                  {/* Left Column - Current Content */}
                  <Grid item xs={12} md={12}>
                    <Grid sx={{ marginTop: 1, width: "100%", padding: "15px" }}>
                      {activeTab === 0 && (
                        <>
                          {initialFormData?.pendingTask && (
                            <>{renderTaskSection("pendingTask")}</>
                          )}
                        </>
                      )}
                      {activeTab === 1 && (
                        <>
                          {initialFormData?.resolvedTask && (
                            <>{renderTaskSection("resolvedTask")}</>
                          )}
                        </>
                      )}
                      {activeTab === 2 && (
                        <Grid item xs={12}>
                          <Log
                            FieldName="ticketId"
                            id={id}
                            initialFormData={initialFormData}
                          />
                        </Grid>
                      )}
                      {activeTab === 3 && (
                        <Grid item xs={4}>
                          <Typography>
                            Relations content will be displayed here
                          </Typography>
                        </Grid>
                      )}
                      {activeTab === 4 && (
                        <Grid item xs={4}>
                          <Typography>
                            Costs content will be displayed here
                          </Typography>
                        </Grid>
                      )}
                      {activeTab === 5 && (
                        <>
                          {renderTaskSection("pendingTask")}
                          {renderTaskSection("resolvedTask")}
                        </>
                      )}
                    </Grid>

                    {activeTab === 0 && (
                      <>
                        <Divider />
                        <Box sx={{ p: 1 }}>
                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              py: 2,
                              // backgroundColor: `${"#FEF5E7"}`,
                              padding: 2,
                              borderRadius: 2,
                              // mb: 5,
                            }}
                          >
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                              }}
                            >
                              <AssignmentIcon sx={{ color: "text.primary" }} />
                              <Typography sx={{ fontWeight: "bold" }}>
                                Logs
                              </Typography>
                            </Box>
                            <Button
                              variant="contained"
                              onClick={handleOpenAddLogsModal}
                              sx={{
                                backgroundColor: currentThemebutton.background,
                                "&:hover": {
                                  backgroundColor:
                                    currentThemebutton.background,
                                },
                              }}
                            >
                              Add Log
                            </Button>
                          </Box>
                          <Log
                            FieldName="taskId"
                            id={initialFormData?.pendingTask?.taskId}
                            initialFormData={initialFormData}
                          />
                        </Box>
                        <Divider sx={{ mt: 4 }} />
                        <Box sx={{ p: 1 }}>
                          {import.meta.env.VITE_APP_NAME === "ClientPortal" &&
                          IsAttachment === "" ? null : (
                            <Box
                              sx={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                py: 2,
                                // backgroundColor: `${"#FEF5E7"}`,
                                padding: 2,
                                borderRadius: 2,
                                // mb: 5,
                              }}
                            >
                              <Box
                                sx={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 1,
                                }}
                              >
                                <AttachmentIcon
                                  sx={{ color: "text.primary" }}
                                />
                                <Typography sx={{ fontWeight: "bold" }}>
                                  Attachments
                                </Typography>{" "}
                              </Box>
                              <Button
                                variant="contained"
                                onClick={handleTaskAttachmentModal}
                                sx={{
                                  backgroundColor:
                                    currentThemebutton.background,
                                  "&:hover": {
                                    backgroundColor:
                                      currentThemebutton.background,
                                  },
                                }}
                              >
                                Add Attachment
                              </Button>
                            </Box>
                          )}
                          <TaskAttachments
                            taskId={initialFormData?.pendingTask?.taskId}
                          />
                        </Box>
                      </>
                    )}
                    <Box sx={{ marginTop: "15px" }} textAlign="center">
                      {activeTab === 0 && (
                        <>
                          <Button
                            onClick={(e: any) => handleSubmit(e, "Save")}
                            variant="outlined"
                            color="primary"
                            // disabled={!TicketSubmittable.canSubmit}
                            sx={{
                              borderColor: buttonTheme.background,
                              color: buttonTheme.background,
                              borderRadius: "20px",
                              padding: "10px 20px",
                              marginRight: "10px",
                              "&:hover": {
                                borderColor: buttonTheme.background,
                                backgroundColor: `${buttonTheme.background}1A`,
                              },
                              marginLeft: "10px",
                            }}
                          >
                            SAVE
                          </Button>
                          <Button
                            onClick={(e: any) => handleSubmit(e, "Complete")}
                            variant="contained"
                            color="primary"
                            disabled={
                              !areRequiredFieldsFilled() ||
                              (import.meta.env.VITE_APP_NAME === "ClientPortal"
                                ? !TicketSubmittable.canSubmit
                                : false)
                            }
                            sx={{
                              backgroundColor: buttonTheme.background,
                              borderRadius: "20px",
                              padding: "10px 20px",
                              "&:hover": {
                                backgroundColor: buttonTheme.background,
                              },
                            }}
                          >
                            {isSubmitting ? "Submitting..." : "SUBMIT"}
                          </Button>
                        </>
                      )}
                    </Box>
                  </Grid>

                  {/* Right Column - Empty */}
                  {/* <Grid item xs={12} md={4}> */}
                  {/* Empty column for future content */}
                  {/* <ActivityTimeline /> */}
                  {/* <ActivityStats /> */}
                  {/* </Grid> */}
                </Grid>
              </form>
            </Paper>
          </>
        </Grid>
      </Grid>

      <AssignUserModal
        open={openModal}
        handleClose={handleAssignUserModalClose}
        defaultValues={assignUserPayload}
        selectedUser={selectedUser}
        setSelectedUser={setSelectedUser}
        userListing={userList}
        getUsersList={getUsersList}
      />
      <CancelTicketModal
        open={open}
        handleClose={() => setOpen(false)}
        handleConfirm={handleConfirm}
      />
      <AddLogsModal
        cardDatamain={initialFormData}
        open={isAddLogsModalOpen}
        handleClose={handleCloseAddLogsModal}
      />
      <AddTaskAttachmentModal
        taskId={initialFormData?.pendingTask?.taskId}
        open={isAddTaskAttachmentModalOpen}
        handleClose={handleCloseAddTaskAttachmentModal}
      />
      <Drawer
        anchor="right"
        open={isOpenWorkflowModal}
        onClose={() => setIsOpenWorkflowModal(false)}
        sx={{
          "& .MuiDrawer-paper": {
            width: "75%",
            backgroundColor: "#fff",
            padding: "20px",
          },
        }}
      >
        {cardDatamain?.workflowFilePath && (
          <BpmnPopUp
            workflowFilePath={cardDatamain.workflowFilePath}
            isOpen={isOpenWorkflowModal}
            handleClose={() => setIsOpenWorkflowModal(false)}
            taskStatusData={taskStatus}
          />
        )}
      </Drawer>
    </Box>
  );
};

export default TicketsDetails;
