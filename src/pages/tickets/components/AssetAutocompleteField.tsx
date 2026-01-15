import React, { useCallback, useState, memo, useEffect} from "react";
import { FormVariable, TICKET_VARIABLES } from "../constants/TicketsConstants";
import {
  TextField,
  Autocomplete,
  Box,
  Typography,
  Grid,
  Paper,
  Popper,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import CTooltip from "../../../components/formComponents/CTooltip";
import { palette } from "../../../theme/palette";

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
  suggestions: AssetOption[];
  loading: boolean;
  commonFieldSx?: any;
  onFieldChange: (path: string, value: string) => void;
  onPopulateFields: (option: any, populatesFields: any[], variables: FormVariable[]) => void;
  onFetchSuggestions: (url: string, keyword: string, param: any, formConfig?: any) => Promise<void>;
}

const CustomPopper = (props: any) => (
  <Popper
    {...props}
    modifiers={[{ name: "offset", options: { offset: [0, 1] } }]}
    sx={{
      width: "fit-content",
      minWidth: 600,
      maxWidth: "90vw",
      boxShadow: "0px 2px 8px rgba(0, 0, 0, 0.12), 0px 2px 4px rgba(0, 0, 0, 0.08)",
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
    (v) => v.formVariableLabel.replace(/\s/g, "") === fieldLabel.replace(/\s/g, "")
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
    setFieldByLabel(variables, TICKET_VARIABLES.Location, "", fieldPath, onFieldChange);
    setFieldByLabel(variables, TICKET_VARIABLES.LocationDescription, "", fieldPath, onFieldChange);
    setFieldByLabel(variables, TICKET_VARIABLES.AssetDescription, "", fieldPath, onFieldChange);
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
      value: option.location || "" 
    },
    { 
      condition: option.locationDescription || option.location, 
      label: TICKET_VARIABLES.LocationDescription, 
      value: option.locationDescription || option.location || "" 
    },
    { 
      condition: option.description, 
      label: TICKET_VARIABLES.AssetDescription, 
      value: option.description || "" 
    },

  ];

  fieldMappings.forEach(({ condition, label, value }) => {
    if (condition) {
      setFieldByLabel(variables, label, value, fieldPath, onFieldChange);
    }
  });
};

const areArraysEqual = (arr1: AssetOption[], arr2: AssetOption[]) => {
  if (arr1.length !== arr2.length) return false;
  return arr1.every((item, index) => {
    const item1 = getOptionId(item)?.toString();
    const item2 = getOptionId(arr2[index])?.toString();
    return item1 === item2;
  });
};

