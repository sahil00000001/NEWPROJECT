import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Autocomplete from "@mui/material/Autocomplete";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import Grid from "@mui/material/Grid";
import { FormControl, FormHelperText, Typography } from "@mui/material";
import { Controller } from "react-hook-form";
import "./Forms.scss";
import { palette } from "../../theme/palette";

export default function CQuerySearchAutocomplete({
  placeholder,
  control,
  name,
  label,
  options,
  setSearchValue,
  formData,
}: any) {
  const colors = palette();

  return (
    <Controller
      name={name}
      control={control}
      defaultValue={formData}
      render={({ field, fieldState }) => (
        <FormControl error={!!fieldState.error} fullWidth>
          <Autocomplete
            {...field}
            id={"custom-autocomplete-" + name}
            getOptionLabel={(option) =>
              typeof option === "string" ? option : option.name
            }
            options={options}
            autoComplete
            onChange={(_, data) => {
              field.onChange(data);
            }}
            onInputChange={(_, value) => {
              setSearchValue(value);
            }}
            renderInput={(params) => (
              <TextField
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
                    background: colors.common.white,
                    borderRadius: "10px",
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
                {...params}
                placeholder={placeholder}
                error={!!fieldState.error}
                onBlur={() => field.onBlur()}
                label={label}
              />
            )}
            renderOption={(props, option) => (
              <li {...props} key={option?.id + option.name}>
                <Grid container alignItems="center">
                  {option?.room && (
                    <Grid item sx={{ display: "flex", width: 44 }}>
                      <LocationOnIcon sx={{ color: "text.secondary" }} />
                    </Grid>
                  )}
                  <Grid
                    item
                    sx={{ width: "calc(100% - 44px)", wordWrap: "break-word" }}
                  >
                    <Box component="span" sx={{ fontWeight: "bold" }}>
                      {option.name}
                    </Box>
                    {option?.room && (
                      <Typography variant="body2" color="text.secondary">
                        {option?.room} | {option?.floor} | {option?.building}
                      </Typography>
                    )}
                  </Grid>
                </Grid>
              </li>
            )}
          />
          <FormHelperText sx={{ top: "-20px", position: "relative" }}>
            {fieldState?.error?.message}
          </FormHelperText>
        </FormControl>
      )}
    />
  );
}
