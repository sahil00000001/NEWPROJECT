import React, { useCallback, useState, memo, useEffect, useRef } from "react";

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
import {
  FormVariable,
  TICKET_VARIABLES,
} from "../../constants/TicketsConstants";
import { palette } from "../../../../theme/palette";
import CustomTooltip from "../../../../components/Tooltip/portalTooltip";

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
  clientLocationAlias?: string;
  siteLocationAlias?: string;
}

interface ColumnConfig {
  key: string;
  label: string;
  field: keyof AssetOption | "displayName";
  width?: number;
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
  visibleColumns?: ColumnConfig[];
  isLocation?: boolean;
}

const DEFAULT_COLUMNS: ColumnConfig[] = [
  { key: "assetName", label: "Asset Name", field: "displayName", width: 3 },
  {
    key: "clientAlias",
    label: "Client Alias",
    field: "clientAssetAlias",
    width: 3,
  },
  { key: "siteAlias", label: "Site Alias", field: "siteAssetAlias", width: 3 },
  { key: "location", label: "Location", field: "location", width: 3 },
];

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

const getFieldValue = (
  option: AssetOption,
  field: keyof AssetOption | "displayName"
): string => {
  if (field === "displayName") {
    return getOptionDisplayName(option);
  }
  return option[field as keyof AssetOption]?.toString() || "";
};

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

