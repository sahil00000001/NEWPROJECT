import { palette } from '../../../../theme/palette';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import { TextField, InputAdornment } from '@mui/material';
import { useTranslation } from 'react-i18next';

const SearchBar = ({ searchValue, handleClearSearch, handleChange }: any) => {
  const { t } = useTranslation(['common', 'search']);
  const colors = palette();

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    handleChange({ target: { value } });
  };

  return (
    <div>
      <TextField
        className="custom-search-bar"
        variant="outlined"
        placeholder={t('searchHere', { ns: 'search' })}
        data-testid="searchbar"
        fullWidth
        sx={{
          paddingLeft: '20px',
          paddingBottom: 3,
          width: '400px',
          '& .MuiInputBase-input': {
            height: '7px',
            borderColor: colors.grey[500],
          },
          '& .MuiInputBase-root': {
            borderRadius: '8px',
          },
          "& .MuiOutlinedInput-root": {
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: colors.grey[300],
              borderWidth: "2px",
            },
            "&.Mui-focused": {
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: colors.grey[800],
                borderWidth: "2px",
              },
            },
            "&:hover:not(.Mui-focused)": {
              "& .MuiOutlinedInput-notchedOutline": {
                borderColor: colors.grey[500],
              },
            },
          },
        }}
        value={searchValue}
        onChange={handleInputChange}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              {searchValue && (
                <CloseIcon
                  onClick={handleClearSearch}
                  sx={{ cursor: 'pointer', fontSize: '15px' }}
                />
              )}
            </InputAdornment>
          ),
          inputProps: {
            onKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => {
              if (event.key === ' ' && event.currentTarget.selectionStart === 0) {
                event.preventDefault();
              }
            },
          },
        }}
      />
    </div>
  );
};

export default SearchBar;