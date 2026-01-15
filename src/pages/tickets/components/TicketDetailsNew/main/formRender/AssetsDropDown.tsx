import React, { useCallback, useState, memo, useEffect } from "react";
import {
  FormVariable,
  TICKET_VARIABLES,
} from "../../../../constants/TicketsConstants";
import {
  TextField,
  Autocomplete,
  Box,
  Typography,
  Grid,
  Paper,
  Popper,
  IconButton,
} from "@mui/material";
import { Clear as ClearIcon } from "@mui/icons-material";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../../../theme/palette";
import CustomTooltip from "../../../../../../components/Tooltip/portalTooltip";

interface AssetOption {
  assetId?: string | number;
  ticketId?: string | number;
  value?: string | number;
  description?: string;
  assetName?: string;
  label?: string;
  clientAssetAlias?: string;
  siteAssetAlias?: string;
  location?: string;
  locationDescription?: string;
  isHeader?: boolean;
}

interface AssetAutocompleteFieldProps {
  variable: FormVariable;
  fieldPath: string;
  variables: FormVariable[];
  formConfig: any;
  isRequired: boolean;
  isDisabled: boolean;
  hasError: boolean;
  errorText: string;
  commonFieldSx?: any;
  onFieldChange: (path: string, value: string) => void;
  onPopulateFields: (
    option: any,
    populatesFields: any[],
    variables: FormVariable[]
  ) => void;
  onFetchSuggestions: (
    url: string,
    keyword: string,
    param: any,
    formConfig?: any
  ) => Promise<void>;
  readOnly?: boolean;
}

const CustomPopper = (props: any) => (
  <Popper
    {...props}
    modifiers={[{ name: "offset", options: { offset: [0, 1] } }]}
    sx={{
      width: "fit-content",
      minWidth: 600,
      maxWidth: "90vw",
      boxShadow:
        "0px 2px 8px rgba(0, 0, 0, 0.12), 0px 2px 4px rgba(0, 0, 0, 0.08)",
      borderRadius: 1,
      "& .MuiPaper-root": {
        boxShadow: "inherit",
        borderRadius: "inherit",
      },
    }}
    placement="bottom-start"
  />
);

const getOptionId = (option: AssetOption) =>
  option?.assetId || option?.ticketId || "";

const getOptionDisplayName = (option: AssetOption) =>
  option?.assetName || option?.label || "";

const setFieldByLabel = (
  variables: FormVariable[],
  fieldLabel: string,
  value: string,
  fieldPath: string,
  onFieldChange: (path: string, value: string) => void
) => {
  const index = variables.findIndex(
    (v) =>
      v.formVariableLabel.replace(/\s/g, "") === fieldLabel.replace(/\s/g, "")
  );
  if (index !== -1) {
    const prefix = fieldPath.split("[")[0];
    const path = `${prefix}[${index}].variableValue`;
    onFieldChange(path, value);
  }
};

const clearRelatedFields = (
  variables: FormVariable[],
  fieldPath: string,
  onFieldChange: (path: string, value: string) => void
) => {
  if (variables) {
    setFieldByLabel(
      variables,
      TICKET_VARIABLES.Location,
      "",
      fieldPath,
      onFieldChange
    );
    setFieldByLabel(
      variables,
      TICKET_VARIABLES.LocationDescription,
      "",
      fieldPath,
      onFieldChange
    );
    setFieldByLabel(
      variables,
      TICKET_VARIABLES.AssetDescription,
      "",
      fieldPath,
      onFieldChange
    );
  }
};

const populateRelatedFields = (
  option: AssetOption,
  variables: FormVariable[],
  fieldPath: string,
  onFieldChange: (path: string, value: string) => void
) => {
  const fieldMappings = [
    {
      condition: option.location,
      label: TICKET_VARIABLES.Location,
      value: option.location || "",
    },
    {
      condition: option.locationDescription || option.location,
      label: TICKET_VARIABLES.LocationDescription,
      value: option.locationDescription || option.location || "",
    },
    {
      condition: option.description,
      label: TICKET_VARIABLES.AssetDescription,
      value: option.description || "",
    },
  ];

  fieldMappings.forEach(({ condition, label, value }) => {
    if (condition) {
      setFieldByLabel(variables, label, value, fieldPath, onFieldChange);
    }
  });
};