export const LocationDropdown = memo<AssetAutocompleteFieldProps>(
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
    visibleColumns = DEFAULT_COLUMNS,
    isLocation = false,
  }) => {
    const [inputValue, setInputValue] = useState("");
    const [isUserTyping, setIsUserTyping] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [localSuggestions, setLocalSuggestions] = useState<AssetOption[]>([]);
    const [localLoading, setLocalLoading] = useState(false);
    const [isManuallyCleared, setIsManuallyCleared] = useState(false);

    // Refs to prevent circular dependencies and re-renders
    const initialFetchDone = useRef(false);
    const lastProcessedValue = useRef<string>("");
    const isFetching = useRef(false);
    const fetchTimeoutRef = useRef<NodeJS.Timeout>();

    const { t } = useTranslation(["AllTickets", "common"]);
    const colors = palette();

    // Stable fetch function with deduplication
    const fetchLocalSuggestions = useCallback(
      async (url: string, keyword: string, param: any, formConfig?: any) => {
        // Prevent duplicate fetches
        if (isFetching.current) {
          return;
        }

        try {
          isFetching.current = true;
          setLocalLoading(true);
          const result = await onFetchSuggestions(
            url,
            keyword,
            param,
            formConfig
          );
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
          isFetching.current = false;
        }
      },
      [onFetchSuggestions]
    );

    // Prevent scrolling when dropdown is open
    useEffect(() => {
      if (isOpen) {
        const originalBodyOverflow = document.body.style.overflow;
        const originalHtmlOverflow = document.documentElement.style.overflow;

        document.body.style.overflow = "hidden";
        document.documentElement.style.overflow = "hidden";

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

        const preventScroll = (e: Event) => {
          const target = e.target as HTMLElement;
          const dropdownMenu = document.querySelector(
            ".MuiAutocomplete-popper"
          );
          if (dropdownMenu && dropdownMenu.contains(target)) {
            return;
          }
          e.preventDefault();
          e.stopPropagation();
        };

        document.addEventListener("wheel", preventScroll, { passive: false });
        document.addEventListener("touchmove", preventScroll, {
          passive: false,
        });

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
          setInputValue("");
          setIsManuallyCleared(true);
          lastProcessedValue.current = "";
          onFieldChange(fieldPath, "");

          if (formConfig?.populatesFields) {
            onPopulateFields(null, formConfig.populatesFields, variables);
          }
          clearRelatedFields(variables, fieldPath, onFieldChange);

          setLocalSuggestions([]);

          setTimeout(() => {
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
          }, 0);
          return;
        }

        setIsManuallyCleared(false);
        if (isLocation) {
          const locationValue = newValue.location || "";
          const newValueLabel = getOptionDisplayName(newValue);
          setInputValue(newValueLabel);
          lastProcessedValue.current = locationValue;
          onFieldChange(fieldPath, locationValue);
        } else {
          const newValueId = getOptionId(newValue);
          const newValueLabel = getOptionDisplayName(newValue);
          setInputValue(newValueLabel);
          lastProcessedValue.current = newValueId.toString();
          onFieldChange(fieldPath, newValueId.toString());
        }
      },
      [
        fieldPath,
        formConfig,
        variables,
        onFieldChange,
        onPopulateFields,
        fetchLocalSuggestions,
        isLocation,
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
          setIsManuallyCleared(true);
          lastProcessedValue.current = "";
          onFieldChange(fieldPath, "");
          if (formConfig?.populatesFields) {
            onPopulateFields(null, formConfig.populatesFields, variables);
          }
          clearRelatedFields(variables, fieldPath, onFieldChange);
          setIsUserTyping(false);
          setLocalSuggestions([]);
          return;
        } else {
          setIsManuallyCleared(false);
        }
      },
      [fieldPath, formConfig, variables, onFieldChange, onPopulateFields]
    );

    const handleOpen = useCallback(() => {
      setIsOpen(true);
      const searchValue = inputValue || "";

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
      setInputValue("");
      setIsManuallyCleared(true);
      setIsUserTyping(false);
      lastProcessedValue.current = "";
      onFieldChange(fieldPath, "");

      if (formConfig?.populatesFields) {
        onPopulateFields(null, formConfig.populatesFields, variables);
      }
      clearRelatedFields(variables, fieldPath, onFieldChange);

      setLocalSuggestions([]);

      setTimeout(() => {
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
              {visibleColumns.map((column, index) => {
                const value = getFieldValue(option, column.field);
                return (
                  <Grid item xs={column.width || 3} key={column.key}>
                    <CustomTooltip value={value || " "}>
                      <Typography
                        variant="body2"
                        noWrap
                        sx={{
                          fontWeight: index === 0 ? 500 : 400,
                          fontSize: "0.875rem",
                          color:
                            index === 0 ? "text.primary" : "text.secondary",
                        }}
                      >
                        {value || " "}
                      </Typography>
                    </CustomTooltip>
                  </Grid>
                );
              })}
            </Grid>
          </Box>
        </li>
      ),
      [colors, visibleColumns]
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
                  {visibleColumns.map((column) => (
                    <Grid item xs={column.width || 3} key={column.key}>
                      <Typography
                        variant="subtitle2"
                        sx={{
                          fontWeight: 600,
                          fontSize: "0.875rem",
                          color: "text.primary",
                          lineHeight: 1.2,
                        }}
                      >
                        {column.label}
                      </Typography>
                    </Grid>
                  ))}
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
      [colors, visibleColumns]
    );

    // CRITICAL FIX: Handle external variable value changes
    useEffect(() => {
      const currentVariableValue =
        variable?.variableValue?.toString().trim() || "";

      // Skip if user is actively interacting
      if (isUserTyping) {
        return;
      }

      // Reset manual clear flag when we get a new value from parent
      if (currentVariableValue && isManuallyCleared) {
        setIsManuallyCleared(false);
      }

      // Skip if we've already processed this exact value
      if (currentVariableValue === lastProcessedValue.current) {
        return;
      }

      // Mark as initialized
      if (!initialFetchDone.current) {
        initialFetchDone.current = true;
      }

      // Update last processed value
      lastProcessedValue.current = currentVariableValue;

      // Clear existing timeout
      if (fetchTimeoutRef.current) {
        clearTimeout(fetchTimeoutRef.current);
      }

      // If value is empty, clear everything
      if (!currentVariableValue) {
        if (!isManuallyCleared) {
          setInputValue("");
          setLocalSuggestions([]);
        }
        return;
      }

      // Find matching option in current suggestions
      const matchingOption = localSuggestions.find(
        (option) => getOptionId(option)?.toString() === currentVariableValue
      );

      // If we have a match, just update the input
      if (matchingOption) {
        const displayName = getOptionDisplayName(matchingOption);
        setInputValue(displayName);
        return;
      }

      // Otherwise, we need to fetch suggestions for this value
      // Set the input value immediately for display
      setInputValue(currentVariableValue);

      // Then fetch to get the proper display name
      fetchTimeoutRef.current = setTimeout(() => {
        if (formConfig?.dataSource?.type === "api") {
          fetchLocalSuggestions(
            formConfig.dataSource.url || "",
            currentVariableValue,
            formConfig.dataSource,
            formConfig
          );
        } else {
          fetchLocalSuggestions(
            "",
            currentVariableValue,
            { type: "default" },
            formConfig
          );
        }
      }, 100);

      // Cleanup
      return () => {
        if (fetchTimeoutRef.current) {
          clearTimeout(fetchTimeoutRef.current);
        }
      };
    }, [
      variable?.variableValue,
      isUserTyping,
      isManuallyCleared,
      localSuggestions,
      formConfig,
      fetchLocalSuggestions,
    ]);

    // Update display name when suggestions load
    useEffect(() => {
      if (
        localSuggestions.length > 0 &&
        !isUserTyping &&
        variable?.variableValue
      ) {
        const currentVariableValue = variable.variableValue.toString();
        const matchingOption = localSuggestions.find(
          (option) => getOptionId(option)?.toString() === currentVariableValue
        );

        if (matchingOption) {
          const displayName = getOptionDisplayName(matchingOption);
          // Update input to show proper display name
          setInputValue(displayName);
        }
      }
    }, [localSuggestions, variable?.variableValue, isUserTyping]);

    // Debounced search when user types
    useEffect(() => {
      if (!isUserTyping || !inputValue || inputValue.trim() === "") {
        return;
      }

      const minChars = formConfig?.dataSource?.minChars || 2;
      if (inputValue.length < minChars) {
        return;
      }

      // Clear existing timeout
      if (fetchTimeoutRef.current) {
        clearTimeout(fetchTimeoutRef.current);
      }

      fetchTimeoutRef.current = setTimeout(() => {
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
      }, 300);

      return () => {
        if (fetchTimeoutRef.current) {
          clearTimeout(fetchTimeoutRef.current);
        }
      };
    }, [inputValue, isUserTyping]);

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
              "clientLocationAlias",
              "siteLocationAlias",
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
    try {
      return (
        prevProps.variable?.variableValue ===
          nextProps.variable?.variableValue &&
        prevProps.isDisabled === nextProps.isDisabled &&
        prevProps.hasError === nextProps.hasError &&
        prevProps.errorText === nextProps.errorText &&
        JSON.stringify(prevProps.visibleColumns) ===
          JSON.stringify(nextProps.visibleColumns)
      );
    } catch (error) {
      return false;
    }
  }
);

export default LocationDropdown;
