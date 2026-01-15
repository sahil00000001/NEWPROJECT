import React, { useEffect } from "react";
import { Controller } from "react-hook-form";
import {
  FormControl,
  InputLabel,
  Select,
  FormHelperText,
  Box,
} from "@mui/material";
import { palette } from "../../theme/palette";
import "./Forms.scss";
import { DropdownProps } from "./modal/FormsInterface";

const CDropdown: React.FC<DropdownProps> = ({
  control,
  options,
  errorMessage,
  label,
  name,
  formData,
  backGroundColor,
  handleDropdown,
  disabled,
  datatestid
}) => {
  const colors = palette();
  return (
    <Box data-testId={datatestid}
     sx={{ display: "flex", gap: 2, width: "100%" }}>
      <Controller
        name={name}
        control={control}
        defaultValue={formData || (options?.length === 1 ? options[0]?.id : "")}
        render={({ field, fieldState }) => {
          useEffect(() => {
            if (handleDropdown && options?.length === 1) {
              field.onChange(options[0].id);
            }
          }, [options, field]);
          return (
            <FormControl
              error={fieldState.invalid}
              fullWidth
              disabled={disabled}
            >
              <InputLabel
                style={{
                  color: fieldState.error
                    ? colors.error.main
                    : colors.grey[600],
                }}
              >
                {label + "*"}
              </InputLabel>
              <Select
                {...field}
                label={label}
                value={field.value}
                onChange={(e) => {
                  const selectedValue = e.target.value;
                  field.onChange(selectedValue);
                }}
                native
                sx={{
                  color: colors.grey[600],
                  borderRadius: "10px",
                  background: backGroundColor,
                  height: "54px",
                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: colors.grey[400],
                    color: colors.grey[100],
                  },
                  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                    borderColor: colors.grey[400],
                  },
                }}
              >
                <option value="" disabled>
                  {options?.length === 0 ? errorMessage : ""}
                </option>
                {options &&
                  options.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.name}
                    </option>
                  ))}
                {options?.length === 0 && (
                  <p className="p-1"> {errorMessage && errorMessage} </p>
                )}
              </Select>
              <FormHelperText>{fieldState?.error?.message}</FormHelperText>
            </FormControl>
          );
        }}
      />
    </Box>
  );
};
export default CDropdown;