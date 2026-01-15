import React, { useRef } from "react";
import {
  Autocomplete,
  Box,
  Checkbox,
  ListItemText,
  TextField,
  Popper,
  Chip,
  colors,
  Tooltip,
} from "@mui/material";
import { Controller } from "react-hook-form";
import { palette } from "../../theme/palette";
import { t } from "i18next";
const CustomPopper = ({ popperCustomSX, ...props }: any) => {
  return (
    <Popper
      {...props}
      modifiers={[
        {
          name: "offset",
          options: {
            offset: [0, 1],
          },
        },
      ]}
      sx={popperCustomSX}
    />
  );
};

interface AutocompleteComponentProps {
  control: any;
  hideLabel?: boolean;
  customSX?: any;
  popperCustomSX?: any;
  placeholder?: string;
  name: string;
  options: any;
  disabled?: boolean;
  label: string;
  defaultValue?: number;
  multiple?: boolean;
  datatestid?: string;
  chipLimit?: number;
  chipTextLimit?: number;
  clearable?: boolean;
  isRequired?: boolean; 
}

const CAutocomplete: React.FC<AutocompleteComponentProps> = ({
  control,
  hideLabel,
  customSX,
  popperCustomSX,
  placeholder,
  name,
  options = [],
  label,
  defaultValue,
  disabled,
  multiple = false,
  datatestid,
  chipLimit = 2,
  chipTextLimit = 15,
  clearable = false,
  isRequired = false, 
}) => {
  const colors = palette();
  const selectall = useRef(false);
  //Track scroll position
  const scrollTopRef = useRef(0);
  const listboxRef = useRef<HTMLUListElement | null>(null);

  const handleSelectAll = (field: any, selected: boolean) => {
    if (!selected) {
      selectall.current = true;
      field.onChange(
        options
          .filter((option: any) => option.id !== -1)
          .map((option: any) => option.id)
      );
    } else {
      selectall.current = false;
      field.onChange([]);
    }
  };

  if (multiple && options && options?.length !== 0) {
    options = [{ id: -1, name: t("SelectAll", { ns: ["users"] }) }, ...options];
  }

  // method to truncate text
  const truncateText = (text: any, limit: Number) => {
    if (!text) return "";
    return text.length > limit ? `${text.substring(0, limit)}...` : text;
  };

  // Create the final label with red asterisk if required
  const finalLabel = (
    <>
      {label}
      {isRequired && <span style={{ color: "red" }}>*</span>}
    </>
  );

  return (
    <Box sx={{ display: "flex", gap: 2, width: "100%" }}>
      <Controller
        name={name}
        control={control}
        defaultValue={
          defaultValue
            ? options?.find((option: any) => option?.id === defaultValue) ||
              null
            : null
        }
        render={({ field, fieldState }) => {
          // Check if there are selected values
          const hasSelectedValues = multiple
            ? field.value && field.value.length > 0
            : field.value !== null && field.value !== undefined;

          return (
            <Autocomplete
              {...field}
              disabled={disabled}
              multiple={multiple}
              limitTags={chipLimit}
              disableCloseOnSelect={multiple}
              options={options}
              getOptionLabel={(option) => option.name}
              data-testid={datatestid}
              disableClearable={!clearable}
              PopperComponent={(popperProps) => (
                <CustomPopper
                  {...popperProps}
                  popperCustomSX={popperCustomSX}
                />
              )}
              //  scroll tracking
              ListboxProps={{
                onScroll: (event: React.SyntheticEvent) => {
                  scrollTopRef.current = (event.currentTarget as HTMLElement).scrollTop;
                },
                ref: (node: HTMLUListElement) => {
                  if (node !== null) {
                    listboxRef.current = node;
                    // Restore scroll position after render
                    node.scrollTop = scrollTopRef.current;
                  }
                },
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  {...(!hideLabel ? { label: finalLabel } : {})} // Use finalLabel instead of label
                  variant="outlined"
                  // Only show placeholder when no items are selected
                  placeholder={!hasSelectedValues ? placeholder : ""}
                  error={!!fieldState.error}
                  helperText={fieldState.error ? fieldState.error.message : ""}
                />
              )}
              renderTags={(tagValue, getTagProps) => {
                const numTags = tagValue.length;
                return (
                  <>
                    {tagValue.slice(0, chipLimit).map((option, index) => (
                      <Tooltip
                        key={index}
                        title={option.name}
                        placement="top"
                        arrow
                        componentsProps={{
                          tooltip: {
                            sx: {
                              bgcolor: colors.grey[700],
                              color: colors.common.black,
                              fontSize: "13px",

                              fontWeight: 400,
                              padding: "8px 12px",
                              maxWidth: "300px",
                              boxShadow: "0px 2px 6px rgba(0, 0, 0, 0.15)",
                              borderRadius: "4px",
                              whiteSpace: "normal",
                              wordBreak: "break-word",
                            },
                          },
                          arrow: {
                            sx: {
                              color: colors.grey[700],
                            },
                          },
                        }}
                      >
                        <Chip
                          {...getTagProps({ index })}
                          label={truncateText(option.name, chipTextLimit)}
                          sx={{
                            borderRadius: "10px",
                            height: "28px",
                            background: colors.common.white,
                            border: "1px solid" + colors.grey[300],
                            maxWidth: "150px",
                          }}
                        />
                      </Tooltip>
                    ))}

                    {numTags > chipLimit && (
                      <Chip
                        label={`+${numTags - chipLimit}`}
                        sx={{
                          borderRadius: "10px",
                          height: "28px",
                          background: colors.common.orange,
                          border: "1px solid" + colors.grey[300],
                        }}
                      />
                    )}
                  </>
                );
              }}
              renderOption={(props, option, { selected }) => {
                const { key, ...optionProps } = props as any;
                if (option.id === -1) {
                  const isAllSelected =
                    field.value?.length ===
                    options.filter((opt: any) => opt.id !== -1).length;
                  return (
                    <li
                      key={key}
                      {...optionProps}
                      onClick={() => handleSelectAll(field, isAllSelected)}
                      style={{
                        whiteSpace: "normal",
                        wordBreak: "break-word",
                        overflowWrap: "break-word",
                      }}
                    >
                      {multiple && (
                        <Checkbox
                          checked={isAllSelected}
                          color="primary"
                          sx={{
                            "&, &.Mui-checked": {
                              color: colors.common.black,
                            },
                          }}
                        />
                      )}
                      <ListItemText primary={option.name} />
                    </li>
                  );
                }
                return (
                  <li
                    key={key}
                    {...optionProps}
                    style={{
                      whiteSpace: "normal",
                      wordBreak: "break-word",
                      overflowWrap: "break-word",
                    }}
                  >
                    {multiple && (
                      <Checkbox
                        checked={selected}
                        color="primary"
                        sx={{
                          "&, &.Mui-checked": {
                            color: colors.common.black,
                          },
                        }}
                      />
                    )}
                    <ListItemText primary={option.name} />
                  </li>
                );
              }}
              value={
                multiple
                  ? options?.filter((option: any) =>
                      field?.value?.includes(option?.id)
                    )
                  : options?.find(
                      (option: any) => option.id === field?.value
                    ) || null
              }
              onChange={(_, value) => {
                if (
                  selectall.current === true &&
                  value?.length === options.length - 1
                ) {
                  field.onChange(
                    multiple
                      ? value
                          ?.filter((option: any) => option?.id !== -1)
                          .map((option: any) => option?.id)
                      : value?.id || null
                  );
                  selectall.current = false;
                } else if (value?.length === options.length - 1) {
                  handleSelectAll(field, false);
                } else {
                  field.onChange(
                    multiple
                      ? value?.map((option: any) => option?.id)
                      : value?.id || null
                  );
                }
              }}
              sx={[
                {
                  width: "100%",

                  // "& .MuiInputBase-root.Mui-disabled": {
                  //   backgroundColor: "#f5f5f5",
                  //   WebkitTextFillColor: colors.grey[500],
                  // },

                  "& .MuiChip-filled ": {
                    borderRadius: "10px",
                    height: "28px",
                    background: colors.common.white,
                    border: "1px solid" + colors.grey[300],
                    "& .MuiSvgIcon-fontSizeMedium": {
                      fill: colors.common.pink,
                    },
                  },

                  "& .MuiFormLabel-root": {
                    zIndex: multiple ? "9999999" : "9",
                    color: `${
                      fieldState.error ? colors.error.main : colors.grey[600]
                    } !important`,
                  },

                  "& .MuiFormControl-root": {
                    marginBottom: "25px",
                    minHeight: "55px",
                    height: "auto",
                  },

                  "& .Mui-focused": {
                    color: colors.grey[600],
                  },
                  "& .MuiInputBase-root": {
                    background: colors.common.white,
                    zIndex: multiple ? "99" : "initial",
                    borderRadius: "10px",
                    color: colors.grey[600],
                    borderColor: colors.grey[400],
                    "&:hover .MuiInputBase-root": {
                      borderColor: colors.grey[400],
                    },
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor: colors.grey[400],
                      color: colors.grey[100],
                    },
                    "&.MuiInputLabel-root": {
                      color: `${colors.grey[100]} !important`,
                    },
                    "&.MuiInputLabel-root ": {
                      color: colors.grey[100],
                    },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: colors.grey[400],
                      color: colors.grey[100],
                    },
                  },
                },
                customSX || {},
              ]}
            />
          );
        }}
      />
    </Box>
  );
};

export default CAutocomplete;
