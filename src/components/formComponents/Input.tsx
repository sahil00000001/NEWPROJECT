import React from "react";
import { Controller } from "react-hook-form";
import { TextField, Box, colors, Divider } from "@mui/material";
import { InputProps } from "./modal/FormsInterface";

const CInput: React.FC<InputProps> = ({
  name,
  customSX,
  control,
  hideLabel,
  formData,
  label,
  placeholder,
  minLength,
  maxLength,
  disabled,
  backGroundColor,
  multiline = false,
  rows,
  showAdornment = false,
  currencySymbol = false,
  datatestid,
  size,
  height = "54px",
  isRequired = false, // Add this new prop with default value
}) => {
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
        defaultValue={formData?.[name] ? formData?.[name] : ""}
        render={({ field, fieldState }) => {
          return (
            <TextField
              multiline={multiline}
              rows={rows}
              size={size ? size : "medium"}
              placeholder={placeholder}
              {...field}
              disabled={disabled}
              {...(!hideLabel ? { label: finalLabel } : {})} // Use finalLabel instead of label
              error={fieldState.invalid}
              fullWidth
              helperText={fieldState.error?.message}
              inputProps={{ minLength: minLength, maxLength: maxLength }}
              data-testid={datatestid}
              InputProps={{
                sx: [
                  {
                    "&.Mui-disabled": {
                      cursor: "not-allowed",
                    },
                    borderRadius: "10px",
                    height: multiline ? "auto" : height,
                    background: backGroundColor,
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor: colors.grey[400],
                    },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: colors.grey[400],
                    },
                    "& .MuiInputBase-input": {
                      overflowY: multiline ? "auto" : "hidden",
                      scrollbarWidth: "thin",

                      fontSize: "1rem",

                      "@media (max-width: 600px)": {
                        fontSize: "0.85rem",
                      },
                      "&::-webkit-scrollbar": {
                        width: "12px",
                      },
                      "&::-webkit-scrollbar-thumb": {
                        backgroundColor: colors.grey[400],
                        borderRadius: "6px",
                      },
                      "&::-webkit-scrollbar-thumb:hover": {
                        backgroundColor: colors.grey[600],
                      },
                    },
                  },
                  customSX,
                ],
                startAdornment: showAdornment ? (
                  <Box sx={{ ml: 1, display: "flex", alignItems: "center" }}>
                    <Box sx={{ mr: 1 }}>{currencySymbol && currencySymbol}</Box>
                    <Divider
                      orientation="vertical"
                      variant="middle"
                      flexItem
                      sx={{ height: "24px", backgroundColor: colors.grey[400] }}
                    />
                    <Box sx={{ ml: 1 }} />
                  </Box>
                ) : null,
              }}
              InputLabelProps={{
                sx: {
                  "&.Mui-focused": {
                    color: colors.grey[600],
                    fontWeight: "500",
                  },
                },
              }}
              FormHelperTextProps={{
                sx: {
                  marginLeft: "10px",
                  lineHeight: "1.2",
                },
              }}
            />
          );
        }}
      />
    </Box>
  );
};

export default CInput;
