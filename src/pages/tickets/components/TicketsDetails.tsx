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
  CircularProgress,
  Tooltip,
  IconButton,
  // InputAdornment,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Card,
  // CardContent,
  Divider,
  // Chip,
  // Divider,
  Drawer,
  Menu,
  ButtonGroup,
} from "@mui/material";
import { List, ListItem, ListItemText } from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { palette } from "../../../theme/palette";
import { useThemeContext } from "../../../theme/ThemeProvider";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
// import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
// import AccessTimeIcon from "@mui/icons-material/AccessTime";
import AddIcon from "@mui/icons-material/Add";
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
import { useCallback, useEffect, useState } from "react";
import { FormData, FormVariable } from "../constants/TicketsConstants";

import CancelTicketModal from "./CancelTicketModal";
import { FormattedDateTimeGrid  } from "../../../components/DateDropDown/DateDropDown";
import AssignUserModal from "./AssingUserModal";
import { ChipGenarater } from "./TicketSystem";
// import ClearIcon from "@mui/icons-material/Clear";
import Log from "./Log";
import Links from "./Links";
import AddLogsModal from "./AddLogsModal";
import AddLinksModal from "./AddLinksModal";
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
import LinkIcon from "@mui/icons-material/Link";
// import CloseIcon from "@mui/icons-material/Close";
// import BpmnFileView from "../../workflow/components/BpmnFileView";
import ActivityStats from "./ActivityStats";
import BpmnPopUp from "../../newTicket/components/BpmnPopUp";
import DownloadIcon from "@mui/icons-material/Download";
import { AutocompleteField } from "./AutocompleteField";
// import ActivityTab from "./ActivityTab";
// import { LocalFormValues } from "../model/TicketsInterface";

import Relations from "./Relations/Relations";
import Cost from "./costs/Cost";
import { t } from "i18next";
import AssetAutocompleteField from "./AssetAutocompleteField";
import { getSiteTimeZone } from "../../../core/utilities/localizationUtils";

const isActiveTabInRange = (activeTab: number, max: number = 8) =>
  activeTab >= 0 && activeTab <= max;

