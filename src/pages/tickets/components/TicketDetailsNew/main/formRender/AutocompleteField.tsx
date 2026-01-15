import { useCallback, useMemo, useState, memo, useEffect, useRef } from "react";
import {
  FormVariable,
  TICKET_VARIABLES,
} from "../../../../constants/TicketsConstants";
import {
  TextField,
  Autocomplete,
  CircularProgress,
  Box,
  Typography,
} from "@mui/material";
import ClearIcon from "@mui/icons-material/Clear";
import { useTranslation } from "react-i18next";
import { setTypeIncidentId } from "../../../../redux/TicketsRedux";
import { useDispatch } from "react-redux";

export const AutocompleteField = memo(
  ({
    variable,
    fieldPath,

    variables,
    formConfig,
    isRequired,
    isDisabled,
    hasError,
    errorText,
    // suggestions,
    onFieldChange,
    onPopulateFields,
    onFetchSuggestions,
    readOnly = false,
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
    readOnly?: boolean;
  }) => {
    const [inputValue, setInputValue] = useState("");
    const [isClearing, setIsClearing] = useState(false);
    const [localValue, setLocalValue] = useState<any>(null);
    const [localSuggestions, setLocalSuggestions] = useState<any[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [localLoading, setLocalLoading] = useState(false);
    const isUpdatingRef = useRef(false); // Track if we're updating to prevent loops
    const lastSyncedValueRef = useRef<string>(""); // Track last synced value to prevent unnecessary updates

    const dispatch = useDispatch();
    const { t } = useTranslation(["AllTickets", "common"]);

    // Prevent scrolling when dropdown is open
    useEffect(() => {
      if (isOpen) {
        // Store original overflow values
        const originalBodyOverflow = document.body.style.overflow;
        const originalHtmlOverflow = document.documentElement.style.overflow;

        // Prevent body and html scroll
        document.body.style.overflow = "hidden";
        document.documentElement.style.overflow = "hidden";

        // Prevent scroll on common container selectors
        const scrollableSelectors = [
          ".main-content",
          ".content-area",
          ".scrollable-container",
          "[data-scrollable]",
          ".MuiBox-root",
          ".MuiContainer-root",
        ];

        const scrollableElements = scrollableSelectors
          .map((selector) => document.querySelector(selector))
          .filter(Boolean);

        scrollableElements.forEach((element) => {
          if (element) {
            (element as HTMLElement).style.overflow = "hidden";
          }
        });

        // Prevent scroll with wheel and touch events
        const preventScroll = (e: Event) => {
          // Allow scroll inside the dropdown menu
          const target = e.target as HTMLElement;
          const dropdownMenu = document.querySelector(
            ".MuiAutocomplete-popper"
          );
          if (dropdownMenu && dropdownMenu.contains(target)) {
            return; // Allow scrolling inside dropdown
          }
          e.preventDefault();
          e.stopPropagation();
        };

        // Add event listeners
        document.addEventListener("wheel", preventScroll, { passive: false });
        document.addEventListener("touchmove", preventScroll, {
          passive: false,
        });

        // Cleanup function
        return () => {
          document.body.style.overflow = originalBodyOverflow;
          document.documentElement.style.overflow = originalHtmlOverflow;
          scrollableElements.forEach((element) => {
            if (element) {
              (element as HTMLElement).style.overflow = "";
            }
          });
          document.removeEventListener("wheel", preventScroll);
          document.removeEventListener("touchmove", preventScroll);
        };
      }
    }, [isOpen]);

    // Create a local fetch function that updates only this component's suggestions
    const fetchLocalSuggestions = useCallback(
      async (url: string, keyword: string, param: any, formConfig?: any) => {
        try {
          setLocalLoading(true); // Set local loading state
          setLocalSuggestions([]); // Clear previous suggestions

          const result = await onFetchSuggestions(
            url,
            keyword,
            param,
            formConfig
          );

          // The result should be the suggestions array returned by the API
          if (Array.isArray(result)) {
            setLocalSuggestions(result);
          }
          return result;
        } catch (error) {
          console.error("Error fetching local suggestions:", error);
          setLocalSuggestions([]);
          return [];
        } finally {
          setLocalLoading(false); // Clear local loading state
        }
      },
      [onFetchSuggestions]
    );

    // Get valueField and textField from dataSource config
    const valueField = formConfig?.dataSource?.valueField || "id";
    const textField = formConfig?.dataSource?.textField || "label";

    // Parse formConfig from variable.formConfig (JSON string) and check FreeText
    const parsedFormConfig = useMemo(() => {
      try {
        return variable?.formConfig ? JSON.parse(variable.formConfig) : null;
      } catch {
        return null;
      }
    }, [variable?.formConfig]);
    
    const isFreeTextDisabled = parsedFormConfig?.FreeText === false;

    // Helper to find option by value
    const findOptionByValue = useCallback(
      (searchValue: string, suggestions: any[]) => {
        if (!searchValue || !suggestions.length) return null;

        // Try valueField first
        let option = suggestions.find(
          (opt) =>
            String(opt[valueField] || opt.value || "") === String(searchValue)
        );

        // Fallback to textField (backward compatibility)
        if (!option) {
          option = suggestions.find(
            (opt) =>
              String(opt[textField] || opt.label || opt.text || "") ===
              String(searchValue)
          );
        }

        // Fallback to id/assetId
        if (!option) {
          option = suggestions.find(
            (opt) => String(opt.id || opt.assetId || "") === String(searchValue)
          );
        }

        return option || null;
      },
      [valueField, textField]
    );

    const currentValue = useMemo(() => {
      if (isClearing) return null;
      if (localValue) return localValue;
      if (!variable?.variableValue?.trim()) return null;

      return findOptionByValue(variable.variableValue, localSuggestions);
    }, [
      isClearing,
      localValue,
      variable?.variableValue,
      localSuggestions,
      findOptionByValue,
    ]);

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

    const clearFieldByName = useCallback(
      (fieldName: string) => {
        const fieldIndex = variables.findIndex(
          (v: any) => v.formVariableName === fieldName
        );
        if (fieldIndex !== -1) {
          const prefix = fieldPath.split("[")[0];
          const fieldPathToClear = `${prefix}[${fieldIndex}].variableValue`;
          onFieldChange(fieldPathToClear, "");
        }
      },
      [variables, fieldPath, onFieldChange]
    );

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

        // Extract valueField and textField values
        const valueToStore = String(
          newValue[valueField] ?? newValue.value ?? newValue.id ?? ""
        );
        const textToDisplay = String(
          newValue[textField] ??
            newValue.label ??
            newValue.text ??
            newValue.assetName ??
            ""
        );

        // Set updating flag and reset sync tracking
        isUpdatingRef.current = true;
        lastSyncedValueRef.current = valueToStore;
        setLocalValue(newValue);
        setInputValue(textToDisplay);
        onFieldChange(fieldPath, valueToStore);

        // Reset flag after state settles
        setTimeout(() => {
          isUpdatingRef.current = false;
        }, 300);

        // Handle populating other fields
        if (formConfig.populatesFields) {
          onPopulateFields(newValue, formConfig.populatesFields, variables);
        }
        // this static thing should be replaced when we update the config

        if (
          formConfig.populatesFields[0].targetField === "TYPEINCIDENT" ||
          formConfig.populatesFields[0].targetField === "EventType"
        ) {
          dispatch(setTypeIncidentId(newValue.id));

          // Clear SecurityAlarmType field when TYPEINCIDENT is set
          clearFieldByName("SecurityAlarmType");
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
        valueField,
        textField,
        clearFieldByName,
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
      (_: any, newInputValue: string, reason?: string) => {
        // If FreeText is disabled, prevent typing/searching - only allow clearing
        if (isFreeTextDisabled) {
          // Only allow clearing the field (when user clicks clear button or reason is 'clear')
          if (reason === "clear" || !newInputValue || newInputValue.trim() === "") {
            setIsClearing(true);
            setLocalValue(null);
            setInputValue("");
            onFieldChange(fieldPath, "");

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
          
          // Prevent any input changes - restore the previous input value immediately
          const currentText = currentValue
            ? String(
                currentValue[textField] ??
                  currentValue.label ??
                  currentValue.text ??
                  currentValue.assetName ??
                  ""
              )
            : inputValue || "";
          
          // Restore the previous value
          setInputValue(currentText);
          return;
        }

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
          fetchLocalSuggestions(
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
        fetchLocalSuggestions,
        variable?.variableValue,
        isClearing,
        currentValue,
        textField,
        inputValue,
        isFreeTextDisabled,
      ]
    );

    const handleOpen = useCallback(() => {
      setIsOpen(true);
      // Always call API when dropdown opens to get fresh data
      const searchValue =
        variable?.variableValue && variable.variableValue.trim() !== ""
          ? variable.variableValue
          : inputValue || "";

      if (formConfig?.dataSource?.type === "api") {
        fetchLocalSuggestions(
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
      fetchLocalSuggestions,
      formConfig,
    ]);

    // Load suggestions on mount if there's an existing value
    useEffect(() => {
      if (
        formConfig?.dataSource?.type === "api" &&
        variable?.variableValue &&
        variable.variableValue.trim() !== "" &&
        localSuggestions.length === 0
      ) {
        // Load suggestions to match existing value
        fetchLocalSuggestions(
          formConfig.dataSource.url || "",
          "",
          formConfig.dataSource,
          formConfig
        );
      }
    }, [
      formConfig?.dataSource,
      variable?.variableValue,
      localSuggestions.length,
      fetchLocalSuggestions,
    ]);

    const handleClose = useCallback(() => {
      setIsOpen(false);
    }, []);

    const getOptionLabel = useCallback(
      (option: any) => {
        if (!option) return "";
        return String(
          option[textField] ??
            option[formConfig?.populatesFields?.[0]?.sourceProperty] ??
            option.label ??
            option.text ??
            option.assetName ??
            ""
        );
      },
      [formConfig?.populatesFields, textField]
    );

    const isOptionEqualToValue = useCallback(
      (option: any, value: any) => {
        if (!option || !value) return false;
        const optionValue = String(
          option[valueField] ??
            option.value ??
            option.id ??
            option.assetId ??
            ""
        );
        const valueToCompare =
          typeof value === "object"
            ? String(
                value[valueField] ??
                  value.value ??
                  value.id ??
                  value.assetId ??
                  ""
              )
            : String(value ?? "");
        return optionValue === valueToCompare;
      },
      [valueField]
    );

    // Reset isClearing when component unmounts
    useEffect(() => {
      return () => {
        setIsClearing(false);
        setLocalValue(null);
      };
    }, []);

    // Sync input value when variableValue or suggestions change
    useEffect(() => {
      if (isUpdatingRef.current || isClearing) return;

      const storedValue = variable?.variableValue?.trim() || "";
      const hasSuggestions = localSuggestions.length > 0;

      // Skip if already processed this value
      if (lastSyncedValueRef.current === storedValue && hasSuggestions) {
        return;
      }

      if (!storedValue) {
        if (lastSyncedValueRef.current) {
          setLocalValue(null);
          setInputValue("");
          lastSyncedValueRef.current = "";
        }
        return;
      }

      // Only process if we have suggestions or if value changed
      if (!hasSuggestions) return;

      const matchedOption = findOptionByValue(storedValue, localSuggestions);

      if (matchedOption) {
        const optionValue = String(
          matchedOption[valueField] ?? matchedOption.value ?? ""
        );
        const optionText = String(
          matchedOption[textField] ??
            matchedOption.label ??
            matchedOption.text ??
            ""
        );

        // Convert textField to valueField if needed (one-time conversion)
        if (
          optionText === storedValue &&
          optionValue &&
          optionValue !== storedValue
        ) {
          isUpdatingRef.current = true;
          lastSyncedValueRef.current = optionValue;
          setTimeout(() => {
            onFieldChange(fieldPath, optionValue);
            setTimeout(() => {
              isUpdatingRef.current = false;
            }, 200);
          }, 0);
          return;
        }

        // Update display text
        const displayText = optionText || storedValue;
        setInputValue(displayText);
        lastSyncedValueRef.current = storedValue;
      } else {
        // Fallback: show stored value if option not found
        setInputValue(storedValue);
        lastSyncedValueRef.current = storedValue;
      }
    }, [
      variable?.variableValue,
      localSuggestions,
      findOptionByValue,
      valueField,
      textField,
      fieldPath,
      onFieldChange,
      isClearing,
    ]);

    const cleanLabel = variable.formVariableLabel.replace(/\*$/, "");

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
        <Autocomplete
          key={`${fieldPath}-${variable?.formVariableName || "unknown"}-${
            variable?.variableValue || "empty"
          }`}
          fullWidth
          options={localSuggestions}
          loading={localLoading}
          getOptionLabel={getOptionLabel}
          value={currentValue}
          inputValue={inputValue}
          isOptionEqualToValue={isOptionEqualToValue}
          onChange={handleChange}
          onInputChange={handleInputChange}
          onOpen={handleOpen}
          onClose={handleClose}
          onFocus={handleOpen}
          clearOnBlur={false}
          clearOnEscape
          blurOnSelect
          forcePopupIcon
          openOnFocus
          disabled={isDisabled || readOnly}
          // When FreeText is false, show all options without filtering
          filterOptions={isFreeTextDisabled ? (options) => options : undefined}
          sx={{
            my: 0,
            pt: 0,
            height: "auto",
            // Match Material-UI Select dropdown styling
            "& .MuiAutocomplete-inputRoot": {
              height: "40px",
              paddingTop: "8px",
              paddingBottom: "8px",
            },
            // Match MenuItem styling from regular Select
            "& .MuiAutocomplete-popper": {
              "& .MuiPaper-root": {
                // Match Material-UI Menu/Select dropdown box shadow (elevation 8)
                boxShadow:
                  "0px 5px 5px -3px rgba(0,0,0,0.2), 0px 8px 10px 1px rgba(0,0,0,0.14), 0px 3px 14px 2px rgba(0,0,0,0.12)",
                "& .MuiAutocomplete-listbox": {
                  padding: 0,
                  "& .MuiAutocomplete-option": {
                    minHeight: "48px",
                    padding: "8px 16px",
                    fontSize: "1rem",
                    fontWeight: 400,
                    // Match standard MenuItem hover/focus/selected states
                    "&.Mui-focused": {
                      backgroundColor: "rgba(0, 0, 0, 0.08)",
                    },
                    "&.Mui-selected": {
                      backgroundColor: "rgba(25, 118, 210, 0.12)",
                      "&.Mui-focused": {
                        backgroundColor: "rgba(25, 118, 210, 0.16)",
                      },
                    },
                    "&:hover": {
                      backgroundColor: "rgba(0, 0, 0, 0.04)",
                    },
                  },
                },
              },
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
            // Error state styling to match Select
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
          }}
          clearText="Clear"
          clearIcon={<ClearIcon />}
          renderInput={(params) => (
            <TextField
              {...params}
              error={hasError}
              helperText={errorText}
              size="small"
              disabled={isDisabled}
              InputProps={{
                ...params.InputProps,
                readOnly: isFreeTextDisabled,
                endAdornment: (
                  <>
                    {localLoading && (
                      <CircularProgress color="inherit" size={20} />
                    )}
                    {params.InputProps.endAdornment}
                  </>
                ),
              }}
              inputProps={{
                ...params.inputProps,
                readOnly: isFreeTextDisabled,
                onKeyDown: isFreeTextDisabled
                  ? (e) => {
                      // Allow navigation keys for dropdown interaction
                      if (
                        e.key === "ArrowDown" ||
                        e.key === "ArrowUp" ||
                        e.key === "Enter" ||
                        e.key === "Escape" ||
                        e.key === "Tab" ||
                        e.key === "Home" ||
                        e.key === "End"
                      ) {
                        return; // Allow navigation keys
                      }
                      // Prevent all other input including typing, backspace, delete, copy/paste shortcuts
                      if (
                        e.key.length === 1 ||
                        e.key === "Backspace" ||
                        e.key === "Delete" ||
                        (e.key === "a" && e.ctrlKey) ||
                        (e.key === "A" && e.ctrlKey) ||
                        (e.key === "v" && e.ctrlKey) ||
                        (e.key === "V" && e.ctrlKey) ||
                        (e.key === "x" && e.ctrlKey) ||
                        (e.key === "X" && e.ctrlKey) ||
                        (e.key === "c" && e.ctrlKey) ||
                        (e.key === "C" && e.ctrlKey)
                      ) {
                        e.preventDefault();
                        e.stopPropagation();
                      }
                    }
                  : params.inputProps?.onKeyDown,
                onPaste: isFreeTextDisabled
                  ? (e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }
                  : params.inputProps?.onPaste,
                onInput: isFreeTextDisabled
                  ? (e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }
                  : params.inputProps?.onInput,
              }}
              sx={{
                "& .MuiInputBase-root": {
                  height: "40px",
                  paddingTop: "8px",
                  paddingBottom: "8px",
                },
                "& .MuiInputLabel-root": {
                  display: "none",
                },
                // Style for read-only input when FreeText is disabled
                ...(isFreeTextDisabled && {
                  "& .MuiInputBase-input": {
                    cursor: "pointer",
                    caretColor: "transparent",
                  },
                }),
              }}
            />
          )}
          renderOption={(
            props: React.HTMLAttributes<HTMLLIElement>,
            option: any
          ) => {
            const { key, ...optionProps } = props as any;
            // Get the display label - use textField from dataSource
            const displayLabel =
              option[textField] ||
              option[formConfig?.populatesFields?.[0]?.sourceProperty] ||
              option.label ||
              option.text ||
              option.assetName ||
              "";

            return (
              <li
                key={key}
                {...optionProps}
                style={{
                  ...optionProps.style,
                }}
              >
                {/* Simple text display to match MenuItem from regular Select */}
                {displayLabel}
              </li>
            );
          }}
          noOptionsText={t("NoOptionsFound", { ns: ["AllTickets"] })}
          loadingText={t("LoadingOptions", { ns: ["AllTickets"] })}
        />
      </Box>
    );
  },
  (prevProps, nextProps) => {
    // Only re-render if these specific props change
    const shouldUpdate =
      prevProps.variable?.variableValue !== nextProps.variable?.variableValue ||
      prevProps.variable?.formVariableLabel !==
        nextProps.variable?.formVariableLabel ||
      prevProps.isDisabled !== nextProps.isDisabled ||
      prevProps.hasError !== nextProps.hasError ||
      prevProps.errorText !== nextProps.errorText ||
      !areArraysEqual(prevProps.suggestions, nextProps.suggestions);

    return !shouldUpdate;
  }
);

// Helper function to compare arrays
const areArraysEqual = (arr1: any[], arr2: any[]) => {
  if (arr1.length !== arr2.length) return false;
  return arr1.every((item, index) => {
    const item1 = item?.id?.toString() || item?.assetId?.toString();
    const item2 =
      arr2[index]?.id?.toString() || arr2[index]?.assetId?.toString();
    return item1 === item2;
  });
};