export const AssetsDropDown = memo<AssetAutocompleteFieldProps>(
  ({
    variable,
    fieldPath,
    variables,
    formConfig,
    isRequired,
    isDisabled,
    hasError,
    errorText,
    onFieldChange,
    onPopulateFields,
    onFetchSuggestions,
    readOnly = false,
  }) => {
    const [inputValue, setInputValue] = useState("");
    const [hasFetched, setHasFetched] = useState(false);
    const [isUserTyping, setIsUserTyping] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [localSuggestions, setLocalSuggestions] = useState<AssetOption[]>([]);
    const [localLoading, setLocalLoading] = useState(false);
    const [isManuallyCleared, setIsManuallyCleared] = useState(false);
    const { t } = useTranslation(["AllTickets", "common"]);
    const colors = palette();

    // Create a local fetch function that updates only this component's suggestions
    const fetchLocalSuggestions = useCallback(
      async (url: string, keyword: string, param: any, formConfig?: any) => {
        try {
          setLocalLoading(true);
          setLocalSuggestions([]); // Clear previous suggestions to avoid showing other field data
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
          setLocalLoading(false);
        }
      },
      [onFetchSuggestions]
    );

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
              (element as HTMLElement).style.overflow = "unset";
            }
          });
          document.removeEventListener("wheel", preventScroll);
          document.removeEventListener("touchmove", preventScroll);
        };
      }
    }, [isOpen]);

    const currentValue =
      localSuggestions.find(
        (option) =>
          getOptionId(option)?.toString() ===
          variable?.variableValue?.toString()
      ) || null;

    const handleChange = useCallback(
      (_: any, newValue: AssetOption | null) => {
        setIsUserTyping(false);
        if (!newValue) {
          // Reset all state when clearing
          setInputValue("");
          setIsManuallyCleared(true); // Mark as manually cleared when selecting null

          // Clear the field value
          onFieldChange(fieldPath, "");

          // Clear related fields
          if (formConfig?.populatesFields) {
            onPopulateFields(null, formConfig.populatesFields, variables);
          }
          clearRelatedFields(variables, fieldPath, onFieldChange);

          // Clear suggestions and reset fetch state
          setLocalSuggestions([]);
          setHasFetched(false);

          // Trigger API call with empty keyword to get fresh/initial suggestions
          // Use setTimeout to ensure state updates are processed first
          setTimeout(() => {
            if (formConfig?.dataSource?.type === "api") {
              fetchLocalSuggestions(
                formConfig.dataSource.url || "",
                "", // Empty keyword for cleared state
                formConfig.dataSource,
                formConfig
              );
            } else {
              fetchLocalSuggestions("", "", { type: "default" }, formConfig);
            }
          }, 0);
          return;
        }

        // User selected a value from dropdown
        setIsManuallyCleared(false); // Reset manual clearing state
        const newValueId = getOptionId(newValue);
        const newValueLabel = getOptionDisplayName(newValue);

        setInputValue(newValueLabel);

        onFieldChange(fieldPath, newValueId.toString());

        if (formConfig?.populatesFields) {
          onPopulateFields(newValue, formConfig.populatesFields, variables);
        }

        populateRelatedFields(newValue, variables, fieldPath, onFieldChange);
      },
      [
        fieldPath,
        formConfig,
        variables,
        onFieldChange,
        onPopulateFields,
        fetchLocalSuggestions,
      ]
    );

    const handleInputChange = useCallback(
      (_: any, newInputValue: string, reason: string) => {
        if (reason === "reset") {
          return;
        }

        setIsUserTyping(true);
        setInputValue(newInputValue);

        if (!newInputValue || newInputValue.trim() === "") {
          setIsManuallyCleared(true); // Mark as manually cleared
          onFieldChange(fieldPath, "");
          if (formConfig?.populatesFields) {
            onPopulateFields(null, formConfig.populatesFields, variables);
          }
          clearRelatedFields(variables, fieldPath, onFieldChange);
          setIsUserTyping(false);

          // Clear suggestions and reset fetch state when input is cleared
          setLocalSuggestions([]);
          setHasFetched(false);
          return;
        } else {
          // User is typing, not clearing
          setIsManuallyCleared(false);
        }
      },
      [fieldPath, formConfig, variables, onFieldChange, onPopulateFields]
    );

    const handleOpen = useCallback(() => {
      setIsOpen(true);
      const searchValue = inputValue || "";

      // Always fetch suggestions when opening dropdown
      if (formConfig?.dataSource?.type === "api") {
        fetchLocalSuggestions(
          formConfig.dataSource.url || "",
          searchValue,
          formConfig.dataSource,
          formConfig
        );
      } else {
        fetchLocalSuggestions("", searchValue, { type: "default" }, formConfig);
      }
    }, [inputValue, formConfig, fetchLocalSuggestions]);

    const handleClose = useCallback(() => {
      setIsOpen(false);
    }, []);

    const handleClear = useCallback(() => {
      // Reset all state first
      setInputValue("");
      setIsManuallyCleared(true);
      setIsUserTyping(false);

      // Clear the field value
      onFieldChange(fieldPath, "");

      // Clear related fields
      if (formConfig?.populatesFields) {
        onPopulateFields(null, formConfig.populatesFields, variables);
      }
      clearRelatedFields(variables, fieldPath, onFieldChange);

      // Clear suggestions and reset fetch state
      setLocalSuggestions([]);
      setHasFetched(false);

      // Always trigger API call with empty keyword to get fresh/initial suggestions
      // Use setTimeout to ensure state updates are processed first
      setTimeout(() => {
        if (formConfig?.dataSource?.type === "api") {
          fetchLocalSuggestions(
            formConfig.dataSource.url || "",
            "", // Empty keyword for cleared state
            formConfig.dataSource,
            formConfig
          );
        } else {
          fetchLocalSuggestions("", "", { type: "default" }, formConfig);
        }
      }, 0);
    }, [
      fieldPath,
      formConfig,
      variables,
      onFieldChange,
      onPopulateFields,
      fetchLocalSuggestions,
    ]);

    const isOptionEqualToValue = useCallback(
      (option: AssetOption, value: AssetOption) => {
        if (!option || !value) return false;
        return (
          getOptionId(option)?.toString() === getOptionId(value)?.toString()
        );
      },
      []
    );

    const renderOption = useCallback(
      (props: React.HTMLAttributes<HTMLLIElement>, option: AssetOption) => (
        <li
          {...props}
          style={{ ...props.style, padding: 0, listStyle: "none" }}
        >
          <Box
            sx={{
              width: "100%",
              py: 0.8,
              px: 1,
              backgroundColor: "white",
              "&:hover": { backgroundColor: colors.grey[100] },
              borderBottom: "1px solid",
              borderColor: "divider",
              cursor: "pointer",
            }}
          >
            <Grid container spacing={2} alignItems="center">
              {[
                { value: getOptionDisplayName(option), xs: 3 },
                { value: option.clientAssetAlias || "", xs: 3 },
                { value: option.siteAssetAlias || "", xs: 3 },
                { value: option.location || "", xs: 3 }, // Added location column
              ].map(({ value, xs }, index) => (
                <Grid item xs={xs} key={index}>
                  <CustomTooltip value={value || " "}>
                    <Typography
                      variant="body2"
                      noWrap
                      sx={{
                        fontWeight: index === 0 ? 500 : 400,
                        fontSize: "0.875rem",
                        color: index === 0 ? "text.primary" : "text.secondary",
                      }}
                    >
                      {value || " "}
                    </Typography>
                  </CustomTooltip>
                </Grid>
              ))}
            </Grid>
          </Box>
        </li>
      ),
      [colors]
    );

    const ListboxComponent = useCallback(
      React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLElement>>(
        (props, ref) => (
          <Box ref={ref}>
            <Paper
              elevation={0}
              sx={{
                position: "relative",
                backgroundColor: colors.grey[200],
                borderColor: "divider",
                zIndex: 2,
              }}
            >
              <Box sx={{ py: 0.75, px: 0.75, marginTop: 1 }}>
                <Grid container spacing={2} alignItems="center">
                  {["Asset Name", "Client Alias", "Site Alias", "Location"].map(
                    (header) => (
                      <Grid item xs={3} key={header}>
                        <Typography
                          variant="subtitle2"
                          sx={{
                            fontWeight: 600,
                            fontSize: "0.875rem",
                            color: "text.primary",
                            lineHeight: 1.2,
                          }}
                        >
                          {header}
                        </Typography>
                      </Grid>
                    )
                  )}
                </Grid>
              </Box>
            </Paper>

            <Box
              {...props}
              sx={{
                maxHeight: "350px",
                overflowY: "auto",
                overflowX: "hidden",
                width: "100%",
                "& > li:last-child > div": { borderBottom: "none" },
              }}
            >
              {props.children}
            </Box>
          </Box>
        )
      ),
      [colors]
    );

    // Single useEffect to handle all initialization and value updates
    useEffect(() => {
      // Handle empty values
      if (!variable?.variableValue?.trim()) {
        if (!isUserTyping) {
          setInputValue("");
        }
        setHasFetched(false);
        return;
      }

      // Handle existing values - only fetch if not already fetched and not manually cleared
      if (
        variable?.variableValue?.trim() &&
        !hasFetched &&
        !isManuallyCleared
      ) {
        setHasFetched(true);

        // Set input value from existing variableValue only if not manually cleared
        if (!inputValue) {
          setInputValue(variable.variableValue);
        }

        // Fetch suggestions only once
        if (formConfig?.dataSource?.type === "api") {
          fetchLocalSuggestions(
            formConfig.dataSource.url || "",
            variable.variableValue,
            formConfig.dataSource,
            formConfig
          );
        } else {
          fetchLocalSuggestions(
            "",
            variable.variableValue,
            { type: "default" },
            formConfig
          );
        }
      }

      // Update input value when localSuggestions change and we have a matching option
      // Only auto-populate if user hasn't manually cleared the field AND input is not empty
      if (
        localSuggestions.length > 0 &&
        !isUserTyping &&
        !isManuallyCleared &&
        inputValue.trim() !== ""
      ) {
        const matchingOption = localSuggestions.find(
          (option) =>
            getOptionId(option)?.toString() ===
            variable.variableValue?.toString()
        );

        if (matchingOption) {
          const displayName = getOptionDisplayName(matchingOption);
          if (inputValue !== displayName) {
            setInputValue(displayName);
          }
        }
      }
    }, [
      variable?.variableValue,
      isUserTyping,
      localSuggestions,
      hasFetched,
      inputValue,
      formConfig,
      isManuallyCleared,
    ]);

    // Debounced effect for handling input changes
    useEffect(() => {
      if (!inputValue || inputValue.trim() === "" || isUserTyping === false) {
        return;
      }

      const minChars = formConfig?.dataSource?.minChars || 2;
      if (inputValue.length < minChars) {
        return;
      }

      const timeoutId = setTimeout(() => {
        if (formConfig?.dataSource?.url) {
          fetchLocalSuggestions(
            formConfig.dataSource.url,
            inputValue,
            formConfig.dataSource,
            formConfig
          );
        } else {
          fetchLocalSuggestions(
            "",
            inputValue,
            { type: "default" },
            formConfig
          );
        }
      }, 300); // 300ms debounce

      return () => clearTimeout(timeoutId);
    }, [inputValue, isUserTyping, formConfig, fetchLocalSuggestions]);

    // Effect to handle when user starts typing after clearing
    useEffect(() => {
      if (
        inputValue &&
        inputValue.trim() !== "" &&
        isUserTyping &&
        !hasFetched
      ) {
        const minChars = formConfig?.dataSource?.minChars || 2;
        if (inputValue.length >= minChars) {
          if (formConfig?.dataSource?.url) {
            fetchLocalSuggestions(
              formConfig.dataSource.url,
              inputValue,
              formConfig.dataSource,
              formConfig
            );
          } else {
            fetchLocalSuggestions(
              "",
              inputValue,
              { type: "default" },
              formConfig
            );
          }
        }
      }
    }, [
      inputValue,
      isUserTyping,
      hasFetched,
      formConfig,
      fetchLocalSuggestions,
    ]);

    // Effect to handle when input is cleared and dropdown is opened
    useEffect(() => {
      if (isOpen && inputValue === "" && localSuggestions.length === 0) {
        // Fetch fresh suggestions when dropdown is opened with empty input
        if (formConfig?.dataSource?.type === "api") {
          fetchLocalSuggestions(
            formConfig.dataSource.url || "",
            "",
            formConfig.dataSource,
            formConfig
          );
        } else {
          fetchLocalSuggestions("", "", { type: "default" }, formConfig);
        }
      }
    }, [
      isOpen,
      inputValue,
      localSuggestions.length,
      formConfig,
      fetchLocalSuggestions,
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
        <Autocomplete<AssetOption>
          fullWidth
          disabled={isDisabled || readOnly}
          options={localSuggestions || []}
          loading={localLoading}
          getOptionLabel={getOptionDisplayName}
          value={currentValue}
          inputValue={inputValue}
          isOptionEqualToValue={isOptionEqualToValue}
          onChange={handleChange}
          onInputChange={handleInputChange}
          onOpen={handleOpen}
          onClose={handleClose}
          clearOnBlur={false}
          clearOnEscape
          blurOnSelect
          forcePopupIcon
          openOnFocus
          ListboxComponent={ListboxComponent}
          PopperComponent={CustomPopper}
          filterOptions={(options: AssetOption[], params: any) => {
            const { inputValue } = params;
            if (!inputValue) return options;

            const searchFields = [
              "description",
              "assetName",
              "clientAssetAlias",
              "siteAssetAlias",
              "location",
              "locationDescription",
            ];
            const searchTerm = inputValue.toLowerCase();

            return options.filter(
              (option) =>
                searchFields.some((field) => {
                  const fieldValue = option[field as keyof AssetOption];
                  return fieldValue
                    ? fieldValue.toString().toLowerCase().includes(searchTerm)
                    : false;
                }) ||
                getOptionId(option)
                  .toString()
                  .toLowerCase()
                  .includes(searchTerm)
            );
          }}
          sx={{
            my: 0,
            pt: 0,
            height: "auto",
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
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              error={hasError}
              helperText={errorText}
              size="small"
              InputProps={{
                ...params.InputProps,
                endAdornment: (
                  <>
                    {inputValue &&
                      inputValue.trim() !== "" &&
                      !isDisabled &&
                      !readOnly && (
                        <IconButton
                          size="small"
                          onClick={handleClear}
                          sx={{
                            padding: "2px",
                            marginRight: "4px",
                            color: colors.grey[600],
                            minWidth: "auto",
                            width: "20px",
                            height: "20px",
                            "&:hover": {
                              color: colors.grey[800],
                              backgroundColor: colors.grey[100],
                            },
                          }}
                        >
                          <ClearIcon sx={{ fontSize: "16px" }} />
                        </IconButton>
                      )}
                    {params.InputProps.endAdornment}
                  </>
                ),
              }}
              sx={{
                "& .MuiInputBase-root": {
                  height: "40px",
                },
                "& .MuiInputLabel-root": {
                  display: "none",
                },
              }}
            />
          )}
          renderOption={renderOption}
          noOptionsText={t("NoOptionsFound", { ns: ["AllTickets"] })}
          loadingText={t("LoadingOptions", { ns: ["AllTickets"] })}
        />
      </Box>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.variable?.variableValue === nextProps.variable?.variableValue &&
      prevProps.isDisabled === nextProps.isDisabled &&
      prevProps.hasError === nextProps.hasError &&
      prevProps.errorText === nextProps.errorText
    );
  }
);

export default AssetsDropDown;
