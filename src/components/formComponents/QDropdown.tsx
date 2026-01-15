import {
  Autocomplete,
  CircularProgress,
  FormControl,
  FormHelperText,
  TextField,
} from "@mui/material";
import React, { useEffect, useState, useMemo, useRef } from "react";
import { Controller } from "react-hook-form";
import { palette } from "../../theme/palette";
import InputAdornment from "@mui/material/InputAdornment";
import ClearIcon from "@mui/icons-material/Clear";
import { useTranslation } from "react-i18next";

interface Option {
  id: number;
  name: string;
}

const QAutoComplete: React.FC<{
  options: readonly Option[] | Option[];
  name: string;
  label: string;
  control: any;
  defaultValues?: any;
  setSearchTerm: (term: string) => void;
  loading?: boolean;
  disabled?: boolean;
  noOptionsText?: string;
  selectByName?: boolean;
  triggerApiOnChange?: boolean;
  onChangeApiCall?: (value: any) => void;
  getLocationData?: (option: Option) => void;
  searchTerm?: string;
  reset?: (values: any) => void;
  backGroundColor?: string;
  crossIcon?: boolean;
  datatestid?: string;
  isRequired?: boolean;
  placeholder?: string;
  onBlur?: () => void; 
}> = ({
  options,
  name,
  label,
  control,
  defaultValues,
  setSearchTerm,
  loading,
  disabled,
  noOptionsText,
  selectByName = false,
  triggerApiOnChange = false,
  onChangeApiCall,
  getLocationData,
  searchTerm,
  reset,
  crossIcon,
  backGroundColor,
  datatestid,
  placeholder,
  isRequired = false,
  onBlur, 
}) => {
  const colors = palette();
  const [inputValue, setInputValue] = useState("");
  const [selectedValue, setSelectedValue] = useState<Option | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isClear, setisClear] = useState(false);
  const { t } = useTranslation(["common", "AllTickets", "home"]);
  type InitState = "INITIAL_STATE" | "CLEARED" | "USER_EDITED";
  const stateRef = useRef<InitState>("INITIAL_STATE");
  const backspaceUsedRef = useRef(false);
  const lastKnownValueRef = useRef<string | number | null>(null);

  // Create the final label with red asterisk if required
  const finalLabel = (
    <>
      {label}
      {isRequired && <span style={{ color: "red" }}>*</span>}
    </>
  );

  useEffect(() => {
    if (searchTerm === "" && stateRef.current === "INITIAL_STATE") {
      setInputValue("");
      setSelectedValue(null);
      setIsSearching(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    if (
      isClear ||
      stateRef.current === "CLEARED" ||
      stateRef.current === "USER_EDITED" ||
      backspaceUsedRef.current
    ) {
      return;
    }
    if (!defaultValues || !defaultValues[name]) {
      return;
    }
    if (lastKnownValueRef.current === defaultValues[name]) {
      return;
    }
    const defaultOption = options.find((option) =>
      selectByName
        ? option.name === defaultValues[name]
        : option.id === defaultValues[name]
    );

    if (defaultOption) {
      setSelectedValue(defaultOption);
      setInputValue(defaultOption.name);
      lastKnownValueRef.current = defaultValues[name];
    }
  }, [defaultValues, name, options, selectByName, isClear]);

  const handleClear = (field: any, event: React.MouseEvent) => {
    event.stopPropagation();
    setisClear(true);
    stateRef.current = "CLEARED";
    setInputValue("");
    setSelectedValue(null);
    setSearchTerm("");
    setIsSearching(false);

    field.onChange("");

    if (reset) {
      reset({ [field.name]: null });
    }

    setTimeout(() => {
      setisClear(false);
    }, 0);
  };

  const handleBlur = () => {
    setIsSearching(false);
    if (onBlur) {
      onBlur();
    }
  };

  const displayOptions = useMemo(() => {
    if (inputValue !== "" || isSearching) {
      return [...options];
    }

    if (selectedValue) {
      const selectedInOptions = options.find((o) => o.id === selectedValue.id);
      return selectedInOptions ? [...options] : [selectedValue, ...options];
    }

    return [...options];
  }, [isSearching, selectedValue, options, inputValue]);

  return (
    <Controller
      name={name}
      control={control}
      defaultValue={defaultValues?.[name] || ""}
      render={({ field, fieldState }) => (
        <FormControl error={!!fieldState.error} fullWidth>
          <Autocomplete
            {...field}
            options={displayOptions}
            data-testId={datatestid}
            autoComplete
            includeInputInList
            filterOptions={(x) => x}
            noOptionsText={inputValue ? noOptionsText : ""}
            getOptionLabel={(option) => option?.name || ""}
            isOptionEqualToValue={(option, value) => {
              if (!option || !value) return false;
              return option.id === value.id;
            }}
            disabled={disabled}
            onBlur={handleBlur} 
            slotProps={{
              popper: {
                sx: {
                  "& .MuiPaper-root": {
                    border: `0px solid ${colors.grey[400]}`,
                  },
                },
              },
            }}
            onInputChange={(_, value, reason) => {
              if (isClear) return;
              if (reason === "input" && inputValue.length > value.length) {
                backspaceUsedRef.current = true;
                stateRef.current = "USER_EDITED";
              }

              setInputValue(value);

              if (reason === "input") {
                setIsSearching(true);
                stateRef.current = "USER_EDITED";
                setSearchTerm(value);
              } else if (reason === "clear") {
                // Handle clear event
                setSelectedValue(null);
                field.onChange("");
                setSearchTerm("");
                setIsSearching(false);
                stateRef.current = "USER_EDITED";
              }
            }}
            onChange={(_, selectedOption) => {
              console.log("Selection changed:", { selectedOption });

              if (isClear) return;

              stateRef.current = "USER_EDITED";

              setSelectedValue(selectedOption);
              setIsSearching(false);

              const selectedOptionValue = selectedOption
                ? selectByName
                  ? selectedOption.name
                  : selectedOption.id
                : null;

              if (selectedOption) {
                setInputValue(selectedOption.name);
                lastKnownValueRef.current = selectedOptionValue;
              } else {
                setInputValue("");
                lastKnownValueRef.current = null;
              }

              field.onChange(selectedOptionValue);

              backspaceUsedRef.current = false;

              if (triggerApiOnChange && onChangeApiCall) {
                onChangeApiCall(selectedOptionValue);
              }
              if (getLocationData && selectedOption) {
                getLocationData(selectedOption);
              }
            }}
            value={selectedValue}
            inputValue={inputValue}
            loading={loading}
            onKeyDown={(e) => {
              if (e.key === "Backspace") {
                backspaceUsedRef.current = true;
                stateRef.current = "USER_EDITED";
              }
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                sx={{
                  "& .MuiFormLabel-root": {
                    color: `${
                      fieldState.error ? colors.error.main : colors.grey[600]
                    } !important`,
                  },
                  "& .Mui-focused": {
                    color: colors.grey[600],
                  },
                  "& .MuiInputBase-root": {
                    background: backGroundColor ?? colors.common.white,
                    borderRadius: "10px",
                    color: colors.grey[600],
                    borderColor: colors.grey[400],
                    boxShadow:
                      !inputValue && !selectedValue ? "none" : undefined,
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor: colors.grey[400],
                    },

                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: colors.grey[400],
                    },
                  },
                  "& .MuiAutocomplete-clearIndicator": {
                    display: "none",
                  }
                }}
                label={finalLabel} // Use finalLabel instead of label
                placeholder={
                  placeholder
                    ? placeholder
                    : t("EnterKeyword", { ns: ["common"] })
                }
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {loading ? (
                        <CircularProgress color="inherit" size={20} />
                      ) : null}
                      {params.InputProps.endAdornment}
                      {crossIcon && (inputValue || selectedValue) && (
                        <InputAdornment position="end">
                          {!disabled && (
                            <ClearIcon
                              style={{ cursor: "pointer" }}
                              onClick={(e) => handleClear(field, e)}
                            />
                          )}
                        </InputAdornment>
                      )}
                    </>
                  ),
                }}
              />
            )}
          />
          <FormHelperText sx={{ top: "-25px", position: "relative" }}>
            {fieldState?.error?.message}
          </FormHelperText>
        </FormControl>
      )}
    />
  );
};

export default QAutoComplete;
