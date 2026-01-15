import React from "react";
import { Controller } from "react-hook-form";
import { TextField, Box, colors } from "@mui/material";
import { TextAreaInputProps } from "./modal/FormsInterface";

const CTextArea: React.FC<TextAreaInputProps> = ({
  name,
  control,
  formData,
  label,
  placeholder,
  datatestid,
  maxLength,
  disabled,
  rows = 3,
  backGroundColor,
}) => {
  return (
    <Box sx={{ display: "flex", gap: 2, width: "100%" }}>
      <Controller
        name={name}
        control={control}
        defaultValue={formData?.[name] ?? ""}
        render={({ field, fieldState }) => (
          <TextField
            placeholder={placeholder}
            {...field}
            disabled={disabled}
            label={label}
            data-testId={datatestid}
            error={fieldState.invalid}
            fullWidth
            helperText={fieldState.error?.message}
            multiline
            rows={rows}
            inputProps={{
              maxLength: maxLength,
            }}
            InputProps={{
              sx: {
                background: backGroundColor,
                borderRadius: "10px",
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: colors.grey[400],
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: colors.grey[400],
                },
                "& textarea": {
                  "&::-webkit-scrollbar": {
                    cursor: "default",
                  },
                  "&::-webkit-scrollbar-thumb": {
                    cursor: "default",
                  },
                },
              },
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
        )}
      />
    </Box>
  );
};

export default CTextArea;
