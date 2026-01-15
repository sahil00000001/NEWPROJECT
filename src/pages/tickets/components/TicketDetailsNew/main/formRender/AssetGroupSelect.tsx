import React from "react";
import {
  FormControl,
  FormHelperText,
  TextField,
  Box,
  Typography,
  Grid,
  CircularProgress,
} from "@mui/material";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import ListAltIcon from "@mui/icons-material/ListAlt";
import {
  TICKET_VARIABLES,
  ASSET_CONSTANTS,
} from "../../../../constants/TicketsConstants";
import { useDispatch, useSelector } from "react-redux";
import {
  setAssetTypeData,
  setSelectedAsset,
} from "../../../../redux/TicketsRedux";
import CustomTooltip from "../../../../../../components/Tooltip/portalTooltip";

interface AssetGroupSelectProps {
  value: string;
  onChange: (value: string) => void;
  error?: boolean;
  helperText?: string;
  disabled?: boolean;
  required?: boolean;
  label?: string;
  commonFieldSx?: any;
  suggestions?: AssetGroupOption[];
  loading?: boolean;
  onFetchSuggestions?: (
    url: string,
    keyword: string,
    Param: any,
    formConfig?: any
  ) => Promise<any[]>;
  formConfig?: any;
  onPopulateFields?: (
    option: any,
    populatesFields: any[],
    variables: any[]
  ) => void;
  variables?: any[];
  onFieldChange?: (path: string, value: string) => void;
  readOnly?: boolean;
  onOpenAssetListModal?: (assetGroupCode?: string) => void;
}

interface AssetGroupOption {
  id: number | string;
  assetName: string;
  description: string | null;
  location: string | null;
  assetCondition: string | null;
  assetTypeName: string | null;
  warrantyEndDate: string | null;
  parentAsset: any | null;
  serialNumber: string | null;
  installDate: string | null;
  manufacturer: string | null;
  locationDescription: string | null;
  clientAssetAlias: string | null;
  siteAssetAlias: string | null;
  expectedLifeCycleInYears?: string | number | null;
  type:
    | typeof ASSET_CONSTANTS.ASSET_TYPE
    | typeof ASSET_CONSTANTS.ASSET_GROUP_TYPE;
}

