import { useCallback, useMemo, useState, memo, useEffect } from "react";
import { FormVariable, TICKET_VARIABLES } from "../constants/TicketsConstants";
import { TextField, Autocomplete, CircularProgress } from "@mui/material";
import ClearIcon from "@mui/icons-material/Clear";
import { useTranslation } from "react-i18next";

export const AutocompleteField = memo(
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
        formConfig?: any; // Pass formConfig if available
      },
      formConfig?: any // Add formConfig as an optional fourth argument
    ) => Promise<void>;
  }) => {
    const [inputValue, setInputValue] = useState("");
    const [isClearing, setIsClearing] = useState(false);
    const [localValue, setLocalValue] = useState<any>(null);
    const [hasFetched, setHasFetched] = useState(false);
    const { t } = useTranslation(["AllTickets", "common"]);

    const currentValue = useMemo(() => {
      if (isClearing) return null;

      // Use localValue if available, otherwise find from suggestions
      if (localValue) return localValue;

      // Don't populate if variable?.variableValue is empty string
      if (!variable?.variableValue || variable?.variableValue.trim() === "")
        return null;

      return (
        suggestions.find(
          (option) =>
            option.assetId?.toString() === variable?.variableValue?.toString()
        ) || null
      );
    }, [variable?.variableValue, suggestions, isClearing, localValue]);

    const setFieldByLabel = (
      variables: any[],
      fieldLabel: string,
      value: string
    ) => {
      const index = variables.findIndex(
        (v: any) =>
          v.formVariableLabel.replace(/\s/g, "") ===
          fieldLabel.replace(/\s/g, "")
      );
      if (index !== -1) {
        const prefix = fieldPath.split("[")[0];
        const path = `${prefix}[${index}].variableValue`;
        onFieldChange(path, value);
      }
    };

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

          // Clear location and description fields
          ClearField(variables);

          setTimeout(() => {
            setIsClearing(false);
          }, 100);
          return;
        }

        // Set new value
        const newValueLabel = newValue.label || "";
        setLocalValue(newValue);
        setInputValue(newValueLabel);
        onFieldChange(fieldPath, newValueLabel);

        // Handle populating other fields
        if (formConfig.populatesFields) {
          onPopulateFields(newValue, formConfig.populatesFields, variables);
        }
        if (newValue && variables) {
          if (newValue.location) {
            setFieldByLabel(
              variables,
              TICKET_VARIABLES.Location,
              newValue.location
            );
          }
          if (newValue.description) {
            setFieldByLabel(
              variables,
              TICKET_VARIABLES.AssetDescription,
              newValue.description
            );
          }
          if (newValue.locationDescription) {
            setFieldByLabel(
              variables,
              TICKET_VARIABLES.LocationDescription,
              newValue.locationDescription
            );
          }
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

    const ClearField = (variables: any) => {
      if (variables) {
        setFieldByLabel(variables, TICKET_VARIABLES.Location, "");
        setFieldByLabel(variables, TICKET_VARIABLES.AssetDescription, "");
        setFieldByLabel(variables, TICKET_VARIABLES.LocationDescription, "");
      }
    };

    const handleInputChange = useCallback(
      (_: any, newInputValue: string) => {
        setInputValue(newInputValue);

        // If input is cleared (empty or just spaces), clear the selection and related fields
        if (!newInputValue || newInputValue.trim() === "") {
          setIsClearing(true);
          setLocalValue(null); // Clear the local value when input is cleared
          onFieldChange(fieldPath, ""); // Clear the main field

          // Clear related fields
          if (formConfig.populatesFields) {
            onPopulateFields(null, formConfig.populatesFields, variables);
          }

          // Clear location field when asset is cleared
          ClearField(variables);

          setTimeout(() => {
            setIsClearing(false);
          }, 100);
          return;
        }

        // Reset clearing state if user starts typing
        if (isClearing) {
          setIsClearing(false);
        }

        const isUserTyping = newInputValue && newInputValue.trim() !== "";
        const hasVariableValue =
          variable?.variableValue && variable?.variableValue.trim() !== "";

        const textQuery = isUserTyping
          ? newInputValue
          : hasVariableValue
          ? variable?.variableValue
          : newInputValue;

        if (
          textQuery &&
          textQuery.length >= (formConfig.dataSource.minChars || 2)
        ) {
          onFetchSuggestions(
            formConfig.dataSource.url || "",
            textQuery,
            formConfig.dataSource,
            formConfig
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
        variable?.variableValue,
        isClearing,
      ]
    );

    const handleOpen = useCallback(() => {
      // Call API when dropdown opens
      const searchValue =
        variable?.variableValue && variable.variableValue.trim() !== ""
          ? variable.variableValue
          : inputValue || "";

      if (formConfig?.dataSource?.type === "api") {
        onFetchSuggestions(
          formConfig.dataSource.url || "",
          searchValue,
          formConfig.dataSource,
          formConfig
        );
      }
    }, [
      variable?.variableValue,
      inputValue,
      formConfig?.dataSource,
      onFetchSuggestions,
      formConfig,
    ]);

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

    // Add useEffect to sync component state with variable?.variableValue changes
    useEffect(() => {
      // If variable?.variableValue is empty, clear all local state
      if (!variable?.variableValue || variable?.variableValue.trim() === "") {
        setLocalValue(null);
        setInputValue("");
        setHasFetched(false);
      } else {
        // If variable has a value, set the input value to match
        setInputValue(variable.variableValue);
      }
    }, [variable?.variableValue]);

    useEffect(() => {
      // Hit API on first render if it's an API-based field
      if (formConfig?.dataSource?.type === "api" && !hasFetched) {
        // Use existing value if available, otherwise use empty string
        const searchValue =
          variable?.variableValue && variable.variableValue.trim() !== ""
            ? variable.variableValue
            : "";

        setInputValue(searchValue);
        setHasFetched(true);

        // Hit API with the search value (empty string or existing value)
        onFetchSuggestions(
          formConfig.dataSource.url || "",
          searchValue,
          formConfig.dataSource,
          formConfig
        );
      }
    }, [
      formConfig?.dataSource?.type,
      formConfig?.dataSource?.url,
      hasFetched,
      onFetchSuggestions,
      formConfig,
    ]);

    return (
      <Autocomplete
        key={`${fieldPath}-${variable?.variableValue || "empty"}`}
        fullWidth
        options={suggestions}
        loading={loading}
        getOptionLabel={getOptionLabel}
        value={currentValue}
        inputValue={inputValue}
        isOptionEqualToValue={isOptionEqualToValue}
        onChange={handleChange}
        onInputChange={handleInputChange}
        onOpen={handleOpen}
        clearOnBlur={false}
        clearOnEscape
        blurOnSelect
        forcePopupIcon
        openOnFocus
        sx={{
          my: 0.1, // Consistent margin top and bottom
          height: "auto",
          // Make required asterisk red
          "& .MuiFormLabel-asterisk": {
            color: "#f44336", // Red color for required asterisk
          },
          "& .MuiInputLabel-asterisk": {
            color: "#f44336", // Red color for required asterisk
          },
        }}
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
        renderOption={(
          props: React.HTMLAttributes<HTMLLIElement>,
          option: any
        ) => (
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
        noOptionsText={t("NoOptionsFound", { ns: ["AllTickets"] })}
        loadingText={t("LoadingOptions", { ns: ["AllTickets"] })}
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
