import { Controller } from "react-hook-form";
import {
  Box,
  FormControl,
  FormControlLabel,
  Checkbox,
  FormHelperText,
} from "@mui/material";
import { palette } from "../../theme/palette";

const CheckBox: React.FC<any> = ({
  name,
  control,
  formData,
  label,
  labelPlacement,
  datatestid,
  disabled,
}) => {
  const colors = palette();

  return (
    <Box sx={{ mb: -5, width: "100%" }}>
      <Controller
        name={name}
        control={control}
        defaultValue={!!formData?.[name]}
        render={({ field, fieldState }) => (
          <FormControl error={fieldState.invalid}>
            <FormControlLabel
              control={
                <Checkbox
                  data-testId={datatestid}
                  sx={{
                    "&.Mui-checked": {
                      color: colors.common.orange, // checked color
                    },
                  }}
                  {...field}
                  checked={field.value}
                  disabled={disabled}
                />
              }
              label={label}
              labelPlacement={labelPlacement}
              disabled={disabled}
            />
            {fieldState.invalid && (
              <FormHelperText>{fieldState.error?.message}</FormHelperText>
            )}
          </FormControl>
        )}
      />
    </Box>
  );
};

export default CheckBox;