export const AssetAutocompleteField = memo<AssetAutocompleteFieldProps>(
  ({
    variable,
    fieldPath,
    variables,
    formConfig,
    isRequired,
    isDisabled,
    hasError,
    errorText,
    suggestions,
    loading,
    onFieldChange,
    onPopulateFields,
    onFetchSuggestions,
    commonFieldSx = {},
  }) => {
    const [inputValue, setInputValue] = useState("");
    const [hasFetched, setHasFetched] = useState(false);
    const [isUserTyping, setIsUserTyping] = useState(false);
    const { t } = useTranslation(["AllTickets", "common"]);
    const colors = palette();

    const currentValue = suggestions.find(
      (option) => getOptionId(option)?.toString() === variable?.variableValue?.toString()
    ) || null;

    const handleChange = useCallback(
      (_: any, newValue: AssetOption | null) => {
        setIsUserTyping(false);        
        if (!newValue) {
          setInputValue("");
          onFieldChange(fieldPath, "");
          if (formConfig?.populatesFields) {
            onPopulateFields(null, formConfig.populatesFields, variables);
          }
          clearRelatedFields(variables, fieldPath, onFieldChange);
          return;
        }

        const newValueId = getOptionId(newValue);
        const newValueLabel = getOptionDisplayName(newValue);
        
        setInputValue(newValueLabel);
        onFieldChange(fieldPath, newValueId.toString());

        if (formConfig?.populatesFields) {
          onPopulateFields(newValue, formConfig.populatesFields, variables);
        }
        
        populateRelatedFields(newValue, variables, fieldPath, onFieldChange);
      },
      [fieldPath, formConfig?.populatesFields, variables, onFieldChange, onPopulateFields]
    );

    const handleInputChange = useCallback(
      (_: any, newInputValue: string, reason: string) => {
        if (reason === 'reset') {
          return;
        }

        setIsUserTyping(true);
        setInputValue(newInputValue);

        if (!newInputValue || newInputValue.trim() === "") {
          onFieldChange(fieldPath, "");
          if (formConfig?.populatesFields) {
            onPopulateFields(null, formConfig.populatesFields, variables);
          }
          clearRelatedFields(variables, fieldPath, onFieldChange);
          setIsUserTyping(false);
          return;
        }
        const minChars = formConfig?.dataSource?.minChars || 2;
        if (newInputValue.length >= minChars) {
          onFetchSuggestions(
            formConfig?.dataSource?.url || "",
            newInputValue,
            formConfig?.dataSource,
            formConfig
          );
        }
      },
      [fieldPath, formConfig, variables, onFieldChange, onPopulateFields, onFetchSuggestions]
    );

    const handleOpen = useCallback(() => {
      const searchValue = inputValue || "";  
      if (formConfig?.dataSource?.type === "api") {
        onFetchSuggestions(
          formConfig.dataSource.url || "",
          searchValue,
          formConfig.dataSource,
          formConfig
        );
      }
    }, [inputValue, formConfig, onFetchSuggestions]);

    const isOptionEqualToValue = useCallback((option: AssetOption, value: AssetOption) => {
      if (!option || !value) return false;
      return getOptionId(option)?.toString() === getOptionId(value)?.toString();
    }, []);

    const renderOption = useCallback((
      props: React.HTMLAttributes<HTMLLIElement>,
      option: AssetOption
    ) => (
      <li {...props} style={{ ...props.style, padding: 0, listStyle: 'none' }}>
        <Box
          sx={{
            width: '100%',
            py: 0.8,
            backgroundColor: 'white',
            '&:hover': { backgroundColor: colors.grey[100] },
            borderBottom: '1px solid',
            borderColor: 'divider',
            cursor: 'pointer'
          }}
        >
          <Grid container spacing={0} alignItems="center">
            {[
              { value: getOptionDisplayName(option), xs: 4 },
              { value: option.clientAssetAlias || "", xs: 4 },
              { value: option.siteAssetAlias || "", xs: 4 },
            ].map(({ value, xs }, index) => (
              <Grid item xs={xs} key={index}>
                <Box sx={{ px: 1 }}>
                  <CTooltip value={value || ' '}>
                    <Typography 
                      variant="body2" 
                      noWrap 
                      sx={{ 
                        fontWeight: index === 0 ? 500 : 400,
                        fontSize: '0.875rem',
                        color: index === 0 ? 'text.primary' : 'text.secondary'
                      }}
                    >
                      {value || ' '}
                    </Typography>
                  </CTooltip>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Box>
      </li>
    ), [colors]);

    const ListboxComponent = useCallback(
      React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLElement>>(
        (props, ref) => (
          <Box ref={ref}>
            <Paper 
              elevation={0}
              sx={{ 
                position: 'relative',
                backgroundColor: colors.grey[200],
                borderColor: 'divider',
                zIndex: 2
              }}
            >
              <Box sx={{ py: 0.75, marginTop: 1 }}>
                <Grid container spacing={0} alignItems="center">
                  {['Asset Name', 'Client Alias', 'Site Alias'].map((header) => (
                    <Grid item xs={4} key={header}>
                      <Box sx={{ px: 1 }}>
                        <Typography 
                          variant="subtitle2" 
                          sx={{ 
                            fontWeight: 600,
                            fontSize: '0.875rem',
                            color: 'text.primary',
                            lineHeight: 1.2,
                          }}
                        >
                          {header}
                        </Typography>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            </Paper>
            
            <Box 
              {...props}
              sx={{ 
                maxHeight: '350px',
                overflowY: 'auto',
                overflowX: 'hidden',
                width: '100%',
                '& > li:last-child > div': { borderBottom: 'none' }
              }}
            >
              {props.children}
            </Box>
          </Box>
        )
      ), [colors]);

    useEffect(() => {
      if (!variable?.variableValue?.trim()) {
        if (!isUserTyping) {
          setInputValue("");
        }
        setHasFetched(false);
        return;
      }

      const matchingOption = suggestions.find(
        (option) => getOptionId(option)?.toString() === variable.variableValue?.toString()
      );
      
      if (matchingOption && !isUserTyping) {
        const displayName = getOptionDisplayName(matchingOption);
        setInputValue(displayName);
      }
    }, [variable?.variableValue, isUserTyping]);

    useEffect(() => {

      if (variable?.variableValue?.trim() && suggestions.length > 0 && !isUserTyping) {
        const matchingOption = suggestions.find(
          (option) => getOptionId(option)?.toString() === variable.variableValue?.toString()
        );
        
        if (matchingOption) {
          const displayName = getOptionDisplayName(matchingOption);
          if (inputValue !== displayName) {
            setInputValue(displayName);
          }
        }
      }
    }, [suggestions, isUserTyping]);

    useEffect(() => {
      if (
        formConfig?.dataSource?.type === "api" && 
        variable?.variableValue?.trim() &&
        !hasFetched
      ) {
        setHasFetched(true);
        onFetchSuggestions(
          formConfig.dataSource.url || "",
          "",
          formConfig.dataSource,
          formConfig
        );
      }
    }, [formConfig, variable?.variableValue, hasFetched, onFetchSuggestions]);

    const cleanLabel = variable.formVariableLabel.replace(/\*$/, "");

    return (
      <Autocomplete<AssetOption>
        fullWidth
        disabled={isDisabled}
        options={suggestions}
        loading={loading}
        getOptionLabel={getOptionDisplayName}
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
        ListboxComponent={ListboxComponent}
        PopperComponent={CustomPopper}
        filterOptions={(options: AssetOption[], params: any) => {
          const { inputValue } = params;
          if (!inputValue) return options;
          
          const searchFields = ['assetName', 'clientAssetAlias', 'siteAssetAlias'];
          const searchTerm = inputValue.toLowerCase();
          
          return options.filter((option) =>
            searchFields.some(field => {
              const fieldValue = option[field as keyof AssetOption];
              return fieldValue ? fieldValue.toString().toLowerCase().includes(searchTerm) : false;
            }) ||
            getOptionId(option).toString().toLowerCase().includes(searchTerm)
          );
        }}
        sx={{
          ...commonFieldSx,
          my: 0,
          height: "auto",
          "& .MuiFormLabel-asterisk, & .MuiInputLabel-asterisk": {
            color: "#f44336",
          },
        }}
        clearText="Clear"
        renderInput={(params) => (
          <TextField
            {...params}
            label={cleanLabel}
            required={isRequired}
            error={hasError}
            helperText={errorText}
            size="small"
          />
        )}
        renderOption={renderOption}
        noOptionsText={t("NoOptionsFound", { ns: ["AllTickets"] })}
        loadingText={t("LoadingOptions", { ns: ["AllTickets"] })}
      />
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.variable?.variableValue === nextProps.variable?.variableValue &&
      prevProps.isDisabled === nextProps.isDisabled &&
      prevProps.hasError === nextProps.hasError &&
      prevProps.errorText === nextProps.errorText &&
      prevProps.loading === nextProps.loading &&
      areArraysEqual(prevProps.suggestions, nextProps.suggestions)
    );
  }
);

export default AssetAutocompleteField;