const TicketsDetails = () => {
  const defaultSite = useSelector((store: any) => store.appState);
  const { id } = useParams();
  const userEmail = useSelector((store: any) => store.appState.userEmail);
  const UserName = useSelector((store: any) => store.appState.userName);
  const IsAttachment = useSelector(
    (store: any) => store.TicketsState?.taskAttachstate
  );
  const siteTimeZone = getSiteTimeZone(defaultSite);

  // State for the combined add button dropdown
  const [addMenuAnchorEl, setAddMenuAnchorEl] = useState<null | HTMLElement>(
    null
  );
  const addMenuOpen = Boolean(addMenuAnchorEl);

  const {
    loader,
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
    isAddLinksModalOpen,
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
    handleCloseAddLinksModal,
    handleOpenAddLinksModal,
    handleTaskAttachmentModal,
    handleCloseAddTaskAttachmentModal,
    handleOpenWorkflowModal,
    setIsOpenWorkflowModal,
    CurrentDateANDTime,
    downloadingFiles,
    handleDownload,
    TicketSubmittable,
    checkVisibility,
    getDateRestrictions,
    isNumberField,
    getMinValue,
    getMaxValue,
    getUserLocale,
    checkConditionalRequired,
    isValidJSON,
    // getValueFromPath,
  } = TicketsDetailshandlers(siteTimeZone);
  const colors = palette();
  const { accounts } = useMsal();

  const fullName = accounts[0]?.name || UserName || "";
  const { mode } = useThemeContext();
  const buttonTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;
  const currentTheme = colors.TabSection[mode] || colors.TabSection.default;
  const currentThemebutton =
    colors.FormButtonTheam[mode] || colors.FormButtonTheam.default;

  const taskStatus = useSelector(
    (store: any) => store.TicketsState?.TicketTimeline
  );

  // Handlers for the combined add button dropdown
  const handleAddMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAddMenuAnchorEl(event.currentTarget);
  };

  const handleAddMenuClose = () => {
    setAddMenuAnchorEl(null);
  };

  const handleAddLink = () => {
    handleOpenAddLinksModal();
    handleAddMenuClose();
  };

  const handleAddAttachment = () => {
    handleTaskAttachmentModal();
    handleAddMenuClose();
  };

  const renderFormField = useCallback(
    (
      variable: FormVariable,
      fieldPath: string,
      variables: FormVariable[],
      disabled: boolean = false
    ) => {
      if (!variable) {
        return;
      }
      const variableInfo = parseVariableInfo(variable.variableValueInfo);
      const formConfig = parseFormConfig(variable.formConfig);
      const isRequired =
        variableInfo?.IsRequired ||
        checkConditionalRequired(
          formConfig,
          variables,
          localFormValues,
          fieldPath
        );

      // Visibility logic
      if (!checkVisibility(formConfig, variables)) {
        return null;
      }

      const isInResolvedTask = fieldPath.startsWith("resolvedTask");
      const readOnly = isValidJSON(variable?.formConfig)
        ? JSON.parse(variable?.formConfig)?.readOnly?.default || false
        : false;
      const textarea = isValidJSON(variable?.formConfig)
        ? JSON.parse(variable.formConfig)?.textarea?.default || false
        : false;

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
      const shouldAutofillReportedBy =
        isReportedByField && !!cardDatamain?.creator;
      const shouldAutofillCreatedDate =
        isCreatedDateField &&
        CurrentDateANDTime("Date", cardDatamain?.createdOn, siteTimeZone);
      const shouldAutofillCreatedTime =
        isCreatedTimeField &&
        CurrentDateANDTime("Time", cardDatamain?.createdOn, siteTimeZone);
      const shouldAutofillRequestorPhoneNumber =
        isRequestorPhoneNumberField && "";

      const fieldValue =
        typeof variable?.variableValue !== "undefined"
          ? variable?.variableValue
          : isSiteField
          ? defaultSite?.defaultSite || ""
          : shouldAutofillName
          ? fullName
          : shouldAutofillEmail
          ? userEmail
          : shouldAutofillReportedBy
          ? userEmail
          : shouldAutofillCreatedDate
          ? CurrentDateANDTime("Date", cardDatamain?.createdOn, siteTimeZone)
          : shouldAutofillCreatedTime
          ? CurrentDateANDTime("Time", cardDatamain?.createdOn, siteTimeZone)
          : shouldAutofillRequestorPhoneNumber
          ? ""
          : variableInfo.DefaultValue || "";

      // Only disable if we have data to autofill
      const isDisabled =
        disabled || // disable for All tab
        isInResolvedTask ||
        formConfig?.isDisabled ||
        variableInfo.IsDisabled ||
        readOnly ||
        isSiteField ||
        (shouldAutofillName && isRequestorNameField) ||
        (shouldAutofillEmail && isRequestorEmailField) ||
        (shouldAutofillReportedBy && isReportedByField) ||
        (shouldAutofillCreatedDate && isCreatedDateField) ||
        (shouldAutofillCreatedTime && isCreatedTimeField) ||
        (isRequestorPhoneNumberField && true) ||
        (variable?.formVariableLabel === "Location" &&
          isValidJSON(variable.formConfig) &&
          JSON.parse(variable.formConfig)?.disabled?.default === true);

      const hasError = Boolean(errors[fieldPath]);
      const errorText = errors[fieldPath] || " ";

      // Common styling for consistent spacing
      const commonFieldSx = {
        my: activeTab === 0 ? 0.1 : 2,
        mx: activeTab === 0 ? 0 : 1,
        height: "auto",
        display: isSiteField ? "none" : "block",
        // Make required asterisk red
        "& .MuiFormLabel-asterisk": {
          color: "#f44336", // Red color for required asterisk
        },
        "& .MuiInputLabel-asterisk": {
          color: "#f44336", // Red color for required asterisk
        },
      };

      // Always show date picker for TargetDate, regardless of type
      if (variable?.formVariableName === "TargetDate") {
        let datePOP =
          variable?.variableValue || variableInfo.DefaultValue || "";
        const isValidDate = /^\d{4}-\d{2}-\d{2}$/.test(datePOP);
        if (!isValidDate) {
          datePOP = "";
        }
        const cleanLabel = variable?.formVariableLabel.replace(/\*$/, "");
        const restrictions = getDateRestrictions(variable, variables);

        // Convert string date to dayjs object for DatePicker
        const dateValue = datePOP ? dayjs(datePOP) : null;

        return (
          <LocalizationProvider
            dateAdapter={AdapterDayjs}
            adapterLocale={getUserLocale()}
          >
            <DatePicker
              label={cleanLabel}
              value={dateValue}
              onChange={(newValue) => {
                const formattedDate = newValue
                  ? newValue.format("YYYY-MM-DD")
                  : "";
                handleLocalFieldChange(fieldPath, formattedDate);
              }}
              disabled={isDisabled || !restrictions.isFieldEnabled}
              minDate={restrictions.min ? dayjs(restrictions.min) : dayjs()}
              maxDate={restrictions.max ? dayjs(restrictions.max) : undefined}
              slotProps={{
                textField: {
                  size: "small",
                  fullWidth: true,
                  variant: "outlined",
                  required: isRequired,
                  error: hasError,
                  helperText: errorText,
                  sx: {
                    ...commonFieldSx,
                    // Add RTL support for applicable locales
                    direction:
                      getUserLocale().startsWith("ar") ||
                      getUserLocale().startsWith("he") ||
                      getUserLocale().startsWith("fa")
                        ? "rtl"
                        : "ltr",
                  },
                },
              }}
            />
          </LocalizationProvider>
        );
      }

      if (variable?.formVariableName === "Asset") {
        return (
          <AssetAutocompleteField
            variable={{
              ...variable,
              variableValue:
                variable?.variableValue || variableInfo?.DefaultValue || "",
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
            onFieldChange={handleLocalFieldChange}
            onPopulateFields={handlePopulateFields}
            onFetchSuggestions={fetchSuggestions}
            commonFieldSx={commonFieldSx}
          />
        );
      }

      if (formConfig?.dataSource?.type === "api") {
        return (
          <AutocompleteField
            variable={{
              ...variable,
              variableValue:
                variable?.variableValue || variableInfo?.DefaultValue || "",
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
            onFieldChange={(path: any, value: any) => {
              handleLocalFieldChange(path, value);
            }}
            onPopulateFields={handlePopulateFields}
            onFetchSuggestions={fetchSuggestions}
          />
        );
      }

      switch (variable?.variableType) {
        case "object": {
          const options = parseHtmlOptions(variable?.variableValue);

          // Add N/A option for non-required fields
          let finalOptions = [...options];
          if (!variableInfo.IsRequired) {
            finalOptions = [
              // { value: "N/A", label: "N/A", selected: false },
              ...options,
            ];
          }

          const isValidOptionValue = (valueInfo: string) => {
            if (!valueInfo) return false;

            try {
              const parsed = JSON.parse(valueInfo);
              if (
                typeof parsed === "object" &&
                (parsed.hasOwnProperty("IsRequired") ||
                  parsed.hasOwnProperty("MaxLength"))
              ) {
                return false;
              }
            } catch {
              // If it's not valid JSON, it might be a valid string value
            }
            // Check if the value exists in our options
            return finalOptions.some((option) => option.value === valueInfo);
          };

          const selectedValue = variableInfo.DefaultValue
            ? variableInfo.DefaultValue
            : isSiteField
            ? variable?.variableValueInfo || defaultSite?.defaultSite || ""
            : !variableInfo.IsRequired &&
              !isValidOptionValue(variable.variableValueInfo)
            ? "NA"
            : isValidOptionValue(variable.variableValueInfo)
            ? variable?.variableValueInfo
            : variableInfo.DefaultValue || "";

          const cleanLabel = variable?.formVariableLabel.replace(/\*$/, "");

          return (
            <>
              <FormControl
                fullWidth
                error={hasError}
                required={isRequired}
                size="small"
                disabled={isDisabled}
                variant="outlined"
                sx={{
                  ...commonFieldSx,

                  width: "100%",
                  minHeight: "56px", // Ensure consistent height
                  "& .MuiSelect-select": {
                    paddingTop: "8px",
                    paddingBottom: "8px",
                  },
                  // Ensure red asterisk for dropdowns too
                  "& .MuiFormLabel-asterisk": {
                    color: "#f44336", // Red color for required asterisk
                  },
                  "& .MuiInputLabel-asterisk": {
                    color: "#f44336", // Red color for required asterisk
                  },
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
                  label={cleanLabel}
                  sx={{
                    height: "40px", // Consistent height with other fields
                    width: "100%",
                  }}
                >
                  {finalOptions.map((option) => (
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
          const cleanLabel = variable?.formVariableLabel.replace(/\*$/, "");

          return (
            <FormControl
              component="fieldset"
              error={hasError}
              required={isRequired}
              fullWidth
              disabled={isDisabled}
              sx={{
                ...commonFieldSx,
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
                label={
                  <span>
                    {cleanLabel}
                    {isRequired && (
                      <span style={{ color: "#f44336", marginLeft: "2px" }}>
                        {" *"}
                      </span>
                    )}
                  </span>
                }
              />
              <FormHelperText>{errorText}</FormHelperText>
            </FormControl>
          );
        }

        case "date": {
          const cleanLabel = variable.formVariableLabel.replace(/\*$/, "");
          const datePOP = shouldAutofillCreatedDate
            ? CurrentDateANDTime("Date", cardDatamain?.createdOn, siteTimeZone)
            : variable?.variableValue || variableInfo.DefaultValue || "";
          const restrictions = getDateRestrictions(variable, variables);

          // Convert string date to dayjs object for DatePicker
          const dateValue = datePOP ? dayjs(datePOP) : null;

          return (
            <LocalizationProvider
              dateAdapter={AdapterDayjs}
              adapterLocale={getUserLocale()}
            >
              <DatePicker
                label={cleanLabel}
                value={dateValue}
                onChange={(newValue) => {
                  const formattedDate = newValue
                    ? newValue.format("YYYY-MM-DD")
                    : "";
                  handleLocalFieldChange(fieldPath, formattedDate);
                }}
                disabled={isDisabled || !restrictions.isFieldEnabled}
                minDate={
                  restrictions.min
                    ? dayjs(restrictions.min)
                    : variable.formVariableName === "TargetDate"
                    ? dayjs()
                    : undefined
                }
                maxDate={restrictions.max ? dayjs(restrictions.max) : undefined}
                slotProps={{
                  textField: {
                    size: "small",
                    fullWidth: true,
                    variant: "outlined",
                    required: isRequired,
                    error: hasError,
                    helperText: errorText,
                    sx: {
                      ...commonFieldSx,
                      // Add RTL support for applicable locales
                      direction:
                        getUserLocale().startsWith("ar") ||
                        getUserLocale().startsWith("he") ||
                        getUserLocale().startsWith("fa")
                          ? "rtl"
                          : "ltr",
                    },
                  },
                }}
              />
            </LocalizationProvider>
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
             ? CurrentDateANDTime("Time", cardDatamain?.createdOn, siteTimeZone)
              : variable?.variableValue || variableInfo.DefaultValue || "";

            const restrictions = getDateRestrictions(variable, variables);

            // Convert time string to dayjs object for TimePicker
            const timeValue = timePOP ? dayjs(`1970-01-01 ${timePOP}`) : null;

            return (
              <LocalizationProvider
                dateAdapter={AdapterDayjs}
                adapterLocale={getUserLocale()}
              >
                <TimePicker
                  label={cleanLabel}
                  value={timeValue}
                  onChange={(newValue) => {
                    const formattedTime = newValue
                      ? newValue.format("HH:mm")
                      : "";

                    // Apply time restrictions
                    if (
                      restrictions.maxTime &&
                      formattedTime > restrictions.maxTime
                    ) {
                      return; // Don't update if exceeds max
                    }
                    if (
                      restrictions.minTime &&
                      formattedTime < restrictions.minTime
                    ) {
                      return; // Don't update if below min
                    }

                    handleLocalFieldChange(fieldPath, formattedTime);
                  }}
                  disabled={isDisabled || !restrictions.isFieldEnabled}
                  minTime={
                    restrictions.minTime
                      ? dayjs(`1970-01-01 ${restrictions.minTime}`)
                      : dayjs("1970-01-01 00:00")
                  }
                  maxTime={
                    restrictions.maxTime
                      ? dayjs(`1970-01-01 ${restrictions.maxTime}`)
                      : dayjs("1970-01-01 23:59")
                  }
                  slotProps={{
                    textField: {
                      size: "small",
                      fullWidth: true,
                      variant: "outlined",
                      required: isRequired,
                      error: hasError,
                      helperText: errorText,
                      sx: {
                        ...commonFieldSx,
                        // Add RTL support for applicable locales
                        direction:
                          getUserLocale().startsWith("ar") ||
                          getUserLocale().startsWith("he") ||
                          getUserLocale().startsWith("fa")
                            ? "rtl"
                            : "ltr",
                      },
                    },
                  }}
                />
              </LocalizationProvider>
            );
          }

          // Check if field should be number type based on formConfig validation
          const shouldBeNumberField = isNumberField(formConfig);
          const minValue = getMinValue(formConfig);
          const maxValue = getMaxValue(formConfig);

          return (
            <>
              <TextField
                name={fieldPath}
                label={cleanLabel}
                type={shouldBeNumberField ? "number" : "text"}
                value={fieldValue}
                onChange={(e: any) => {
                  let newValue = e.target.value;

                  if (shouldBeNumberField) {
                    // Allow clearing the field
                    if (newValue === "") {
                      handleLocalFieldChange(fieldPath, "");
                      return;
                    }
                    const numValue = Number(newValue);
                    if (!isNaN(numValue)) {
                      const effectiveMinValue = Math.max(0, minValue || 0);
                      if (numValue < effectiveMinValue) {
                        return;
                      }
                      if (maxValue !== null && numValue > maxValue) {
                        return;
                      }
                    }
                  }

                  handleLocalFieldChange(fieldPath, newValue);
                }}
                onKeyDown={(e: any) => {
                  // For number fields, prevent typing minus and other invalid characters
                  if (shouldBeNumberField) {
                    // Prevent minus sign, plus sign, and 'e' (scientific notation)
                    if (
                      e.key === "-" ||
                      e.key === "+" ||
                      e.key === "e" ||
                      e.key === "E"
                    ) {
                      e.preventDefault();
                    }
                  }
                }}
                onPaste={(e: any) => {
                  // For number fields, prevent pasting negative values
                  if (shouldBeNumberField) {
                    const pastedText = e.clipboardData.getData("text");
                    const pastedNumber = Number(pastedText);

                    // Prevent paste if it contains negative values or invalid characters
                    if (
                      pastedText.includes("-") ||
                      pastedText.includes("+") ||
                      pastedText.includes("e") ||
                      pastedText.includes("E") ||
                      (pastedNumber < 0 && !isNaN(pastedNumber))
                    ) {
                      e.preventDefault();
                    }
                  }
                }}
                onBlur={(e: any) => {
                  if (!shouldBeNumberField) {
                    // Trim leading and trailing spaces for text fields only
                    const trimmedValue = e.target.value.trim();
                    if (trimmedValue !== e.target.value) {
                      handleLocalFieldChange(fieldPath, trimmedValue);
                    }
                  }
                }}
                error={hasError}
                helperText={errorText}
                fullWidth
                variant="outlined"
                size="small"
                required={isRequired}
                disabled={isDisabled}
                multiline={textarea && !shouldBeNumberField}
                rows={textarea && !shouldBeNumberField ? 4 : 1}
                inputProps={{
                  ...(shouldBeNumberField && {
                    min: Math.max(0, minValue || 0), // Use the higher of 0 or configured minValue to prevent negative values
                    max: maxValue,
                    step: "any",
                  }),
                }}
                sx={{
                  ...commonFieldSx,
                  height:
                    textarea && !shouldBeNumberField
                      ? "auto"
                      : commonFieldSx.height,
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
      getDateRestrictions,
      isNumberField,
      getMinValue,
      getMaxValue,
      getUserLocale,
    ]
  );

  const renderFormVariables = (variables: FormVariable[], path: string) => {
    if (!variables) {
      return;
    }
    const isMultiline = (v: FormVariable) =>
      v.formVariableName.toLowerCase().includes("description") ||
      v.formVariableName.toLowerCase().includes("details") ||
      v.formVariableName.includes("Scope");

    // const nonMultilineFields = variables.filter((v) => !isMultiline(v));
    // const multilineFields = variables.filter(isMultiline);

    // const orderedVariables = [...nonMultilineFields, ...multilineFields];

    // Disable all fields when activeTab === 5
    const shouldDisableAll = activeTab === 5;

    return (
      <Grid container spacing={2}>
        {variables?.map((variable, _index) => {
          const originalIndex = variables?.findIndex((v) => v === variable);
          const fieldPath = `${path}[${originalIndex}].variableValue`;

          if (variable?.formVariableName === "Site") {
            return renderFormField(
              variable,
              fieldPath,
              variables,
              shouldDisableAll
            );
          } else {
            return (
              <Grid item xs={isMultiline(variable) ? 12 : 4} key={fieldPath}>
                {renderFormField(
                  variable,
                  fieldPath,
                  variables,
                  shouldDisableAll
                )}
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
              <strong>{t("Closedon", { ns: ["AllTickets"] })}</strong>{" "}
              {<FormattedDateTimeGrid  date={Date} showTime={true} siteTimeZone={siteTimeZone} />}
            </Typography>
          ) : (
            <Typography>
              <strong>{t("Openedon", { ns: ["AllTickets"] })}</strong>{" "}
              {<FormattedDateTimeGrid  date={Date} showTime={true} siteTimeZone={siteTimeZone} />}
            </Typography>
          )}

          <Typography>
            <strong>{t("Assigned", { ns: ["AllTickets"] })} : </strong>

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
            <strong>{t("ownerGroup", { ns: ["AllTickets"] })}:</strong>{" "}
            {OwnerGroup}
          </Typography>
          <Typography>
            <strong>{t("Status", { ns: ["AllTickets"] })} :</strong>{" "}
            <ChipGenarater field={status} />
          </Typography>
        </Box>
      </Box>
    );
  };
  const RenderAttachments = useCallback(() => {
    if (!taskAttachments || taskAttachments.length === 0) {
      return null;
    }
    return (
      <Box>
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
                          handleDownload(file.filePath, file.fileName, file.id)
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
      </Box>
    );
  }, [
    taskAttachments,
    buttonTheme.background,
    downloadingFiles,
    handleDownload,
  ]);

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
                            <Typography>
                              {t("NoRecord", { ns: ["AllTickets"] })}
                            </Typography>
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
                          <Typography>
                            {t("NoRecord", { ns: ["AllTickets"] })}
                          </Typography>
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
              ?.sort((a: any, b: any) => b.taskId - a.taskId)
              ?.map((task: any, taskIndex: any) => (
                <Grid item xs={12}>
                  <Box key={taskIndex} sx={{ mb: 3, width: "100%" }}>
                    <Accordion
                      defaultExpanded={false}
                      onChange={(_event, isExpanded) => {
                        if (isExpanded) {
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
                              <Typography>
                                {t("NoRecord", { ns: ["AllTickets"] })}
                              </Typography>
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
                            siteTimeZone={siteTimeZone}
                          />
                          <Box sx={{ mt: 5 }}>
                            <Links
                              FieldName="ticketId"
                                id={id}
                              initialFormData={initialFormData}
                            />
                          </Box>
                        </Box>
                      </AccordionDetails>
                    </Accordion>
                  </Box>
                </Grid>
              ))}
        </Grid>
      );
    },
    [localFormValues, renderFormVariables, RenderAttachments]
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
        bgcolor: "#f5f5f5",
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
          <Typography
            variant="h6"
          >
            {t("TicketId", { ns: ["AllTickets"] })} : #{id}
          </Typography>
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
              borderColor: isActiveTabInRange(activeTab)
                ? currentTheme.text
                : "transparent",
              backgroundColor: isActiveTabInRange(activeTab)
                ? currentTheme.activeBGcolor
                : currentTheme.background,
              color: isActiveTabInRange(activeTab)
                ? currentTheme.text
                : colors.grey[500],
              "&:hover": {
                backgroundColor: isActiveTabInRange(activeTab)
                  ? currentTheme.activeBGcolor
                  : currentTheme.background,
                borderColor: isActiveTabInRange(activeTab)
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
            <span className="rotated-text">
              {t("WORKFLOWS", { ns: ["AllTickets"] })}
            </span>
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
            <Tooltip title={cardDatamain?.title || ""} arrow>
              <Typography
                fontWeight={600}
                fontSize={20}
                sx={{
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  maxWidth: "100%",
                  cursor: "default",
                }}
              >
                {cardDatamain?.title}
              </Typography>
            </Tooltip>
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
                {/* <Typography fontWeight={600} fontSize={15}>
                  {cardDatamain?.type}
                </Typography> */}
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
                    {t("Cancel", { ns: ["AllTickets"] })}
                  </Button>
                )}
            </Box>
            <Typography fontSize={14} sx={{ mb: 1 }}>
              <b>{t("TicketType", { ns: ["AllTickets"] })} :</b>{" "}
              {cardDatamain?.workflowName}
            </Typography>
            <Typography fontSize={14} sx={{ mb: 1 }}>
              <b>{t("createdDate", { ns: ["AllTickets"] })} :</b>{" "}
              {cardDatamain?.createdOn && (
                <FormattedDateTimeGrid 
                  date={cardDatamain?.createdOn}
                  showTime={true}
                  siteTimeZone={siteTimeZone}
                />
              )}
            </Typography>
            <Typography fontSize={14} sx={{ mb: 1 }}>
              <b>{t("Creator", { ns: ["AllTickets"] })} :</b>{" "}
              {cardDatamain?.creator}
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
              <Typography fontSize={14} sx={{ mr: 1 }}>
                <b>{t("TicketStatus", { ns: ["AllTickets"] })} :</b>
              </Typography>
              <ChipGenarater field={cardDatamain?.status} />
            </Box>
            {cardDatamain?.status !== "Pending" && (
              <Typography fontSize={14} sx={{ mb: 1 }}>
                <b>{t("UpdatedDate", { ns: ["AllTickets"] })} :</b>{" "}
                {cardDatamain?.updatedOn && (
                  <FormattedDateTimeGrid 
                    date={cardDatamain?.updatedOn}
                    showTime={true}
                    siteTimeZone={siteTimeZone}
                  />
                )}
              </Typography>
            )}
            <ActivityStats cardDatamain={cardDatamain} />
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
                      {t("Pending", { ns: ["AllTickets"] })}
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
                      {t("Resolved", { ns: ["AllTickets"] })}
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
                    {t("Logs", { ns: ["AllTickets"] })}
                  </Button>

                  {/* <Button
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
                  </Button> */}

                  {/* <Button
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
                  </Button> */}
                  <Button
                    onClick={(e: any) => {
                      handleTabChange(e, 7);
                    }}
                    variant="outlined"
                    color="warning"
                    size="large"
                    sx={{
                      py: 2,
                      borderRadius: 0,
                      textTransform: "none",
                      fontWeight: 600,
                      borderColor:
                        activeTab === 7 ? currentTheme.text : "transparent",
                      backgroundColor:
                        activeTab === 7
                          ? currentTheme.activeBGcolor
                          : currentTheme.background,
                      color:
                        activeTab === 7 ? currentTheme.text : colors.grey[500],
                      "&:hover": {
                        backgroundColor:
                          activeTab === 7
                            ? currentTheme.activeBGcolor
                            : currentTheme.background,
                        borderColor:
                          activeTab === 7 ? currentTheme.text : "transparent",
                      },
                    }}
                  >
                    {t("Costs", { ns: ["AllTickets"] })}
                  </Button>
                  <Button
                    onClick={(e: any) => {
                      handleTabChange(e, 8);
                    }}
                    variant="outlined"
                    color="warning"
                    size="large"
                    sx={{
                      py: 2,
                      borderRadius: 0,
                      textTransform: "none",
                      fontWeight: 600,
                      borderColor:
                        activeTab === 8 ? currentTheme.text : "transparent",
                      backgroundColor:
                        activeTab === 8
                          ? currentTheme.activeBGcolor
                          : currentTheme.background,
                      color:
                        activeTab === 8 ? currentTheme.text : colors.grey[500],
                      "&:hover": {
                        backgroundColor:
                          activeTab === 8
                            ? currentTheme.activeBGcolor
                            : currentTheme.background,
                        borderColor:
                          activeTab === 8 ? currentTheme.text : "transparent",
                      },
                    }}
                  >
                    {t("Relations", { ns: ["AllTickets"] })}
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
                    {t("All", { ns: ["AllTickets"] })}
                  </Button>

                  <Button
                    onClick={(e: any) => {
                      handleTabChange(e, 6);
                    }}
                    variant="outlined"
                    color="warning"
                    size="large"
                    sx={{
                      py: 2,
                      borderRadius: 0,
                      textTransform: "none",
                      fontWeight: 600,
                      borderColor:
                        activeTab === 6 ? currentTheme.text : "transparent",
                      backgroundColor:
                        activeTab === 6
                          ? currentTheme.activeBGcolor
                          : currentTheme.background,
                      color:
                        activeTab === 6 ? currentTheme.text : colors.grey[500],
                      "&:hover": {
                        backgroundColor:
                          activeTab === 6
                            ? currentTheme.activeBGcolor
                            : currentTheme.background,
                        borderColor:
                          activeTab === 6 ? currentTheme.text : "transparent",
                      },
                    }}
                  >
                    {t("Timeline", { ns: ["AllTickets"] })}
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
                            <>
                              {loader
                                ? // <p>loading...</p>
                                  null
                                : renderTaskSection("pendingTask")}
                            </>
                            // <>{renderTaskSection("pendingTask")}</>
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
                            siteTimeZone={siteTimeZone}
                          />
                        </Grid>
                      )}
                      {activeTab === 3 && (
                        <Grid item xs={4}>
                          <Typography>
                            {t("RelationsContent", { ns: ["AllTickets"] })}
                          </Typography>
                        </Grid>
                      )}
                      {activeTab === 4 && (
                        <Grid item xs={4}>
                          <Typography>
                            {t("CostsContent", { ns: ["AllTickets"] })}
                          </Typography>
                        </Grid>
                      )}
                      {activeTab === 5 && (
                        <>
                          {renderTaskSection("pendingTask")}
                          {renderTaskSection("resolvedTask")}
                        </>
                      )}
                      {activeTab === 6 && (
                        <Grid item xs={12}>
                          {/* <ActivityTab
                            ticketId={Number(id)}
                            localFormValues={
                              localFormValues as unknown as LocalFormValues
                            }
                            siteTimeZone={siteTimeZone}
                          /> */}
                        </Grid>
                      )}

                      {activeTab === 7 && (
                        <Grid item xs={12}>
                          <Cost
                            ticketId={Number(id)}
                            taskId={initialFormData?.pendingTask?.taskId}
                          />
                        </Grid>
                      )}
                      {activeTab === 8 && (
                        <Grid item xs={12}>
                          <Relations
                            ticketId={Number(id)}
                            taskId={initialFormData?.pendingTask?.taskId}
                          />
                        </Grid>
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
                                {t("Logs", { ns: ["AllTickets"] })}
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
                              {t("AddLog", { ns: ["AllTickets"] })}
                            </Button>
                          </Box>
                          <Log
                            FieldName="taskId"
                            id={initialFormData?.pendingTask?.taskId}
                            initialFormData={initialFormData}
                            siteTimeZone={siteTimeZone}
                          />
                        </Box>
                        <Divider sx={{ mt: 4 }} />
                        <Box sx={{ p: 1 }}>
                          {(import.meta.env.VITE_APP_NAME !== "ClientPortal" ||
                            cardDatamain?.title === "Client Service Request" ||
                            IsAttachment !== "") && (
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
                                <Box
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 0.5,
                                  }}
                                >
                                  <AttachmentIcon
                                    sx={{ color: "text.primary" }}
                                  />
                                </Box>
                                <Typography sx={{ fontWeight: "bold" }}>
                                  {t("Attachments", { ns: ["AllTickets"] })}
                                </Typography>
                              </Box>
                              <ButtonGroup>
                                <Button
                                  variant="contained"
                                  onClick={handleAddMenuClick}
                                  sx={{
                                    backgroundColor:
                                      currentThemebutton.background,
                                    "&:hover": {
                                      backgroundColor:
                                        currentThemebutton.background,
                                    },
                                  }}
                                >
                                  <AddIcon />
                                </Button>
                              </ButtonGroup>
                              <Menu
                                anchorEl={addMenuAnchorEl}
                                open={addMenuOpen}
                                onClose={handleAddMenuClose}
                                anchorOrigin={{
                                  vertical: "bottom",
                                  horizontal: "right",
                                }}
                                transformOrigin={{
                                  vertical: "top",
                                  horizontal: "right",
                                }}
                              >
                                <MenuItem onClick={handleAddLink}>
                                  <LinkIcon sx={{ mr: 1 }} />
                                  {t("Links", { ns: ["AllTickets"] })}
                                </MenuItem>
                                {(import.meta.env.VITE_APP_NAME !==
                                  "ClientPortal" ||
                                  cardDatamain?.title ===
                                    "Client Service Request" ||
                                  IsAttachment !== "") && (
                                  <MenuItem onClick={handleAddAttachment}>
                                    <AttachmentIcon sx={{ mr: 1 }} />
                                    {t("Attachment", { ns: ["AllTickets"] })}
                                  </MenuItem>
                                )}
                              </Menu>
                            </Box>
                          )}
                          <Links
                            FieldName="ticketId"
                              id={id}  
                            initialFormData={initialFormData}
                          />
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
                            disabled={
                              import.meta.env.VITE_APP_NAME === "ClientPortal"
                                ? !areRequiredFieldsFilled() ||
                                  !TicketSubmittable.canSubmit
                                : !areRequiredFieldsFilled()
                            }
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
                            {t("SaveButton", { ns: ["AllTickets"] })}
                          </Button>
                          <Button
                            onClick={(e: any) => handleSubmit(e, "Complete")}
                            variant="contained"
                            color="primary"
                            disabled={
                              import.meta.env.VITE_APP_NAME === "ClientPortal"
                                ? !areRequiredFieldsFilled() ||
                                  !TicketSubmittable.canSubmit
                                : !areRequiredFieldsFilled()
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
                            {isSubmitting
                              ? t("Submitting...", { ns: ["AllTickets"] })
                              : t("SubmitButton", { ns: ["AllTickets"] })}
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
      <AddLinksModal
        cardDatamain={initialFormData}
        open={isAddLinksModalOpen}
        handleClose={handleCloseAddLinksModal}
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
