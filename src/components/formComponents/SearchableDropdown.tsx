import TextField from "@mui/material/TextField";
import Autocomplete from "@mui/material/Autocomplete";
import { Controller } from "react-hook-form";
import { FormControl, FormHelperText } from "@mui/material";
import { palette } from "../../theme/palette";

const CSearchableDropdown = ({
  options,
  name,
  control,
  formData,
  label,
  datatestid,
  backGroundColor,
  placeholder,
  size,
  height = "54px",
  isRequired = false,
}: any) => {
  const colors = palette();
  const defaultOption = options[0];

  // Create the final label with red asterisk if required
  const finalLabel = (
    <>
      {label}
      {isRequired && <span style={{ color: "red" }}>*</span>}
    </>
  );

  return (
    <Controller
      name={name}
      control={control}
      defaultValue={formData ? formData : ""}
      render={({ field, fieldState }) => (
        <FormControl error={!!fieldState.error} fullWidth>
          <Autocomplete
            value={
              options?.find(
                (option: { id: number }) => option?.id === field.value
              ) || null
            }
            onChange={(_, newValue) => {
              field.onChange(newValue?.id ?? defaultOption?.id ?? null);
            }}
            onBlur={() => field.onBlur()}
            options={options}
            disableClearable={true}
            getOptionLabel={(option) => option?.name}
            data-testId={datatestid}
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
                    background: backGroundColor,
                    borderRadius: "10px",
                    height: height,
                    color: colors.grey[600],
                    borderColor: colors.grey[400],
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor: colors.grey[400],
                    },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: colors.grey[400],
                    },
                  },
                }}
                size={size ? size : "medium"}
                label={finalLabel} 
                error={!!fieldState.error}
                onBlur={() => field.onBlur()}
                placeholder={placeholder}
              />
            )}
          />
          <FormHelperText sx={{ top: "-20px", position: "relative" }}>
            {fieldState?.error?.message}
          </FormHelperText>
        </FormControl>
      )}
    />
  );
};

export default CSearchableDropdown;
