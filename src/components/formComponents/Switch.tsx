import React from "react";
import { Controller } from "react-hook-form";
import {
  Box,
  FormControl,
  FormControlLabel,
  FormHelperText,
  Switch,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { palette } from "../../theme/palette";
import { t } from "i18next";

const CSwitch: React.FC<any> = ({
  name,
  control,
  formData,
  labelPlacement,
  datatestid,
  activeText = "Active",
  inactiveText = "Inactive",
}) => {
  const colors = palette();
  const active = t(activeText, {ns: ["assetregister"]});
  const inactive = t(inactiveText, {ns: ["assetregister"]});

  const CustomSwitch = styled(Switch)(({ theme }) => ({
    padding: 8,
    "& .MuiSwitch-switchBase.Mui-checked": {
      color: theme.palette.common.black,
    },
    "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
      backgroundColor: theme.palette.common.black,
    },
    "& .MuiSwitch-track": {
      borderRadius: 22 / 2,
      backgroundColor: colors.common.black,

      "&::before, &::after": {
        content: '""',
        position: "absolute",
        top: "50%",
        transform: "translateY(-50%)",
        width: 16,
        height: 16,
      },
      "&::before": {
        backgroundImage: `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" height="16" width="16" viewBox="0 0 24 24"><path fill="${encodeURIComponent(
          theme.palette.getContrastText(theme.palette.primary.main)
        )}" d="M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z"/></svg>')`,
        left: 12,
      },
      "&::after": {
        backgroundImage: `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" height="16" width="16" viewBox="0 0 24 24"><path fill="${encodeURIComponent(
          theme.palette.getContrastText(theme.palette.primary.main)
        )}" d="M19,13H5V11H19V13Z" /></svg>')`,
        right: 12,
      },
    },
  }));

  return (
    <Box sx={{ width: "100%" }}>
      <Controller
        name={name}
        control={control}
        defaultValue={!!formData?.[name]}
        render={({ field, fieldState }) => (
          <FormControl error={fieldState.invalid}>
            <FormControlLabel
              control={
                <CustomSwitch
                  {...field}
                  checked={field.value}
                  data-testid={datatestid}
                />
              }
              label={field.value ? active : inactive}
              labelPlacement={labelPlacement}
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

export default CSwitch;
