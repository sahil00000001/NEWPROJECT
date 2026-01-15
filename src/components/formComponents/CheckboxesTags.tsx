
import Checkbox from '@mui/material/Checkbox';
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import { Controller } from 'react-hook-form';
import { FormControl, FormHelperText } from '@mui/material';
import { palette } from '../../theme/palette';
import { ICheckboxProps } from './modal/FormsInterface';

const icon = <CheckBoxOutlineBlankIcon fontSize="small" />;
const checkedIcon = <CheckBoxIcon fontSize="small" />;

const CheckboxesTags = ({ options, name, control, formData, label, setHandleDropdown, disabled }: ICheckboxProps) => {
    const colors = palette();
  return (
    <Controller
      name={name}
      control={control}
      defaultValue={formData ? formData : []}
      render={({ field, fieldState }) => (
        <FormControl error={!!fieldState.error} fullWidth>
          <Autocomplete
            disabled={disabled ? disabled : false}
           {...field}
            multiple
            id="checkboxes-tags-demo"
            options={options}
            disableCloseOnSelect
            getOptionLabel={(option) => option.name}
            renderOption={(props, option, { selected }) => (
              <li className='multiselect-list' {...props}>
                <Checkbox
                className={`multiselect-checkbox`}
                  sx={{
                    '&, &.Mui-checked': {
                      color: colors.common.black,
                      borderRadius: '5px'
                    },
                     
                  }}
                  icon={icon}
                  checkedIcon={checkedIcon}
                  checked={formData?.includes(option.id) || selected}
                />
                {option.name}
              </li>
            )}
            value={field.value}
            onChange={(_, newValue) => {
              field.onChange(newValue);
            }}
           onClose={() => setHandleDropdown(true)}
            renderInput={(params) => (
              <TextField   sx={{
                '& .MuiChip-filled ': {
                  borderRadius: '10px',
                  height: '28px',
                  background: colors.common.white, border: '1px solid' + colors.grey[300], '& .MuiSvgIcon-fontSizeMedium': {
                    fill: colors.common.pink
                  }
                },
                
                '& .MuiFormLabel-root': {
                    color: `${fieldState.error ? colors.error.main : colors.grey[600]} !important`
                    },
                '& .Mui-focused': {
                  color: colors.grey[600],
                },
                '& .MuiInputBase-root': {
                  borderRadius: '10px',
                  color: colors.grey[600],
                  borderColor: colors.grey[400],
                  "&:hover .MuiInputBase-root": {
                    borderColor: colors.grey[400],
                  },
                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: colors.grey[400],
                    color: colors.grey[100]
                  },
                  "&.MuiInputLabel-root": {
                    color: `${colors.grey[100]} !important`
                  },
                  "&.MuiInputLabel-root ": {
                    color: colors.grey[100]
                  },
                  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                   borderColor: colors.grey[400],
                   color: colors.grey[100]
                  },
                },
              }}  {...params} label={label}  />
            )}
            
            isOptionEqualToValue={(option, value) => option.name === value.name}
          />
          <FormHelperText sx={{top: "-20px",
              position: "relative"}}>{fieldState?.error?.message}</FormHelperText>
        </FormControl>
      )}
    />
  );
};

export default CheckboxesTags;