const AssetGroupSelect: React.FC<AssetGroupSelectProps> = ({
  value,
  onChange,
  error = false,
  helperText = "",
  disabled = false,
  required = false,
  label = `${ASSET_CONSTANTS.ASSET_TYPE} / ${ASSET_CONSTANTS.ASSET_GROUP_DISPLAY}`,
  // commonFieldSx = {},
  suggestions = [],
  onFetchSuggestions,
  formConfig,
  onPopulateFields,
  variables = [],
  onFieldChange,
  readOnly = false,
  onOpenAssetListModal,
}) => {
  const dispatch = useDispatch();
  const selectedAssetvalue = useSelector(
    (state: any) => state.TicketsState.selectedAsset
  );

  const [searchTerm, setSearchTerm] = React.useState("");
  const selectRef = React.useRef<HTMLDivElement | null>(null);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const lastRequestRef = React.useRef<string>("");

  // Helper function to set field values by label
  const setFieldByLabel = (
    variables: any[],
    fieldLabel: string,
    value: string
  ) => {
    const index = variables.findIndex(
      (v: any) =>
        v.formVariableName.replace(/\s/g, "").replace(/\*$/, "") ===
        fieldLabel.replace(/\s/g, "").replace(/\*$/, "")
    );

    if (index !== -1 && onFieldChange) {
      const prefix = "pendingTask.workFlowFormVariables";
      const targetVariable = variables[index];

      // For dropdown fields (object type), set value to variableValueInfo
      // For other fields, set to variableValue
      const pathSuffix =
        targetVariable?.variableType === "object"
          ? "variableValueInfo"
          : "variableValue";

      const path = `${prefix}[${index}].${pathSuffix}`;
      onFieldChange(path, value);
    } else {
    }
  };

  const handleOptionSelect = (selectedValue: string) => {
    onChange(selectedValue);

    // Find the selected option from suggestions
    const selectedOption = suggestions.find(
      (option) => option.assetName === selectedValue
    );

    // Determine the type based on the selected option
    const selectedType = selectedOption
      ? selectedOption.type === ASSET_CONSTANTS.ASSET_TYPE
        ? ASSET_CONSTANTS.ASSET_TYPE
        : ASSET_CONSTANTS.ASSET_GROUP_DISPLAY
      : "Unknown";

    dispatch(
      setSelectedAsset({
        selectedAsset: selectedValue,
        selectedType: selectedType,
      })
    );

    if (selectedOption && variables.length > 0) {
      // Set IsGroupedAsset field based on selected type
      if (selectedType === ASSET_CONSTANTS.ASSET_GROUP_DISPLAY) {
        setFieldByLabel(variables, "IsGroupedAsset", "Yes");
      } else if (selectedType === ASSET_CONSTANTS.ASSET_TYPE) {
        setFieldByLabel(variables, "IsGroupedAsset", "No");
      }

      // Auto-populate asset type field
      if (selectedOption.assetTypeName) {
        setFieldByLabel(variables, "AssetType", selectedOption.assetTypeName);

        // Store asset type data in Redux
        dispatch(
          setAssetTypeData({
            assetType: selectedOption.assetTypeName,
            assetName: selectedOption.assetName,
            location: selectedOption.location,
            manufacturer: selectedOption.manufacturer,
            warrantyEndDate: selectedOption.warrantyEndDate,
            description: selectedOption.description,
            timestamp: new Date().toISOString(),
            source: "asset_selection",
            expectedLifeCycleInYears: selectedOption.expectedLifeCycleInYears,
          })
        );
      }

      // Handle populating other fields if formConfig has populatesFields
      if (
        formConfig?.populatesFields &&
        Array.isArray(formConfig.populatesFields)
      ) {
        formConfig.populatesFields.forEach((fieldMapping: any) => {
          const { sourceProperty, targetField } = fieldMapping;
          const sourceValue =
            selectedOption[sourceProperty as keyof AssetGroupOption];

          if (
            sourceValue !== null &&
            sourceValue !== undefined &&
            sourceValue !== ""
          ) {
            setFieldByLabel(variables, targetField, String(sourceValue));
          }
        });
      }
    }
  };

  const handleOpen = () => {
    if (menuOpen) return;
    setMenuOpen(true);
    // Reset the last request ref to ensure API is called when opening
    lastRequestRef.current = "";
    setIsLoading(true);
  };

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        selectRef.current &&
        !selectRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
        setIsLoading(false);
      }
    };

    if (menuOpen) {
      // Use a small delay to ensure click events on dropdown items complete first
      const timeoutId = setTimeout(() => {
        document.addEventListener("mousedown", handleClickOutside);
      }, 100);

      return () => {
        clearTimeout(timeoutId);
        document.removeEventListener("mousedown", handleClickOutside);
      };
    } else {
      // Reset loading state when menu closes
      setIsLoading(false);
    }
  }, [menuOpen]);

  // Prevent scrolling when dropdown is open
  React.useEffect(() => {
    if (menuOpen) {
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
        const dropdownMenu = document.querySelector("[data-dropdown-menu]");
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
  }, [menuOpen]);

  // Build a stable key for the data source to avoid ref churn
  const ds = formConfig?.dataSource;
  const dsKey = `${ds?.type || ""}|${ds?.url || ""}|${ds?.minChars ?? 0}`;

  // Debounced remote fetch on search term when menu is open, skip duplicates
  React.useEffect(() => {
    const isApi = ds?.type === "api" && onFetchSuggestions && ds?.url;
    if (!menuOpen || !isApi) return;

    const minChars = ds?.minChars ?? 0;
    const termToUse = searchTerm || "";

    // If there's a search term but it doesn't meet min chars, don't fetch
    if (termToUse.length > 0 && termToUse.length < minChars) {
      setIsLoading(false);
      return;
    }

    const key = `${ds.url}|${termToUse}`;
    if (lastRequestRef.current === key) {
      return; // same query already requested
    }

    const timer = setTimeout(async () => {
      lastRequestRef.current = key;
      setIsLoading(true);
      try {
        await onFetchSuggestions?.(ds.url, termToUse, ds, formConfig);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [menuOpen, searchTerm, dsKey, onFetchSuggestions, formConfig]);

  // Handle input change for direct typing search
  const handleInputChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const inputValue = event.target.value;
    setSearchTerm(inputValue);

    // If input is cleared, clear the selection and all autopopulated fields
    if (!inputValue || inputValue.trim() === "") {
      onChange("");
      setSearchTerm("");
      lastLabelRef.current = ""; // Clear cached label to prevent repopulation
      // reset last request so opening will refetch initial list if needed
      lastRequestRef.current = "";
      setIsLoading(false);

      // Clear related fields when selection is cleared (same as clear icon)
      if (variables.length > 0) {
        // Clear location field
        setFieldByLabel(
          variables,
          TICKET_VARIABLES.Location,
          ""
        );

        // Clear description field
        setFieldByLabel(
          variables,
          TICKET_VARIABLES.AssetDescription,
          ""
        );

        // Clear location description field
        setFieldByLabel(
          variables,
          TICKET_VARIABLES.LocationDescription,
          ""
        );

        // Clear asset type field
        setFieldByLabel(variables, "AssetType", "");

        // Clear IsGroupedAsset field
        setFieldByLabel(variables, "IsGroupedAsset", "");

        // Clear warranty expiration date field
        setFieldByLabel(
          variables,
          "WarrantyExpirationDate",
          ""
        );

        // Clear manufacturer field
        setFieldByLabel(variables, "Manufacturer", "");
        setFieldByLabel(variables, "ExpectedLife", "");

        // Clear other populated fields if formConfig has populatesFields
        if (formConfig?.populatesFields) {
          if (onPopulateFields) {
            onPopulateFields(
              null,
              formConfig.populatesFields,
              variables
            );
          } else {
            // Fallback: manually clear all fields mapped in populatesFields
            formConfig.populatesFields.forEach(
              (fieldMapping: any) => {
                const { targetField } = fieldMapping;
                setFieldByLabel(variables, targetField, "");
              }
            );
          }
        }

        // Clear selected asset from Redux
        dispatch(setSelectedAsset(null));

        // Clear asset type data from Redux
        dispatch(setAssetTypeData(null));
      }

      return;
    }

    // Trigger search when user types
    if (onFetchSuggestions && formConfig?.dataSource?.url) {
      const minChars = formConfig.dataSource.minChars || 2;
      if (inputValue.length >= minChars) {
        setIsLoading(true);
        try {
          await onFetchSuggestions(
            formConfig.dataSource.url,
            inputValue,
            formConfig.dataSource,
            formConfig
          );
        } finally {
          setIsLoading(false);
        }
      }
    }
  };

  const filterOptions = (options: AssetGroupOption[]) => {
    const term = searchTerm.toLowerCase();
    return options.filter(
      (option) =>
        option.assetName.toLowerCase().includes(term) ||
        (option.description?.toLowerCase() || "").includes(term) ||
        (option.location?.toLowerCase() || "").includes(term) ||
        (option.clientAssetAlias?.toLowerCase() || "").includes(term) ||
        (option.siteAssetAlias?.toLowerCase() || "").includes(term)
    );
  };

  const groupedOptions = {
    assets: filterOptions(
      suggestions?.filter(
        (option) => option.type === ASSET_CONSTANTS.ASSET_TYPE
      ) || []
    ),
    assetGroups: filterOptions(
      suggestions?.filter(
        (option) => option.type === ASSET_CONSTANTS.ASSET_GROUP_TYPE
      ) || []
    ),
  };

  const labelMap = React.useMemo(() => {
    const map: Record<string, string> = {};
    const add = (opt: AssetGroupOption) => {
      const typeText =
        opt.type === ASSET_CONSTANTS.ASSET_TYPE
          ? ASSET_CONSTANTS.ASSET_TYPE
          : ASSET_CONSTANTS.ASSET_GROUP_DISPLAY;
      const label = `${opt.assetName} (${typeText})`;
      map[String(opt.assetName)] = label;
    };
    (suggestions || []).forEach(add);
    return map;
  }, [suggestions]);

  const lastLabelRef = React.useRef<string>("");
  React.useEffect(() => {
    if (value && labelMap[String(value)]) {
      lastLabelRef.current = labelMap[String(value)];
    }
  }, [value, labelMap]);

  // Extract clean asset name from value (remove type suffix if present)
  const extractAssetName = (val: string): string => {
    if (!val) return "";
    const assetGroupPattern = ` (${ASSET_CONSTANTS.ASSET_GROUP_DISPLAY})`;
    const assetPattern = ` (${ASSET_CONSTANTS.ASSET_TYPE})`;
    if (val.includes(assetGroupPattern)) {
      return val.replace(assetGroupPattern, "").trim();
    }
    if (val.includes(assetPattern)) {
      return val.replace(assetPattern, "").trim();
    }
    return val.trim();
  };

  const selectedId = value ? extractAssetName(String(value)) : "";
  const selectedOption = suggestions.find(
    (o) => String(o.assetName) === selectedId
  );

  // Fetch suggestions immediately when value is set but suggestions are empty (auto-populated case)
  const hasAttemptedInitialFetch = React.useRef(false);
  React.useEffect(() => {
    const shouldFetchInitialData =
      value &&
      value.trim() !== "" &&
      !selectedOption && // Only fetch if we don't have the selected option yet
      !hasAttemptedInitialFetch.current &&
      formConfig?.dataSource?.type === "api" &&
      formConfig?.dataSource?.url &&
      onFetchSuggestions;

    if (shouldFetchInitialData) {
      hasAttemptedInitialFetch.current = true;
      setIsLoading(true);
      // Fetch with the current value to get its type information

      const minChars = formConfig.dataSource.minChars || 0;
      const searchTerm = value.length >= minChars ? value : "";
      onFetchSuggestions(
        formConfig.dataSource.url,
        searchTerm || value,
        formConfig.dataSource,
        formConfig
      )
        .then((fetchedSuggestions) => {
          if (fetchedSuggestions && Array.isArray(fetchedSuggestions)) {
            const foundOption = fetchedSuggestions.find(
              (o: any) =>
                String(o.assetName) === value ||
                String(o.value) === value ||
                String(o[formConfig?.dataSource?.textField || "assetName"]) ===
                  value
            );
            if (foundOption) {
              const optionType =
                (foundOption as any).type || (foundOption as any).Type;
              const selectedType =
                optionType === ASSET_CONSTANTS.ASSET_TYPE ||
                optionType === "asset"
                  ? ASSET_CONSTANTS.ASSET_TYPE
                  : ASSET_CONSTANTS.ASSET_GROUP_DISPLAY;

              // Update Redux state if needed
              if (
                !selectedAssetvalue?.selectedAsset ||
                selectedAssetvalue?.selectedAsset !== value ||
                selectedAssetvalue?.selectedType !== selectedType
              ) {
                dispatch(
                  setSelectedAsset({
                    selectedAsset: value,
                    selectedType: selectedType,
                  })
                );
              }

              // Set IsGroupedAsset field based on selected type
              if (variables.length > 0) {
                if (selectedType === ASSET_CONSTANTS.ASSET_GROUP_DISPLAY) {
                  setFieldByLabel(variables, "IsGroupedAsset", "Yes");
                } else if (selectedType === ASSET_CONSTANTS.ASSET_TYPE) {
                  setFieldByLabel(variables, "IsGroupedAsset", "No");
                }
              }
            }
          }
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, [
    value,
    selectedOption,
    formConfig,
    onFetchSuggestions,
    selectedAssetvalue,
    dispatch,
  ]);

  const getSelectedType = ():
    | typeof ASSET_CONSTANTS.ASSET_TYPE
    | typeof ASSET_CONSTANTS.ASSET_GROUP_DISPLAY => {
    // First priority: use selectedOption if available
    if (selectedOption) {
      return selectedOption.type === ASSET_CONSTANTS.ASSET_TYPE
        ? ASSET_CONSTANTS.ASSET_TYPE
        : ASSET_CONSTANTS.ASSET_GROUP_DISPLAY;
    }

    // Second priority: check Redux state for type information
    if (
      selectedAssetvalue?.selectedAsset === selectedId &&
      selectedAssetvalue?.selectedType
    ) {
      return selectedAssetvalue.selectedType === ASSET_CONSTANTS.ASSET_TYPE
        ? ASSET_CONSTANTS.ASSET_TYPE
        : ASSET_CONSTANTS.ASSET_GROUP_DISPLAY;
    }

    // Third priority: search in suggestions if available
    if (selectedId && suggestions.length > 0) {
      const foundOption = suggestions.find(
        (o) => String(o.assetName) === selectedId
      );
      if (foundOption) {
        return foundOption.type === ASSET_CONSTANTS.ASSET_TYPE
          ? ASSET_CONSTANTS.ASSET_TYPE
          : ASSET_CONSTANTS.ASSET_GROUP_DISPLAY;
      }
    }

    if (
      lastLabelRef.current &&
      lastLabelRef.current.includes(ASSET_CONSTANTS.ASSET_GROUP_DISPLAY)
    ) {
      return ASSET_CONSTANTS.ASSET_GROUP_DISPLAY;
    }

    if (selectedId && labelMap[selectedId]) {
      if (labelMap[selectedId].includes(ASSET_CONSTANTS.ASSET_GROUP_DISPLAY)) {
        return ASSET_CONSTANTS.ASSET_GROUP_DISPLAY;
      }
      if (labelMap[selectedId].includes(ASSET_CONSTANTS.ASSET_TYPE)) {
        return ASSET_CONSTANTS.ASSET_TYPE;
      }
    }

    if (isLoading && hasAttemptedInitialFetch.current) {
      return ASSET_CONSTANTS.ASSET_TYPE;
    }

    // Default to Asset if we can't determine (should rarely happen after suggestions load)
    return ASSET_CONSTANTS.ASSET_TYPE;
  };

  const selectedType = getSelectedType();
  // Only show type in parentheses if we're confident about it (not just a default)
  const shouldShowType =
    selectedOption ||
    (selectedAssetvalue?.selectedAsset === selectedId &&
      selectedAssetvalue?.selectedType) ||
    (selectedId && labelMap[selectedId]) ||
    (selectedId &&
      suggestions.length > 0 &&
      suggestions.some((o) => String(o.assetName) === selectedId));

  // Check if value already contains type information
  const valueStr = value ? String(value) : "";
  const hasTypeInValue =
    valueStr.includes(`(${ASSET_CONSTANTS.ASSET_GROUP_DISPLAY})`) ||
    valueStr.includes(`(${ASSET_CONSTANTS.ASSET_TYPE})`);

  const selectedDisplay = selectedOption
    ? `${selectedOption.assetName} (${
        selectedOption.type === ASSET_CONSTANTS.ASSET_TYPE
          ? ASSET_CONSTANTS.ASSET_TYPE
          : ASSET_CONSTANTS.ASSET_GROUP_DISPLAY
      })`
    : hasTypeInValue
    ? valueStr // Use value as-is if it already contains type
    : selectedId && shouldShowType
    ? `${selectedId} (${selectedType})`
    : selectedId || "";
  const isSelectedInOptions =
    !!selectedId &&
    (suggestions || []).some((o) => String(o.assetName) === selectedId);

  React.useEffect(() => {
    if (selectedId) {
      if (selectedOption) {
        const selectedType =
          selectedOption.type === ASSET_CONSTANTS.ASSET_TYPE
            ? ASSET_CONSTANTS.ASSET_TYPE
            : ASSET_CONSTANTS.ASSET_GROUP_DISPLAY;
        if (
          !selectedAssetvalue?.selectedAsset ||
          selectedAssetvalue?.selectedAsset !== selectedId ||
          selectedAssetvalue?.selectedType !== selectedType
        ) {
          dispatch(
            setSelectedAsset({
              selectedAsset: selectedId,
              selectedType: selectedType,
            })
          );
          // Set IsGroupedAsset field based on selected type
          if (variables.length > 0) {
            if (selectedType === ASSET_CONSTANTS.ASSET_GROUP_DISPLAY) {
              setFieldByLabel(variables, "IsGroupedAsset", "Yes");
            } else if (selectedType === ASSET_CONSTANTS.ASSET_TYPE) {
              setFieldByLabel(variables, "IsGroupedAsset", "No");
            }
          }
        }
      } else if (suggestions.length > 0) {
        const foundOption = suggestions.find(
          (o) =>
            String(o.assetName) === selectedId ||
            String((o as any).value) === selectedId ||
            String(
              (o as any)[formConfig?.dataSource?.textField || "assetName"]
            ) === selectedId
        );
        if (foundOption) {
          const selectedType =
            foundOption.type === ASSET_CONSTANTS.ASSET_TYPE
              ? ASSET_CONSTANTS.ASSET_TYPE
              : ASSET_CONSTANTS.ASSET_GROUP_DISPLAY;
          if (
            !selectedAssetvalue?.selectedAsset ||
            selectedAssetvalue?.selectedAsset !== selectedId ||
            selectedAssetvalue?.selectedType !== selectedType
          ) {
            dispatch(
              setSelectedAsset({
                selectedAsset: selectedId,
                selectedType: selectedType,
              })
            );
            // Set IsGroupedAsset field based on selected type
            if (variables.length > 0) {
              if (selectedType === ASSET_CONSTANTS.ASSET_GROUP_DISPLAY) {
                setFieldByLabel(variables, "IsGroupedAsset", "Yes");
              } else if (selectedType === ASSET_CONSTANTS.ASSET_TYPE) {
                setFieldByLabel(variables, "IsGroupedAsset", "No");
              }
            }
          }
        }
      }
    }
  }, [
    selectedId,
    selectedOption,
    selectedAssetvalue,
    dispatch,
    suggestions,
    formConfig,
  ]);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        mb: 0,
        "& .css-1oonbm0": { marginBottom: "0 !important" },
        "& [class*='css-1oonbm0']": { marginBottom: "0 !important" },
      }}
    >
      <Typography
        variant="body2"
        sx={{
          fontWeight: 600,
          color: "#666",
          mb: 1,
          fontSize: "0.875rem",
        }}
      >
        {label}
        {required && (
          <span style={{ color: "#f44336", marginLeft: "2px" }}>*</span>
        )}
      </Typography>
      <FormControl
        fullWidth
        error={error}
        disabled={disabled || readOnly}
        size="small"
        sx={{
          // ...commonFieldSx,
          position: "relative",
          height: "auto",
          "& .MuiSelect-select": {
            paddingTop: "8px",
            paddingBottom: "8px",
          },
          // ReadOnly styling
          ...(readOnly && {
            "& .MuiInputBase-root": {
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
            },
          }),
        }}
      >
        <TextField
          ref={selectRef}
          value={searchTerm || selectedDisplay || ""}
          onChange={handleInputChange}
          onFocus={handleOpen}
          onClick={handleOpen}
          disabled={disabled || readOnly}
          error={error}
          helperText={helperText}
          InputProps={{
            endAdornment: (
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                {!!value && !disabled && !readOnly && (
                  <IconButton
                    aria-label="Clear selection"
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      onChange("");
                      setSearchTerm("");
                      // reset last request so opening will refetch initial list if needed
                      lastRequestRef.current = "";
                      lastLabelRef.current = ""; // Clear cached label to prevent repopulation

                      // Clear related fields when selection is cleared
                      if (variables.length > 0) {
                        // Clear location field
                        setFieldByLabel(
                          variables,
                          TICKET_VARIABLES.Location,
                          ""
                        );

                        // Clear description field
                        setFieldByLabel(
                          variables,
                          TICKET_VARIABLES.AssetDescription,
                          ""
                        );

                        // Clear location description field
                        setFieldByLabel(
                          variables,
                          TICKET_VARIABLES.LocationDescription,
                          ""
                        );

                        // Clear asset type field
                        setFieldByLabel(variables, "AssetType", "");

                        // Clear IsGroupedAsset field
                        setFieldByLabel(variables, "IsGroupedAsset", "");

                        // Clear warranty expiration date field
                        setFieldByLabel(
                          variables,
                          "WarrantyExpirationDate",
                          ""
                        );

                        // Clear manufacturer field
                        setFieldByLabel(variables, "Manufacturer", "");
                        setFieldByLabel(variables, "ExpectedLife", "");

                        // Clear other populated fields if formConfig has populatesFields
                        if (formConfig?.populatesFields) {
                          if (onPopulateFields) {
                            onPopulateFields(
                              null,
                              formConfig.populatesFields,
                              variables
                            );
                          } else {
                            // Fallback: manually clear all fields mapped in populatesFields
                            formConfig.populatesFields.forEach(
                              (fieldMapping: any) => {
                                const { targetField } = fieldMapping;
                                setFieldByLabel(variables, targetField, "");
                              }
                            );
                          }
                        }

                        // Clear selected asset from Redux
                        dispatch(setSelectedAsset(null));

                        // Clear asset type data from Redux
                        dispatch(setAssetTypeData(null));
                      }
                    }}
                    sx={{
                      p: 0,
                      color: "#888",
                      "&:hover": { color: "#555" },
                      minWidth: "20px",
                      width: "20px",
                      height: "20px",
                    }}
                  >
                    <CloseIcon sx={{ fontSize: "14px" }} />
                  </IconButton>
                )}
                {onOpenAssetListModal &&
                  value &&
                  // Show icon if it's an Asset Group - check multiple sources for type information
                  (selectedType === ASSET_CONSTANTS.ASSET_GROUP_DISPLAY ||
                    (selectedAssetvalue?.selectedAsset &&
                      selectedAssetvalue?.selectedType ===
                        ASSET_CONSTANTS.ASSET_GROUP_DISPLAY) ||
                    (selectedOption &&
                      selectedOption.type ===
                        ASSET_CONSTANTS.ASSET_GROUP_TYPE) ||
                    // Check if display text contains "(Asset Group)" - handles autopopulated cases
                    (selectedDisplay &&
                      selectedDisplay.includes(
                        `(${ASSET_CONSTANTS.ASSET_GROUP_DISPLAY})`
                      )) ||
                    // Check lastLabelRef which caches the label with type info
                    (lastLabelRef.current &&
                      lastLabelRef.current.includes(
                        ASSET_CONSTANTS.ASSET_GROUP_DISPLAY
                      ))) && (
                    <CustomTooltip
                      value="Asset list for the Asset group"
                      alwaysShow
                      isText={false}
                    >
                      <IconButton
                        aria-label="Open Asset List"
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          setMenuOpen(false);
                          // Ensure Redux state is updated before opening modal
                          if (selectedId && selectedOption) {
                            const selectedType =
                              selectedOption.type === ASSET_CONSTANTS.ASSET_TYPE
                                ? ASSET_CONSTANTS.ASSET_TYPE
                                : ASSET_CONSTANTS.ASSET_GROUP_DISPLAY;
                            dispatch(
                              setSelectedAsset({
                                selectedAsset: selectedId,
                                selectedType: selectedType,
                              })
                            );
                            // Pass the selectedId directly to ensure it's available even if Redux update is delayed
                            if (onOpenAssetListModal) {
                              onOpenAssetListModal(selectedId);
                            }
                          } else if (selectedId) {
                            // If we have selectedId but no selectedOption, still try to open
                            // This handles the case where suggestions haven't loaded yet
                            dispatch(
                              setSelectedAsset({
                                selectedAsset: selectedId,
                                selectedType:
                                  ASSET_CONSTANTS.ASSET_GROUP_DISPLAY, // Default to Asset Group for icon visibility
                              })
                            );
                            if (onOpenAssetListModal) {
                              onOpenAssetListModal(selectedId);
                            }
                          }
                        }}
                        sx={{
                          p: 0,
                          color: "#1976d2",
                          "&:hover": {
                            color: "#1565c0",
                            backgroundColor: "#e3f2fd",
                          },
                          minWidth: "20px",
                          width: "20px",
                          height: "20px",
                          borderRadius: "4px",
                        }}
                      >
                        <ListAltIcon sx={{ fontSize: "16px" }} />
                      </IconButton>
                    </CustomTooltip>
                  )}
                <ArrowDropDownIcon
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!disabled && !readOnly) {
                      handleOpen();
                    }
                  }}
                  sx={{
                    fontSize: "18px",
                    color: "#666",
                    cursor: "pointer",
                  }}
                />
              </Box>
            ),
          }}
          sx={{
            height: "40px",
            width: "100%",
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

        {/* Dropdown Menu */}
        {menuOpen && (
          <Box
            data-dropdown-menu
            sx={{
              position: "absolute",
              top: "100%",
              left: 0,
              right: 0,
              zIndex: 1300,
              backgroundColor: "white",
              border: "1px solid #e0e0e0",
              borderRadius: 1,
              boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.12)",
              maxHeight: 400,
              overflowY: "auto",
              mt: 0.25,
              minWidth: 600,
            }}
          >
            {/* Table Headers */}
            <Box
              sx={{
                position: "sticky",
                top: 0,
                backgroundColor: "#f5f5f5",
                borderBottom: "1px solid #e0e0e0",
                py: 0.75,
                px: 1,
                zIndex: 1,
              }}
            >
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={3}>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      fontWeight: 600,
                      fontSize: "0.875rem",
                      color: "text.primary",
                      lineHeight: 1.2,
                    }}
                  >
                    Asset Name
                  </Typography>
                </Grid>
                <Grid item xs={3}>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      fontWeight: 600,
                      fontSize: "0.875rem",
                      color: "text.primary",
                      lineHeight: 1.2,
                    }}
                  >
                    Client Alias
                  </Typography>
                </Grid>
                <Grid item xs={3}>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      fontWeight: 600,
                      fontSize: "0.875rem",
                      color: "text.primary",
                      lineHeight: 1.2,
                    }}
                  >
                    Site Alias
                  </Typography>
                </Grid>
                <Grid item xs={3}>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      fontWeight: 600,
                      fontSize: "0.875rem",
                      color: "text.primary",
                      lineHeight: 1.2,
                    }}
                  >
                    Location
                  </Typography>
                </Grid>
              </Grid>
            </Box>

            {/* Loading Indicator */}
            {isLoading && (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  py: 4,
                }}
              >
                <CircularProgress size={24} />
              </Box>
            )}

            {/* No results message */}
            {!isLoading &&
              groupedOptions.assets.length === 0 &&
              groupedOptions.assetGroups.length === 0 &&
              !selectedId && (
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    py: 4,
                    color: "#666",
                  }}
                >
                  <Typography variant="body2">
                    {searchTerm ? "No results found" : "Type to search..."}
                  </Typography>
                </Box>
              )}

            {!isLoading && selectedId && !isSelectedInOptions && (
              <>
                <Box
                  sx={{
                    px: 1,
                    py: 0.5,
                    backgroundColor: "#e3f2fd",
                    borderBottom: "1px solid #e0e0e0",
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    color: "#1976d2",
                  }}
                >
                  Selected
                </Box>
                <Box
                  sx={{
                    width: "100%",
                    py: 0.8,
                    px: 1,
                    backgroundColor: "white",
                    "&:hover": { backgroundColor: "#f5f5f5" },
                    borderBottom: "1px solid #e0e0e0",
                    cursor: "pointer",
                  }}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleOptionSelect(selectedId);
                    setSearchTerm("");
                    setMenuOpen(false);
                  }}
                >
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={3}>
                      <CustomTooltip value={selectedDisplay}>
                        <Typography
                          variant="body2"
                          noWrap
                          sx={{
                            fontWeight: 500,
                            fontSize: "0.875rem",
                            color: "text.primary",
                          }}
                        >
                          {selectedDisplay}
                        </Typography>
                      </CustomTooltip>
                    </Grid>
                    <Grid item xs={3}>
                      <Typography variant="body2" sx={{ fontSize: "0.875rem" }}>
                        {" "}
                      </Typography>
                    </Grid>
                    <Grid item xs={3}>
                      <Typography variant="body2" sx={{ fontSize: "0.875rem" }}>
                        {" "}
                      </Typography>
                    </Grid>
                    <Grid item xs={3}>
                      <Typography variant="body2" sx={{ fontSize: "0.875rem" }}>
                        {" "}
                      </Typography>
                    </Grid>
                  </Grid>
                </Box>
              </>
            )}

            {!isLoading && groupedOptions.assetGroups.length > 0 && (
              <>
                <Box
                  sx={{
                    px: 1,
                    py: 0.5,
                    backgroundColor: "#e3f2fd",
                    borderBottom: "1px solid #e0e0e0",
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    color: "#1976d2",
                  }}
                >
                  Asset Groups
                </Box>
                {groupedOptions.assetGroups.map((option) => (
                  <Box
                    key={option.id}
                    sx={{
                      width: "100%",
                      py: 0.8,
                      px: 1,
                      backgroundColor: "white",
                      "&:hover": { backgroundColor: "#f5f5f5" },
                      borderBottom: "1px solid #e0e0e0",
                      cursor: "pointer",
                    }}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleOptionSelect(option.assetName.toString());
                      setSearchTerm("");
                      setMenuOpen(false);
                    }}
                  >
                    <Grid container spacing={2} alignItems="center">
                      <Grid item xs={3}>
                        <CustomTooltip value={option.assetName || " "}>
                          <Typography
                            variant="body2"
                            noWrap
                            sx={{
                              fontWeight: 500,
                              fontSize: "0.875rem",
                              color: "text.primary",
                            }}
                          >
                            {option.assetName || " "}
                          </Typography>
                        </CustomTooltip>
                      </Grid>
                      <Grid item xs={3}>
                        <CustomTooltip value={option.clientAssetAlias || " "}>
                          <Typography
                            variant="body2"
                            noWrap
                            sx={{
                              fontWeight: 400,
                              fontSize: "0.875rem",
                              color: "text.secondary",
                            }}
                          >
                            {option.clientAssetAlias || " "}
                          </Typography>
                        </CustomTooltip>
                      </Grid>
                      <Grid item xs={3}>
                        <CustomTooltip value={option.siteAssetAlias || " "}>
                          <Typography
                            variant="body2"
                            noWrap
                            sx={{
                              fontWeight: 400,
                              fontSize: "0.875rem",
                              color: "text.secondary",
                            }}
                          >
                            {option.siteAssetAlias || " "}
                          </Typography>
                        </CustomTooltip>
                      </Grid>
                      <Grid item xs={3}>
                        <CustomTooltip value={option.location || " "}>
                          <Typography
                            variant="body2"
                            noWrap
                            sx={{
                              fontWeight: 400,
                              fontSize: "0.875rem",
                              color: "text.secondary",
                            }}
                          >
                            {option.location || " "}
                          </Typography>
                        </CustomTooltip>
                      </Grid>
                    </Grid>
                  </Box>
                ))}
              </>
            )}

            {!isLoading && groupedOptions.assets.length > 0 && (
              <>
                <Box
                  sx={{
                    px: 1,
                    py: 0.5,
                    backgroundColor: "#e3f2fd",
                    borderBottom: "1px solid #e0e0e0",
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    color: "#1976d2",
                  }}
                >
                  Assets
                </Box>
                {groupedOptions.assets.map((option) => (
                  <Box
                    key={option.id}
                    sx={{
                      width: "100%",
                      py: 0.8,
                      px: 1,
                      backgroundColor: "white",
                      "&:hover": { backgroundColor: "#f5f5f5" },
                      borderBottom: "1px solid #e0e0e0",
                      cursor: "pointer",
                    }}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleOptionSelect(option.assetName.toString());
                      setSearchTerm("");
                      setMenuOpen(false);
                    }}
                  >
                    <Grid container spacing={2} alignItems="center">
                      <Grid item xs={3}>
                        <CustomTooltip value={option.assetName || " "}>
                          <Typography
                            variant="body2"
                            noWrap
                            sx={{
                              fontWeight: 500,
                              fontSize: "0.875rem",
                              color: "text.primary",
                            }}
                          >
                            {option.assetName || " "}
                          </Typography>
                        </CustomTooltip>
                      </Grid>
                      <Grid item xs={3}>
                        <CustomTooltip value={option.clientAssetAlias || " "}>
                          <Typography
                            variant="body2"
                            noWrap
                            sx={{
                              fontWeight: 400,
                              fontSize: "0.875rem",
                              color: "text.secondary",
                            }}
                          >
                            {option.clientAssetAlias || " "}
                          </Typography>
                        </CustomTooltip>
                      </Grid>
                      <Grid item xs={3}>
                        <CustomTooltip value={option.siteAssetAlias || " "}>
                          <Typography
                            variant="body2"
                            noWrap
                            sx={{
                              fontWeight: 400,
                              fontSize: "0.875rem",
                              color: "text.secondary",
                            }}
                          >
                            {option.siteAssetAlias || " "}
                          </Typography>
                        </CustomTooltip>
                      </Grid>
                      <Grid item xs={3}>
                        <CustomTooltip value={option.location || " "}>
                          <Typography
                            variant="body2"
                            noWrap
                            sx={{
                              fontWeight: 400,
                              fontSize: "0.875rem",
                              color: "text.secondary",
                            }}
                          >
                            {option.location || " "}
                          </Typography>
                        </CustomTooltip>
                      </Grid>
                    </Grid>
                  </Box>
                ))}
              </>
            )}
          </Box>
        )}
        {helperText && <FormHelperText>{helperText}</FormHelperText>}
      </FormControl>
    </Box>
  );
};

export default AssetGroupSelect;
