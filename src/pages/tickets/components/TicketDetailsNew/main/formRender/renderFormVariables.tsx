import { useCallback, useState, useEffect } from "react";
import {
  Box,
  Typography,
  Grid,
  FormControl,
  Select,
  MenuItem,
  FormHelperText,
  FormControlLabel,
  Checkbox,
  TextField,
  Radio,
  RadioGroup,
} from "@mui/material";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { TimePicker } from "@mui/x-date-pickers/TimePicker";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { FormVariable } from "../../../../constants/TicketsConstants";
import { AssetsDropDown } from "./AssetsDropDown";
import { AutocompleteField } from "./AutocompleteField";
import AssetGroupSelect from "./AssetGroupSelect";
import QRCodeScanner from "../QRCodeScanner";
import AssetListCheckbox from "../AssetListCheckbox";
import "./../../ModernTicketInterface.scss";
import { getUserDateFormat } from "../../../../../../components/dateFormat/DateFromat";
import ContentViewer from "../../../ContentViewer";
import { useSelector } from "react-redux";
import { getSiteLocale } from "../../../../../../core/utilities/Misc";
import { formatDateTime } from "../../../../../../core/utilities/localizationUtils";
import { useTranslation } from "react-i18next";
import RichTextEditor from "./RichTextEditor";
import LocationDropdown from "./../../LocationDropdown";

interface RenderFormVariablesProps {
  variables: FormVariable[];
  path: string;
  handlers: any;
  isResolved?: boolean; // Add isResolved prop
  onOpenAssetListModal?: () => void; // Add onOpenAssetListModal prop
}

