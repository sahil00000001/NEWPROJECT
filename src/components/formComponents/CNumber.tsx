import React from "react";
import { Controller } from "react-hook-form";
import { TextField, Box, colors, Divider } from "@mui/material";
import { CNumberProps } from "./modal/FormsInterface";

const CNumber: React.FC<CNumberProps> = ({
  name,
  control,
  formData,
  backgroundColor,
  label,
  min,
  step,
  maxLength,
  showAdornment = false,
  currencySymbol,
}) => {
  return (
    <Box sx={{ display: "flex", gap: 2, width: "100%" }}>
      <Controller
        name={name}
        control={control}
        defaultValue={formData?.[name] ? formData?.[name] : ""}
        render={({ field, fieldState }) => {
          return (
            <TextField
              type="number"
              {...field}
              label={label}
              error={fieldState.invalid}
              fullWidth
              helperText={fieldState.error?.message}
              inputProps={{
                min: min,
                maxLength: maxLength,
                step: step,
              }}
              InputProps={{
                sx: {
                  borderRadius: "10px",
                  height: "54px",
                  background: backgroundColor,
                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: colors.grey[400],
                  },
                  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                    borderColor: colors.grey[400],
                  },
                },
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
            />
          );
        }}
      />
    </Box>
  );
};

export default CNumber;