const renderFormVariables = ({
  variables,
  path,
  handlers,
  isResolved = false, // Default to false
  onOpenAssetListModal,
}: RenderFormVariablesProps) => {
  const [timeErrors, setTimeErrors] = useState<Record<string, string>>({});
  const SiteTimeData = useSelector(
    (store: any) => store.TicketsState.siteTimeZoneData
  );
  const { t } = useTranslation(["common", "AllTickets"]);
  const {
    localFormValues,
    parseVariableInfo,
    checkConditionalRequired,
    checkVisibility,
    isValidJSON,
    CurrentDateANDTime,
    parseFormConfig,
    getDateRestrictions,
    isNumberField,
    getMinValue,
    getMaxValue,
    cardDatamain,
    errors,
    handleLocalFieldChange,
    handlePopulateFields,
    defaultSite,
    suggestions,
    loading,
    fetchSuggestions,
    parseHtmlOptions,
  } = handlers;

  // Normalize date values that are in ISO format to YYYY-MM-DD format
  useEffect(() => {
    if (!variables || !localFormValues) return;

    variables.forEach((variable, index) => {
      if (variable?.variableType === "date") {
        const fieldPath = `${path}[${index}].variableValue`;
        const currentValue = variable?.variableValue || "";

        // Check if the value is in ISO format (contains 'T')
        if (
          currentValue &&
          typeof currentValue === "string" &&
          currentValue.includes("T")
        ) {
          // Extract just the date part (YYYY-MM-DD)
          const normalizedDate = currentValue.split("T")[0];
          // Only update if different
          if (normalizedDate !== currentValue) {
            handleLocalFieldChange(fieldPath, normalizedDate);
          }
        }
      }
    });
  }, [variables, path, localFormValues, handleLocalFieldChange]);
  const cardDatamainState = useSelector(
    (store: any) => store.TicketsState.cardDatamainState
  );
  const reportedByDateAndTime = formatDateTime(
    cardDatamainState.createdOn,
    true,
    SiteTimeData
  );
  const datePickerDateFormat = getUserDateFormat(getSiteLocale(defaultSite));

  // Helper function to set time error for specific field
  const setTimeError = (fieldPath: string, error: string) => {
    setTimeErrors((prev) => ({
      ...prev,
      [fieldPath]: error,
    }));
  };

  // Helper function to clear time error for specific field
  const clearTimeError = (fieldPath: string) => {
    setTimeErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[fieldPath];
      return newErrors;
    });
  };

  // Helper function to normalize time to HH:mm format
  const normalizeTime = (time: string | null | undefined): string | null => {
    if (!time || typeof time !== "string") return null;

    // Remove whitespace
    time = time.trim();

    // Handle empty string
    if (time === "") return null;

    // Handle formats like "HH:mm", "H:mm", "HH:mm:ss", "h:mm AM/PM", etc.
    let normalized: string | null = null;

    // Try to match various time formats
    // Match HH:mm or H:mm format (24-hour)
    const match24Hour = time.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
    if (match24Hour) {
      const hours = parseInt(match24Hour[1], 10);
      const minutes = match24Hour[2];
      if (
        hours >= 0 &&
        hours < 24 &&
        parseInt(minutes, 10) >= 0 &&
        parseInt(minutes, 10) < 60
      ) {
        normalized = `${hours.toString().padStart(2, "0")}:${minutes}`;
      }
    }
    // Match h:mm AM/PM format (12-hour)
    else {
      const match12Hour = time.match(/^(\d{1,2}):(\d{2})\s*(AM|PM|am|pm)$/i);
      if (match12Hour) {
        let hours = parseInt(match12Hour[1], 10);
        const minutes = match12Hour[2];
        const period = match12Hour[3].toUpperCase();

        if (
          hours >= 1 &&
          hours <= 12 &&
          parseInt(minutes, 10) >= 0 &&
          parseInt(minutes, 10) < 60
        ) {
          if (period === "PM" && hours !== 12) {
            hours += 12;
          } else if (period === "AM" && hours === 12) {
            hours = 0;
          }
          normalized = `${hours.toString().padStart(2, "0")}:${minutes}`;
        }
      }
    }

    return normalized;
  };

  // Helper function to convert 24-hour format to 12-hour format with AM/PM
  const formatTimeWithAMPM = (time24: string): string => {
    const normalized = normalizeTime(time24);
    if (!normalized) {
      return time24; // Return as-is if normalization fails
    }

    const [hours, minutes] = normalized.split(":");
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

  const renderResolvedField = (variable: FormVariable, _fieldPath: string) => {
    if (!variable) return null;

    const variableInfo = handlers.parseVariableInfo(variable.variableValueInfo);
    const cleanLabel = variable.formVariableLabel?.replace(/\*$/, "");

    // Get the display value
    let displayValue = "";

    if (variable.formVariableName === "Site") {
      displayValue =
        handlers.defaultSite?.defaultSite || variable.variableValue || "";
    } else if (variable.formVariableName === "RequestorName") {
      displayValue = variable.variableValue || variableInfo?.DefaultValue || "";
    } else if (variable.formVariableName === "RequestorEmail") {
      displayValue = variable.variableValue || variableInfo?.DefaultValue || "";
    } else if (variable.formVariableName === "ReportedBy") {
      displayValue = variable.variableValue || variableInfo?.DefaultValue || "";
    } else if (variable.formVariableName === "CreatedDate") {
      displayValue = variable.variableValue || variableInfo?.DefaultValue || "";
    } else if (variable.formVariableName === "CreatedTime") {
      displayValue = variable.variableValue || variableInfo?.DefaultValue || "";
    } else if (variable.formVariableName === "RequestorPhoneNumber") {
      displayValue = variable.variableValue || variableInfo?.DefaultValue || "";
    } else if (variable.variableType === "object") {
      // For dropdowns, show the selected value
      displayValue =
        variable.variableValueInfo ||
        variable.variableValue ||
        variableInfo?.DefaultValue ||
        "";
    } else if (variable.variableType === "Boolean") {
      displayValue = variable.variableValue === "true" ? "Yes" : "No";
    } else {
      displayValue = variable.variableValue || variableInfo?.DefaultValue || "";
    }

    // Handle empty values
    if (!displayValue || displayValue === "") {
      displayValue = "Not specified";
    }

    if (variable.formVariableName === "RCAPath") {
      return (
        <>
          <ContentViewer
            fieldPath={_fieldPath}
            label={cleanLabel}
            htmlContent={
              variable?.variableValue || variableInfo.DefaultValue || ""
            }
            documentTitle="RCA Body"
            onChange={(value) => {
              handleLocalFieldChange(_fieldPath, value);
            }}
          />
        </>
      );
    }

    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          mb: 2,
          background: "#fff",
        }}
      >
        <Typography
          variant="body2"
          sx={{
            fontWeight: 600,
            color: "#666",
            mb: 0.5,
            fontSize: "0.875rem",
          }}
        >
          {cleanLabel}
        </Typography>
        <Typography
          variant="body1"
          sx={{
            color: "#333",
            fontSize: "1rem",
            wordBreak: "break-word",
            p: 1.5,
            border: "1px solid #e0e0e0",
            borderRadius: 1,
            backgroundColor: "#fafafa",
            minHeight: "40px",
            display: "flex",
            alignItems: "center",
          }}
        >
          {displayValue}
        </Typography>
      </Box>
    );
  };

  const renderFormField = useCallback(
    (variable: FormVariable, fieldPath: string) => {
      // If this is a resolved field, render it as read-only
      if (isResolved) {
        return renderResolvedField(variable, fieldPath);
      }

      // Original form field rendering logic for pending tasks
      if (!variable) {
        return null;
      }

      // Get time error for this specific field
      const timeError = timeErrors[fieldPath] || "";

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

      const extractTimeFromFormattedString = (
        dateTimeString: string
      ): string => {
        if (!dateTimeString) return "";

        // Extract time from common formats: "Date, Time" or "Date Time"
        let timePart = dateTimeString.split(", ")[1] || "";

        if (!timePart) {
          const timeMatch = dateTimeString.match(
            /\b\d{1,2}:\d{2}(?::\d{2})?\s*(AM|PM|am|pm)?\b/i
          );
          timePart = timeMatch ? timeMatch[0] : "";
        }

        const normalized = normalizeTime(timePart);
        return normalized || timePart || "";
      };
      // Visibility logic
      if (!checkVisibility(formConfig, variables)) {
        return null;
      }

      // Handle readOnly with conditions
      let readOnly = false;
      if (isValidJSON(variable?.formConfig)) {
        const formConfig = JSON.parse(variable?.formConfig);
        if (formConfig?.readOnly) {
          readOnly = formConfig.readOnly.default || false;

          // Check conditions if they exist
          if (
            formConfig.readOnly.conditions &&
            Array.isArray(formConfig.readOnly.conditions)
          ) {
            let conditionsMet = false;

            for (const condition of formConfig.readOnly.conditions) {
              const { field, operator } = condition;

              // Find the field in variables array
              const targetVariable = variables.find(
                (v) => v.formVariableName === field
              );

              if (targetVariable) {
                let fieldValue = targetVariable.variableValue;

                // Parse variableValueInfo if needed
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
                switch (operator) {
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

                if (formConfig.readOnly.logic === "and" && conditionMet) {
                  conditionsMet = true;
                  break;
                } else if (formConfig.readOnly.logic === "or" && conditionMet) {
                  conditionsMet = true;
                  break;
                }
              }
            }

            // If conditions are met, override the default readOnly value
            if (conditionsMet) {
              readOnly = !readOnly; // Toggle the default value when conditions are met
            }
          }
        }
      }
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

      const shouldAutofillName =
        isRequestorNameField && !!localFormValues?.userName;
      const shouldAutofillEmail =
        isRequestorEmailField && !!localFormValues?.userEmail;
      const shouldAutofillReportedBy =
        isReportedByField && !!cardDatamain?.creator;
      const shouldAutofillCreatedDate =
        isCreatedDateField &&
        CurrentDateANDTime("Date", cardDatamain?.createdOn);
      const shouldAutofillCreatedTime =
        isCreatedTimeField &&
        extractTimeFromFormattedString(reportedByDateAndTime);

      const fieldValue =
        typeof variable?.variableValue !== "undefined"
          ? variable?.variableValue
          : isSiteField
          ? defaultSite?.defaultSite || ""
          : shouldAutofillName
          ? localFormValues?.userName
          : shouldAutofillEmail
          ? localFormValues?.userEmail
          : shouldAutofillReportedBy
          ? cardDatamain?.creator
          : shouldAutofillCreatedDate
          ? CurrentDateANDTime("Date", cardDatamain?.createdOn)
          : shouldAutofillCreatedTime
          ? extractTimeFromFormattedString(reportedByDateAndTime)
          : variableInfo.DefaultValue || "";

      const isDisabled =
        false || // Disabled is now handled by renderResolvedField
        formConfig?.isDisabled ||
        variableInfo.IsDisabled ||
        readOnly ||
        isSiteField ||
        (shouldAutofillName && isRequestorNameField) ||
        (shouldAutofillEmail && isRequestorEmailField) ||
        (shouldAutofillReportedBy && isReportedByField) ||
        (shouldAutofillCreatedDate && isCreatedDateField) ||
        (shouldAutofillCreatedTime && isCreatedTimeField) ||
        (isRequestorPhoneNumberField && true);

      // Don't show errors for disabled or readOnly fields
      const hasError = Boolean(errors[fieldPath]) && !isDisabled && !readOnly;
      const errorText = (hasError ? errors[fieldPath] : "") || " ";

      // For Boolean fields, also check if it's required and has no value or is explicitly false
      const isBooleanField = variable?.variableType === "Boolean";
      const booleanHasError =
        isBooleanField &&
        isRequired &&
        (!variable?.variableValue ||
          variable.variableValue === "" ||
          variable.variableValue === "false");
      const booleanErrorText = booleanHasError ? "This field is required" : "";

      const commonFieldSx = {
        my: -0.3,
        mx: 0,
        height: "auto",

        display: isSiteField ? "none" : "block",
        "& .MuiFormLabel-asterisk": {
          color: "#f44336",
        },
        "& .MuiInputLabel-asterisk": {
          color: "#f44336",
        },
        "& .MuiInputLabel-root.Mui-focused": {
          color: "#666",
          fontWeight: 500,
        },
        "& .MuiInputLabel-root": {
          position: "static",
          transform: "none",
          marginBottom: "8px",
          fontSize: "0.875rem",
          fontWeight: 600,
          color: "#666",
        },
        "& .MuiInputBase-root": {
          marginTop: 0,
        },
        // ReadOnly styling
        ...(readOnly && {
          "& .MuiInputBase-root": {
            backgroundColor: "#F5F5F5",
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: "#D3D3D3",
            },
            "& .MuiInputBase-input": {
              color: "#A9A9A9",
              cursor: "not-allowed",
            },
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: "#D3D3D3",
            },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderColor: "#D3D3D3",
            },
          },
        }),
      };

      // Date picker for TargetDate
      if (variable?.formVariableName === "TargetDate") {
        let datePOP =
          variable?.variableValue || variableInfo.DefaultValue || "";
        const isValidDate = /^\d{4}-\d{2}-\d{2}$/.test(datePOP);
        if (!isValidDate) {
          datePOP = "";
        }
        const cleanLabel = variable?.formVariableLabel?.replace(/\*$/, "");
        const restrictions = getDateRestrictions(variable, variables);
        const dateValue = datePOP ? dayjs(datePOP) : null;

        return (
          <Box sx={{ display: "flex", flexDirection: "column", mb: 2 }}>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 600,
                color: "#666",
                mb: 1,
                fontSize: "0.875rem",
              }}
            >
              {cleanLabel}
              {isRequired && (
                <span style={{ color: "#f44336", marginLeft: "2px" }}>*</span>
              )}
            </Typography>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DatePicker
                value={dateValue}
                format={datePickerDateFormat}
                onChange={(newValue) => {
                  const formattedDate = newValue
                    ? newValue.format("YYYY-MM-DD")
                    : "";

                  handleLocalFieldChange(fieldPath, formattedDate);

                  // Clear child fields when parent date field changes
                  // Only for date type parent fields
                  if (
                    variable.variableType === "date" &&
                    formConfig?.group?.role === "parent"
                  ) {
                    const childFieldNames = formConfig?.group?.children || [];

                    if (childFieldNames.length > 0) {
                      // Find and clear all child fields
                      childFieldNames.forEach((childFieldName: string) => {
                        const childVariable = variables.find(
                          (v) => v.formVariableName === childFieldName
                        );

                        if (childVariable) {
                          const childIndex = variables.findIndex(
                            (v) => v === childVariable
                          );
                          if (childIndex !== -1) {
                            const childFieldPath = `${path}[${childIndex}].variableValue`;
                            const childInfoPath = `${path}[${childIndex}].variableValueInfo`;

                            // Clear the child field value
                            handleLocalFieldChange(childFieldPath, "");

                            // Also clear variableValueInfo if it's not a validation JSON
                            const childValueInfo =
                              childVariable.variableValueInfo || "";
                            const isValidationJSON =
                              childValueInfo.includes("IsRequired") ||
                              childValueInfo.includes("MaxLength");

                            if (!isValidationJSON && childValueInfo) {
                              handleLocalFieldChange(childInfoPath, "");
                            }
                          }
                        }
                      });
                    }
                  }
                }}
                disabled={isDisabled || !restrictions.isFieldEnabled}
                minDate={restrictions.min ? dayjs(restrictions.min) : dayjs()}
                maxDate={restrictions.max ? dayjs(restrictions.max) : undefined}
                slotProps={{
                  textField: {
                    size: "small",
                    fullWidth: true,
                    variant: "outlined",
                    error: hasError,
                    helperText: errorText,
                    sx: {
                      "& .MuiInputBase-root": {
                        height: "40px",
                        ...(readOnly && {
                          backgroundColor: "#F5F5F5",
                          "& .MuiOutlinedInput-notchedOutline": {
                            borderColor: "#D3D3D3",
                          },
                          "& .MuiInputBase-input": {
                            color: "#A9A9A9",
                            cursor: "not-allowed",
                          },
                          "&:hover .MuiOutlinedInput-notchedOutline": {
                            borderColor: "#D3D3D3",
                          },
                          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                            borderColor: "#D3D3D3",
                          },
                        }),
                      },
                    },
                  },
                }}
              />
            </LocalizationProvider>
          </Box>
        );
      }

      if (variable?.formVariableLabel === "Asset / Asset Group *") {
        const cleanLabel = variable?.formVariableLabel?.replace(/\*$/, "");
        return (
          <>
            {" "}
            <AssetGroupSelect
              value={fieldValue}
              onChange={(value: string) =>
                handleLocalFieldChange(fieldPath, value)
              }
              error={hasError}
              helperText={errorText}
              disabled={isDisabled}
              required={isRequired}
              label={cleanLabel}
              commonFieldSx={commonFieldSx}
              suggestions={suggestions}
              loading={loading}
              onFetchSuggestions={fetchSuggestions}
              formConfig={formConfig}
              onPopulateFields={handlePopulateFields}
              variables={variables}
              onFieldChange={handleLocalFieldChange}
              readOnly={readOnly}
              onOpenAssetListModal={onOpenAssetListModal}
            />
          </>
        );
      }

      // Asset field handling
      if (variable?.formVariableName === "Asset") {
        return (
          <AssetsDropDown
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
            onFieldChange={handleLocalFieldChange}
            onPopulateFields={handlePopulateFields}
            onFetchSuggestions={fetchSuggestions}
            commonFieldSx={commonFieldSx}
            readOnly={readOnly}
          />
        );
      }
      if (variable?.formVariableName === "Location") {
        return (
          <LocationDropdown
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
            onFieldChange={handleLocalFieldChange}
            onPopulateFields={handlePopulateFields}
            onFetchSuggestions={fetchSuggestions}
            commonFieldSx={commonFieldSx}
            readOnly={readOnly}
            isLocation={true}
            visibleColumns={[
              {
                key: "location",
                label: t("Location", { ns: ["AllTickets"] }),
                field: "location",
                width: 4,
              },
              {
                key: "clientAlias",
                label: t("ClientAlias", { ns: ["AllTickets"] }),
                field: "clientLocationAlias",
                width: 4,
              },
              {
                key: "siteAlias",
                label: t("SiteAlias", { ns: ["AllTickets"] }),
                field: "siteLocationAlias",
                width: 4,
              },
            ]}
          />
        );
      }

      // QRCode Scanner
      if (variable?.formVariableName === "Scanner") {
        return (
          <>
            <QRCodeScanner />
          </>
        );
      }

      // Asset / Asset List
      if (variable?.formVariableName === "Attended") {
        return (
          <>
            <AssetListCheckbox
              AllVariable={variables}
              handleLocalFieldChange={handleLocalFieldChange}
              fieldPath={fieldPath}
            />
          </>
        );
      }

      if (
        formConfig?.dataSource?.type === "api" ||
        (formConfig?.dataSource && formConfig?.populatesFields)
      ) {
        // Check readOnly conditions for AutocompleteField
        let isFieldDisabledByReadOnly = false; // Start with false, let readOnly logic determine the state
        let dynamicLabel = variable.formVariableLabel; // Default to original label

        // Handle dynamic label if configured
        if (formConfig?.label?.dynamic && formConfig?.label?.source) {
          const sourceField = variables.find(
            (v) => v.formVariableName === formConfig.label.source
          );

          if (sourceField) {
            // Get source field index to access localFormValues (real-time reactive values)
            const sourceFieldIndex = variables.findIndex(
              (v) => v.formVariableName === formConfig.label.source
            );
            const taskType = fieldPath.includes("pendingTask")
              ? "pendingTask"
              : "resolvedTask";

            // Helper to extract value from variable
            const getValueFromVariable = (varObj: any) => {
              let value = varObj?.variableValue || "";

              // For dropdown (object type) fields, check variableValueInfo
              if (
                (!value || value.trim() === "") &&
                sourceField.variableType === "object"
              ) {
                const valueInfo = varObj?.variableValueInfo;
                if (valueInfo && typeof valueInfo === "string") {
                  try {
                    const parsedInfo = JSON.parse(valueInfo);
                    if (
                      parsedInfo.DefaultValue !== undefined &&
                      !parsedInfo.hasOwnProperty("IsRequired") &&
                      !parsedInfo.hasOwnProperty("MaxLength")
                    ) {
                      value = parsedInfo.DefaultValue;
                    } else if (
                      !parsedInfo.hasOwnProperty("IsRequired") &&
                      !parsedInfo.hasOwnProperty("MaxLength")
                    ) {
                      value = valueInfo;
                    }
                  } catch {
                    value = valueInfo;
                  }
                } else {
                  value = valueInfo || "";
                }
              }
              return value;
            };

            // First try to get value from localFormValues (most current/reactive)
            let sourceValue = "";
            if (
              sourceFieldIndex !== -1 &&
              localFormValues?.[taskType]?.workFlowFormVariables?.[
                sourceFieldIndex
              ]
            ) {
              const sourceVar =
                localFormValues[taskType].workFlowFormVariables[
                  sourceFieldIndex
                ];
              sourceValue = getValueFromVariable(sourceVar);
            }

            // Fallback to variable value if not found in localFormValues
            if (!sourceValue || sourceValue.trim() === "") {
              sourceValue = getValueFromVariable(sourceField);
            }

            // Apply mapping
            if (sourceValue && formConfig.label.mapping) {
              dynamicLabel =
                formConfig.label.mapping[sourceValue] ||
                formConfig.label.mapping.default ||
                variable.formVariableLabel;
            }
          }
        }

        if (formConfig?.readOnly) {
          // Start with default readOnly value
          let shouldBeReadOnly = formConfig.readOnly.default || false;

          // Check conditions if they exist
          if (
            formConfig.readOnly.conditions &&
            Array.isArray(formConfig.readOnly.conditions)
          ) {
            for (const condition of formConfig.readOnly.conditions) {
              const { field, operator } = condition;

              // Find the field in variables array
              const targetVariable = variables.find(
                (v) => v.formVariableName === field
              );

              if (targetVariable) {
                let fieldValue = targetVariable.variableValue;

                // Parse variableValueInfo if needed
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

                // Handle special isEmpty condition
                if (condition.hasOwnProperty("isEmpty")) {
                  const isEmpty =
                    condition.isEmpty === "true" || condition.isEmpty === true;
                  const fieldIsEmpty =
                    !fieldValue ||
                    fieldValue.trim() === "" ||
                    fieldValue === "NA";

                  if (operator === "!=") {
                    // If operator is "!=" and isEmpty is true, then condition is met when field is NOT empty
                    conditionMet = isEmpty ? !fieldIsEmpty : fieldIsEmpty;
                  } else if (operator === "==") {
                    // If operator is "==" and isEmpty is true, then condition is met when field IS empty
                    conditionMet = isEmpty ? fieldIsEmpty : !fieldIsEmpty;
                  }
                } else {
                  // Handle regular value comparisons
                  switch (operator) {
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
                }

                // If condition is met, override the default readOnly value
                if (conditionMet) {
                  shouldBeReadOnly = !shouldBeReadOnly; // Toggle the default value when conditions are met
                  break; // Exit early if any condition is met
                }
              }
            }
          }

          isFieldDisabledByReadOnly = shouldBeReadOnly;
        } else {
          // If no readOnly config, use the original isDisabled
          isFieldDisabledByReadOnly = isDisabled;
        }

        // Create a modified variable with dynamic label
        const modifiedVariable = {
          ...variable,
          variableValue:
            variable?.variableValue || variableInfo?.DefaultValue || "",
          formVariableLabel: dynamicLabel, // Use the dynamic label
        };

        return (
          <AutocompleteField
            variable={modifiedVariable}
            fieldPath={fieldPath}
            variables={variables}
            formConfig={formConfig}
            isRequired={isRequired}
            isDisabled={isFieldDisabledByReadOnly}
            hasError={hasError}
            errorText={errorText}
            suggestions={suggestions}
            onFieldChange={(path: any, value: any) => {
              handleLocalFieldChange(path, value);
            }}
            onPopulateFields={handlePopulateFields}
            onFetchSuggestions={fetchSuggestions}
            readOnly={readOnly}
          />
        );
      }

      // Handle different field types
      switch (variable?.variableType) {
        case "object": {
          const options = parseHtmlOptions(variable?.variableValue);
          let finalOptions = [...options];
          if (!isRequired) {
            const hasNAOption = options.some((opt: any) => opt.value === "NA");
            if (!hasNAOption) {
              finalOptions = [...options];
            }
          }

          const hasNAOption = finalOptions.some(
            (opt: any) => opt.value === "NA"
          );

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
            return finalOptions.some((option) => option.value === valueInfo);
          };

          // Check if variableValueInfo contains validation JSON or actual value
          const valueInfo = variable?.variableValueInfo || "";
          const isValidationJSON =
            valueInfo.includes("IsRequired") ||
            valueInfo.includes("MaxLength") ||
            (valueInfo.includes("{") && valueInfo.includes("}"));

          // Check if formConfig has a valid defaultValue
          const formConfigDefaultValue = formConfig?.defaultValue || null;
          const isFormConfigDefaultValid =
            formConfigDefaultValue &&
            finalOptions.some(
              (option) => option.value === formConfigDefaultValue
            );

          // Helper function to initialize default value if needed
          const initializeDefaultValueIfNeeded = (
            currentValue: string,
            defaultValue: string
          ) => {
            const needsInitialization =
              isFormConfigDefaultValid &&
              currentValue !== defaultValue &&
              (!currentValue || !isValidOptionValue(currentValue));

            if (needsInitialization) {
              const infoPath = fieldPath?.replace(
                "variableValue",
                "variableValueInfo"
              );
              // Use setTimeout to avoid state updates during render
              setTimeout(() => {
                handleLocalFieldChange(infoPath, defaultValue);
              }, 0);
            }
          };

          // Determine selected value with priority order
          let selectedValue = "";

          if (variableInfo.DefaultValue) {
            selectedValue = variableInfo.DefaultValue;
          } else if (isSiteField) {
            selectedValue =
              variable?.variableValueInfo || defaultSite?.defaultSite || "";
          } else if (isValidOptionValue(variable.variableValueInfo)) {
            // It's a valid selected value
            selectedValue = variable.variableValueInfo;
          } else if (isValidationJSON || !variable.variableValueInfo) {
            // It's a validation JSON object or no value set
            if (isFormConfigDefaultValid) {
              selectedValue = formConfigDefaultValue;
              initializeDefaultValueIfNeeded(valueInfo, formConfigDefaultValue);
            } else {
              // For non-required fields with N/A option available, default to N/A
              selectedValue = !isRequired && hasNAOption ? "NA" : "";
            }
          } else {
            // Fallback: use formConfig defaultValue or N/A or empty
            if (isFormConfigDefaultValid) {
              selectedValue = formConfigDefaultValue;
              initializeDefaultValueIfNeeded(
                variable.variableValueInfo,
                formConfigDefaultValue
              );
            } else {
              selectedValue =
                !isRequired && hasNAOption
                  ? "NA"
                  : variableInfo.DefaultValue || "";
            }
          }

          const cleanLabel = variable?.formVariableLabel?.replace(/\*$/, "");

          // Check if this should be rendered as radio buttons
          const shouldRenderAsRadio = isValidJSON(variable?.formConfig)
            ? JSON.parse(variable.formConfig)?.fieldType?.radio === true
            : false;

          // If radio buttons are requested, render them
          if (shouldRenderAsRadio) {
            // Get default value from formConfig if available
            const formConfig = isValidJSON(variable?.formConfig)
              ? JSON.parse(variable.formConfig)
              : {};
            const defaultValue = formConfig?.defaultValue || "";

            // Check if variableValueInfo contains validation JSON or actual selected value
            let currentValue = "";
            const valueInfo = variable?.variableValueInfo || "";

            // Check if it's validation JSON (contains IsRequired, MaxLength, etc.)
            const isValidationJSON =
              valueInfo.includes("IsRequired") ||
              valueInfo.includes("MaxLength") ||
              (valueInfo.includes("{") && valueInfo.includes("}"));

            if (isValidationJSON) {
              // Try to parse the variableValueInfo JSON to get DefaultValue
              let defaultValueFromInfo = "";
              try {
                if (isValidJSON(valueInfo)) {
                  const parsedInfo = JSON.parse(valueInfo);
                  defaultValueFromInfo = parsedInfo?.DefaultValue || "";
                }
              } catch (e) {
                // If parsing fails, ignore
              }

              // Use DefaultValue from variableValueInfo, fallback to formConfig defaultValue
              const finalDefaultValue = defaultValueFromInfo || defaultValue;

              if (finalDefaultValue) {
                currentValue = finalDefaultValue;
                const infoPath = fieldPath?.replace(
                  "variableValue",
                  "variableValueInfo"
                );
                handleLocalFieldChange(infoPath, finalDefaultValue);
              }
            } else {
              currentValue = valueInfo;
            }

            const radioOptions = parseHtmlOptions(variable?.variableValue);

            return (
              <Box sx={{ display: "flex", flexDirection: "column", mb: 2 }}>
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 600,
                    color: "#666",
                    mb: 1,
                    fontSize: "0.875rem",
                  }}
                >
                  {cleanLabel}
                  {isRequired && (
                    <span style={{ color: "#f44336", marginLeft: "2px" }}>
                      *
                    </span>
                  )}
                </Typography>
                <FormControl
                  component="fieldset"
                  error={hasError}
                  disabled={isDisabled || readOnly}
                  sx={{
                    mt: 0.25,
                    height: "auto",
                    // ReadOnly styling
                    ...(readOnly && {
                      "& .MuiFormControlLabel-root": {
                        "& .MuiRadio-root": {
                          color: "#A9A9A9",
                        },
                        "& .MuiFormControlLabel-label": {
                          color: "#A9A9A9",
                        },
                      },
                    }),
                  }}
                >
                  <RadioGroup
                    value={currentValue}
                    onChange={(e) => {
                      if (!readOnly) {
                        const infoPath = fieldPath?.replace(
                          "variableValue",
                          "variableValueInfo"
                        );
                        handleLocalFieldChange(infoPath, e.target.value);
                      }
                    }}
                    name={fieldPath}
                    sx={{
                      display: "flex",
                      flexDirection: "row",
                      gap: 2,
                    }}
                  >
                    {radioOptions.map((option: any) => (
                      <FormControlLabel
                        key={option.value}
                        value={option.value}
                        control={
                          <Radio
                            size="small"
                            sx={{
                              color: "#999",
                              "&.Mui-checked": {
                                color: "#1976d2",
                              },
                              "&:hover": {
                                color: "#666",
                              },
                            }}
                          />
                        }
                        label={
                          <Typography
                            variant="body2"
                            sx={{
                              fontSize: "0.875rem",
                              color:
                                currentValue === option.value
                                  ? "#1976d2"
                                  : "#666",
                              fontWeight:
                                currentValue === option.value ? 500 : 400,
                            }}
                          >
                            {option.label}
                          </Typography>
                        }
                        sx={{
                          margin: 0,
                          "& .MuiFormControlLabel-label": {
                            fontSize: "0.875rem",
                          },
                        }}
                      />
                    ))}
                  </RadioGroup>
                  <FormHelperText>{errorText}</FormHelperText>
                </FormControl>
              </Box>
            );
          }

          // Default dropdown rendering
          return (
            <Box sx={{ display: "flex", flexDirection: "column", mb: 2 }}>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 600,
                  color: "#666",
                  mb: 1,
                  fontSize: "0.875rem",
                }}
              >
                {cleanLabel}
                {isRequired && (
                  <span style={{ color: "#f44336", marginLeft: "2px" }}>*</span>
                )}
              </Typography>
              <FormControl
                fullWidth
                error={hasError}
                className="render-form-field"
                size="small"
                disabled={isDisabled}
                variant="outlined"
                sx={{
                  width: "100%",
                  height: "auto",
                  "& .MuiSelect-select": {
                    paddingTop: "8px",
                    paddingBottom: "8px",
                  },
                }}
              >
                <Select
                  name={fieldPath}
                  value={selectedValue}
                  displayEmpty
                  error={hasError}
                  onChange={(e: any) => {
                    const infoPath = fieldPath?.replace(
                      "variableValue",
                      "variableValueInfo"
                    );

                    handleLocalFieldChange(infoPath, e.target.value);
                  }}
                  MenuProps={{
                    PaperProps: {
                      sx: {
                        boxShadow: "none !important",
                        // Also remove any elevation styling
                        elevation: 0,
                        // Add border if needed for separation
                        border: "1px solid rgba(0, 0, 0, 0.12)",
                      },
                    },
                  }}
                  sx={{
                    height: "40px",
                    width: "100%",
                    ...(hasError && {
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#f44336 !important",
                      },
                      "&:hover .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#f44336 !important",
                      },
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#f44336 !important",
                      },
                    }),
                    ...(readOnly && {
                      backgroundColor: "#F5F5F5",
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#D3D3D3",
                      },
                      "& .MuiSelect-select": {
                        color: "#A9A9A9",
                        cursor: "not-allowed",
                      },
                      "&:hover .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#D3D3D3",
                      },
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#D3D3D3",
                      },
                    }),
                  }}
                  renderValue={(selected) => {
                    if (!selected || selected === "") {
                      return "";
                    }
                    // Find the corresponding label for the selected value
                    const selectedOption = finalOptions.find(
                      (option) => option.value === selected
                    );
                    return selectedOption ? selectedOption.label : selected;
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
            </Box>
          );
        }

        case "Boolean": {
          const isChecked =
            (
              variable?.variableValue ||
              variableInfo.DefaultValue ||
              ""
            ).toLowerCase() === "true";
          const cleanLabel = variable?.formVariableLabel?.replace(/\*$/, "");

          // Use the specific Boolean error handling
          const finalHasError = hasError || booleanHasError;
          const finalErrorText = errorText || booleanErrorText;

          return (
            <Box sx={{ display: "flex", flexDirection: "column", mb: 1 }}>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 600,
                  color: "#666",
                  mb: 0.25,
                  fontSize: "0.875rem",
                }}
              >
                {cleanLabel}
                {isRequired && (
                  <span style={{ color: "#f44336", marginLeft: "2px" }}>*</span>
                )}
              </Typography>
              <FormControl
                component="fieldset"
                error={finalHasError}
                fullWidth
                disabled={isDisabled}
                sx={{
                  mt: 0.25,
                  height: "auto",
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center" }}>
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
                  <Typography
                    variant="body2"
                    sx={{
                      fontSize: "0.875rem",
                      color: isChecked ? "#1976d2" : "#666",
                      fontWeight: isChecked ? 500 : 400,
                      pointerEvents: "none", // Prevent label from being clickable
                    }}
                  >
                    {/* {isChecked ? "Yes" : "No"} */}
                  </Typography>
                </Box>
                <FormHelperText>{finalErrorText}</FormHelperText>
              </FormControl>
            </Box>
          );
        }

        case "date": {
          const cleanLabel = variable.formVariableLabel?.replace(/\*$/, "");
          let datePOP = shouldAutofillCreatedDate
            ? CurrentDateANDTime("Date", cardDatamain?.createdOn)
            : variable?.variableValue || variableInfo.DefaultValue || "";

          // Normalize date format to YYYY-MM-DD if it's in ISO format (e.g., "2030-07-02T09:20:29.267")
          if (datePOP && typeof datePOP === "string") {
            // Check if it's an ISO date string with time
            if (datePOP.includes("T")) {
              // Extract just the date part (YYYY-MM-DD)
              datePOP = datePOP.split("T")[0];
            }
            // Ensure it's in YYYY-MM-DD format
            const dateMatch = datePOP.match(/^(\d{4}-\d{2}-\d{2})/);
            if (dateMatch) {
              datePOP = dateMatch[1];
            }
          }

          const restrictions = getDateRestrictions(variable, variables);
          const dateValue = datePOP ? dayjs(datePOP) : null;

          return (
            <Box sx={{ display: "flex", flexDirection: "column", mb: 2 }}>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 600,
                  color: "#666",
                  mb: 1,
                  fontSize: "0.875rem",
                }}
              >
                {cleanLabel}
                {isRequired && (
                  <span style={{ color: "#f44336", marginLeft: "2px" }}>*</span>
                )}
              </Typography>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <DatePicker
                  value={dateValue}
                  format={datePickerDateFormat}
                  className="render-form-field"
                  onChange={(newValue) => {
                    const formattedDate = newValue
                      ? newValue.format("YYYY-MM-DD")
                      : "";
                    handleLocalFieldChange(fieldPath, formattedDate);

                    // Clear child fields when parent date field changes
                    // Only for date type parent fields
                    if (
                      variable.variableType === "date" &&
                      formConfig?.group?.role === "parent"
                    ) {
                      const childFieldNames = formConfig?.group?.children || [];

                      if (childFieldNames.length > 0) {
                        // Find and clear all child fields
                        childFieldNames.forEach((childFieldName: string) => {
                          const childVariable = variables.find(
                            (v) => v.formVariableName === childFieldName
                          );

                          if (childVariable) {
                            const childIndex = variables.findIndex(
                              (v) => v === childVariable
                            );
                            if (childIndex !== -1) {
                              const childFieldPath = `${path}[${childIndex}].variableValue`;
                              const childInfoPath = `${path}[${childIndex}].variableValueInfo`;

                              // Clear the child field value
                              handleLocalFieldChange(childFieldPath, "");

                              // Also clear variableValueInfo if it's not a validation JSON
                              const childValueInfo =
                                childVariable.variableValueInfo || "";
                              const isValidationJSON =
                                childValueInfo.includes("IsRequired") ||
                                childValueInfo.includes("MaxLength");

                              if (!isValidationJSON && childValueInfo) {
                                handleLocalFieldChange(childInfoPath, "");
                              }
                            }
                          }
                        });
                      }
                    }
                  }}
                  disabled={isDisabled || !restrictions.isFieldEnabled}
                  minDate={
                    restrictions.min
                      ? dayjs(restrictions.min)
                      : variable.formVariableName === "TargetDate"
                      ? dayjs()
                      : undefined
                  }
                  maxDate={
                    restrictions.max ? dayjs(restrictions.max) : undefined
                  }
                  slotProps={{
                    textField: {
                      size: "small",
                      fullWidth: true,
                      variant: "outlined",
                      error: hasError,
                      helperText: errorText,
                      sx: {
                        "& .MuiInputBase-root": {
                          height: "40px",
                          ...(readOnly && {
                            backgroundColor: "#F5F5F5",
                            "& .MuiOutlinedInput-notchedOutline": {
                              borderColor: "#D3D3D3",
                            },
                            "& .MuiInputBase-input": {
                              color: "#A9A9A9",
                              cursor: "not-allowed",
                            },
                            "&:hover .MuiOutlinedInput-notchedOutline": {
                              borderColor: "#D3D3D3",
                            },
                            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                              borderColor: "#D3D3D3",
                            },
                          }),
                        },
                      },
                    },
                  }}
                />
              </LocalizationProvider>
            </Box>
          );
        }

        case "String":
        case "text":
        default: {
          const cleanLabel = variable.formVariableLabel?.replace(/\*$/, "");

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

          if (variable.formVariableName?.includes("Time")) {
            const rawTimeValue = shouldAutofillCreatedTime
              ? extractTimeFromFormattedString(
                  formatDateTime(
                    cardDatamainState.createdOn,
                    true,
                    SiteTimeData
                  )
                )
              : variable?.variableValue || variableInfo.DefaultValue || "";

            const normalizedTime = normalizeTime(rawTimeValue) || "";
            const timeValue = normalizedTime
              ? dayjs(`1970-01-01 ${normalizedTime}`, "YYYY-MM-DD HH:mm", true)
              : null;

            const restrictions = getDateRestrictions(variable, variables);
            const normalizedMaxTime = restrictions.maxTime
              ? normalizeTime(restrictions.maxTime)
              : null;
            const normalizedMinTime = restrictions.minTime
              ? normalizeTime(restrictions.minTime)
              : null;

            return (
              <Box sx={{ display: "flex", flexDirection: "column", mb: 2 }}>
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 600,
                    color: "#666",
                    mb: 1,
                    fontSize: "0.875rem",
                  }}
                >
                  {cleanLabel}
                  {isRequired && (
                    <span style={{ color: "#f44336", marginLeft: "2px" }}>
                      *
                    </span>
                  )}
                </Typography>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <TimePicker
                    value={timeValue}
                    format="HH:mm"
                    ampm={false}
                    onChange={(newValue) => {
                      const formattedTime = newValue?.format("HH:mm") || "";

                      if (!formattedTime) {
                        clearTimeError(fieldPath);
                        handleLocalFieldChange(fieldPath, "");
                        return;
                      }

                      // Validate against restrictions (dayjs format is always HH:mm, so no need to normalize)
                      if (
                        normalizedMaxTime &&
                        formattedTime >= normalizedMaxTime
                      ) {
                        setTimeError(
                          fieldPath,
                          `Actual Time must be before Reported Time (${formatTimeWithAMPM(
                            normalizedMaxTime
                          )})`
                        );
                      } else if (
                        normalizedMinTime &&
                        formattedTime <= normalizedMinTime
                      ) {
                        setTimeError(
                          fieldPath,
                          `Actual Time must be after Reported Time (${formatTimeWithAMPM(
                            normalizedMinTime
                          )})`
                        );
                      } else {
                        clearTimeError(fieldPath);
                      }

                      handleLocalFieldChange(fieldPath, formattedTime);
                    }}
                    disabled={isDisabled || !restrictions.isFieldEnabled}
                    shouldDisableTime={(timeValue) => {
                      if (!normalizedMaxTime && !normalizedMinTime)
                        return false;

                      const time24 = timeValue.format("HH:mm");
                      if (normalizedMaxTime && time24 >= normalizedMaxTime)
                        return true;
                      if (normalizedMinTime && time24 <= normalizedMinTime)
                        return true;
                      return false;
                    }}
                    slotProps={{
                      textField: {
                        size: "small",
                        fullWidth: true,
                        variant: "outlined",
                        error: hasError || Boolean(timeError), // Include time error
                        helperText: timeError || errorText, // Show time error first
                        sx: {
                          "& .MuiInputBase-root": {
                            height: "40px",
                            ...(readOnly && {
                              backgroundColor: "#F5F5F5",
                              "& .MuiOutlinedInput-notchedOutline": {
                                borderColor: "#D3D3D3",
                              },
                              "& .MuiInputBase-input": {
                                color: "#A9A9A9",
                                cursor: "not-allowed",
                              },
                              "&:hover .MuiOutlinedInput-notchedOutline": {
                                borderColor: "#D3D3D3",
                              },
                              "&.Mui-focused .MuiOutlinedInput-notchedOutline":
                                {
                                  borderColor: "#D3D3D3",
                                },
                            }),
                          },
                        },
                      },
                      popper: {
                        sx: {
                          "& .MuiPickersToolbar-root .MuiTypography-root": {
                            color: "#000000 !important",
                          },
                          "& .MuiTimeClock-section button.Mui-selected": {
                            backgroundColor: "#E0E0E0 !important",
                            color: "#000000 !important",
                            "& .MuiTypography-root": {
                              color: "#000000 !important",
                            },
                          },
                          "& .MuiButtonBase-root.Mui-selected": {
                            backgroundColor: "#E0E0E0 !important",
                            color: "#000000 !important",
                            "& .MuiTypography-root": {
                              color: "#000000 !important",
                            },
                          },
                        },
                      },
                    }}
                  />
                </LocalizationProvider>
              </Box>
            );
          }

          const shouldBeNumberField = isNumberField(formConfig);
          const minValue = getMinValue(formConfig);
          const maxValue = getMaxValue(formConfig);

          // Render rich text editor component when textarea is true
          if (textarea && !shouldBeNumberField) {
            return (
              <RichTextEditor
                key={fieldPath}
                value={fieldValue || ""}
                onChange={(newValue) => {
                  handleLocalFieldChange(fieldPath, newValue);
                }}
                label={cleanLabel}
                isRequired={isRequired}
                hasError={hasError}
                errorText={errorText}
                isDisabled={isDisabled}
                readOnly={readOnly}
                fieldPath={fieldPath}
              />
            );
          }

          // Render regular TextField for non-textarea fields
          return (
            <Box sx={{ display: "flex", flexDirection: "column", mb: 2 }}>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 600,
                  color: "#666",
                  mb: 1,
                  fontSize: "0.875rem",
                }}
              >
                {cleanLabel}
                {isRequired && (
                  <span style={{ color: "#f44336", marginLeft: "2px" }}>*</span>
                )}
              </Typography>
              <TextField
                name={fieldPath}
                className="render-form-field"
                type={shouldBeNumberField ? "number" : "text"}
                value={fieldValue}
                onChange={(e: any) => {
                  let newValue = e.target.value;

                  if (shouldBeNumberField) {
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
                  if (shouldBeNumberField) {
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
                  if (shouldBeNumberField) {
                    const pastedText = e.clipboardData.getData("text");
                    const pastedNumber = Number(pastedText);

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
                disabled={isDisabled}
                inputProps={{
                  maxLength: 500,
                  ...(shouldBeNumberField && {
                    min: Math.max(0, minValue || 0),
                    max: maxValue,
                    step: "any",
                  }),
                }}
                sx={{
                  "& .MuiInputBase-root": {
                    height: "40px",
                    ...(readOnly && {
                      backgroundColor: "#F5F5F5",
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#D3D3D3",
                      },
                      "& .MuiInputBase-input": {
                        color: "#A9A9A9",
                        cursor: "not-allowed",
                      },
                      "&:hover .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#D3D3D3",
                      },
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#D3D3D3",
                      },
                    }),
                  },
                }}
              />
            </Box>
          );
        }
      }
    },
    [
      isResolved,
      timeErrors, // Add timeErrors to dependencies
      handlers,
      variables, // This should trigger re-render when variables change
      localFormValues,
      cardDatamain,
      errors,
      handleLocalFieldChange,
      CurrentDateANDTime,
      defaultSite,
      parseVariableInfo,
      parseFormConfig,
      checkConditionalRequired,
      checkVisibility,
      isValidJSON,
      isNumberField,
      getMinValue,
      getMaxValue,
      getDateRestrictions,
      parseHtmlOptions,
      suggestions,
      loading,
      handlePopulateFields,
      fetchSuggestions,
    ]
  );

  // Helper function to process fields in order and group parent-child relationships
  const processFieldsInOrder = (variables: FormVariable[]) => {
    const processedFields = new Set<string>();
    const result: Array<{
      type: "parent-child" | "standalone";
      parent?: FormVariable;
      children?: FormVariable[];
      field?: FormVariable;
    }> = [];

    variables.forEach((variable) => {
      if (!variable || processedFields.has(variable?.formVariableName)) return;

      const formConfig = parseFormConfig(variable?.formConfig);

      // Check if this is a parent field
      if (formConfig?.group?.role === "parent" && formConfig?.group?.id) {
        const groupId = formConfig.group.id;
        const children: FormVariable[] = [];

        // Find all child fields for this parent
        variables.forEach((childVariable) => {
          if (processedFields.has(childVariable.formVariableName)) return;

          const childFormConfig = parseFormConfig(childVariable.formConfig);
          if (
            childFormConfig?.group?.role === "child" &&
            childFormConfig?.group?.parent === variable.formVariableName &&
            childFormConfig?.group?.id === groupId
          ) {
            children.push(childVariable);
            processedFields.add(childVariable.formVariableName);
          }
        });

        // Add parent-child group to result
        result.push({
          type: "parent-child",
          parent: variable,
          children: children,
        });
        processedFields.add(variable.formVariableName);
      } else if (formConfig?.group?.role === "child") {
        // This is a child field that wasn't processed yet (orphaned child)
        result.push({
          type: "standalone",
          field: variable,
        });
        processedFields.add(variable?.formVariableName);
      } else {
        // This is a standalone field
        result.push({
          type: "standalone",
          field: variable,
        });
        processedFields?.add(variable?.formVariableName);
      }
    });

    return result;
  };

  // Helper function to render a parent field with its child fields inline
  const renderParentFieldWithChildren = (
    parentVariable: FormVariable,
    parentFieldPath: string,
    children: FormVariable[],
    path: string
  ) => {
    // Check if any child fields are visible based on their conditions
    const visibleChildren = children.filter((childVariable) => {
      const childFormConfig = parseFormConfig(childVariable.formConfig);
      return checkVisibility(childFormConfig, variables);
    });

    const hasVisibleChildren = visibleChildren.length > 0;

    return (
      <Box
        sx={{
          display: "flex",
          alignItems: "flex-start",
          width: "100%",
          gap: 0, // No gap between parent and child fields
        }}
      >
        {/* Parent Field - Takes full width if no visible children, 50% if visible children exist */}
        <Box
          sx={{
            flex: hasVisibleChildren ? "0 0 50%" : "0 0 100%",
            minWidth: 0,
            paddingRight: hasVisibleChildren ? 1 : 0, // Only add padding if visible children exist
          }}
        >
          {renderFormField(parentVariable, parentFieldPath)}
        </Box>

        {/* Child Fields - Only render if visible children exist, takes 50% of space */}
        {hasVisibleChildren && (
          <Box
            sx={{
              flex: "0 0 50%",
              minWidth: 0,
              paddingLeft: 1, // Small padding to prevent fields from touching
            }}
          >
            {visibleChildren.map((childVariable, childIndex) => {
              const childOriginalIndex = variables?.findIndex(
                (v) => v === childVariable
              );
              const childFieldPath = `${path}[${childOriginalIndex}].variableValue`;

              return (
                <Box key={`${childFieldPath}-${childIndex}`}>
                  {renderFormField(childVariable, childFieldPath)}
                </Box>
              );
            })}
          </Box>
        )}
      </Box>
    );
  };

  const renderFormVariables = (variables: FormVariable[], path: string) => {
    if (!variables) {
      return null;
    }

    // For resolved fields, always create a 2-column grid layout
    if (isResolved) {
      // Filter out hidden fields first
      const visibleVariables =
        variables?.filter((variable) => {
          // Hide Site field in resolved view
          if (variable?.formVariableName === "Site") {
            return false;
          }

          // Check visibility for other fields
          const formConfig = parseFormConfig(variable.formConfig);
          return checkVisibility(formConfig, variables);
        }) || [];

      return (
        <Grid
          container
          spacing={2}
          sx={{
            background: "#fff",
            "& > .MuiGrid-item": {
              paddingTop: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "stretch",
            },
            "& .css-1rplq84": { marginBottom: "0 !important" },
            "& [class*='css-1rplq84']": { marginBottom: "0 !important" },
          }}
        >
          {visibleVariables?.map((variable, _index) => {
            const originalIndex = variables?.findIndex((v) => v === variable);
            const fieldPath = `${path}[${originalIndex}].variableValue`;

            // Responsive grid layout for resolved fields - full width on mobile, 2-column on desktop
            return (
              <Grid item xs={12} sm={6} key={fieldPath}>
                {renderResolvedField(variable, fieldPath)}
              </Grid>
            );
          })}
        </Grid>
      );
    }

    // Process fields in order and group parent-child relationships
    const processedFields = processFieldsInOrder(variables);

    // Filter visible fields
    const visibleProcessedFields = processedFields.filter((item) => {
      if (item.type === "parent-child") {
        if (!item.parent) return false;
        const parentFormConfig = parseFormConfig(item.parent.formConfig);
        const isParentVisible = checkVisibility(parentFormConfig, variables);

        // Also check if any children are visible
        const hasVisibleChildren =
          item.children?.some((child: FormVariable) => {
            if (!child) return false;
            const childFormConfig = parseFormConfig(child.formConfig);
            return checkVisibility(childFormConfig, variables);
          }) || false;

        return isParentVisible || hasVisibleChildren;
      } else {
        if (!item.field) return false;
        const formConfig = parseFormConfig(item.field.formConfig);
        return checkVisibility(formConfig, variables);
      }
    });

    return (
      <Grid
        container
        spacing={2}
        p={2}
        sx={{
          "& > .MuiGrid-item": {
            paddingTop: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "stretch",
          },
          "& .css-1rplq84": { marginBottom: "0 !important" },
          "& [class*='css-1rplq84']": { marginBottom: "0 !important" },
        }}
      >
        {/* Render fields in order */}
        {visibleProcessedFields.map((item) => {
          if (item.type === "parent-child" && item.parent) {
            // Render parent field with children inline in the same grid item
            const parentIndex = variables?.findIndex((v) => v === item.parent);
            if (parentIndex === -1 || !item.parent) return null;

            const parentFieldPath = `${path}[${parentIndex}].variableValue`;

            if (item.parent.formVariableName === "Site") {
              return renderParentFieldWithChildren(
                item.parent,
                parentFieldPath,
                item.children || [],
                path
              );
            } else {
              // Responsive grid layout - full width on mobile, 2-column on desktop
              return (
                <Grid item xs={12} sm={6} key={parentFieldPath}>
                  {renderParentFieldWithChildren(
                    item.parent,
                    parentFieldPath,
                    item.children || [],
                    path
                  )}
                </Grid>
              );
            }
          } else {
            // Render standalone field
            if (!item.field) return null;
            const variable = item.field;
            const originalIndex = variables?.findIndex((v) => v === variable);
            if (originalIndex === -1) return null;

            const fieldPath = `${path}[${originalIndex}].variableValue`;

            if (variable?.formVariableName === "Site") {
              return renderFormField(variable, fieldPath);
            } else {
              // Responsive grid layout - full width on mobile, 2-column on desktop
              return (
                <Grid item xs={12} sm={6} key={fieldPath}>
                  {renderFormField(variable, fieldPath)}
                </Grid>
              );
            }
          }
        })}
      </Grid>
    );
  };

  return (
    <Box
      className="tickets-tab"
      sx={{
        background: "#fff",
        "& .css-1rplq84": { marginBottom: "0 !important" },
        "& [class*='css-1rplq84']": { marginBottom: "0 !important" },
      }}
    >
      {variables && variables.length > 0 ? (
        renderFormVariables(variables, path)
      ) : (
        <Box sx={{ display: "flex", justifyContent: "center" }}>
          <Typography>No form variables found</Typography>
        </Box>
      )}
    </Box>
  );
};

export default renderFormVariables;
