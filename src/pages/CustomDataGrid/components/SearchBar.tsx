//icons
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import FilterListIcon from "@mui/icons-material/FilterList";
import FilterListOffIcon from "@mui/icons-material/FilterListOff";

import { Button, InputAdornment, TextField } from "@mui/material";
import { palette } from "../../../theme/palette";
import { useTranslation } from "react-i18next";
import useSearchBar from "../handler/SearchBarHandler";

const colors = palette();

type SearchBarProps = {
  setParentSearchTerm: any;
};

export const SearchBar: React.FC<SearchBarProps> = ({
  setParentSearchTerm,
}) => {
  const { t } = useTranslation(["common", "search"]);
  const { searchTerm, handleSearchChange, handleClearSearch } = useSearchBar({
    setParentSearchTerm,
  });
  return (
    <TextField
      variant="outlined"
      size="small"
      onChange={handleSearchChange}
      fullWidth
      value={searchTerm}
      placeholder={t("searchHere", { ns: "search" })}
      data-testid="searchbar"
      sx={{
        marginLeft: 2,
        width: "400px",
        "& .MuiInputBase-input": {
          borderColor: colors.grey[500],
        },
        "& .MuiInputBase-root": {
          borderRadius: "8px",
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
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <SearchIcon />
          </InputAdornment>
        ),
        endAdornment: (
          <InputAdornment position="end">
            {searchTerm && (
              <CloseIcon
                onClick={handleClearSearch}
                sx={{ cursor: "pointer", fontSize: "15px" }}
              />
            )}
          </InputAdornment>
        ),
      }}
    />
  );
};

type AdvanceFilterProps = {
  isActive: boolean;
  handleFilterDrawer: any;
};

export const AdvanceFilterBtn: React.FC<AdvanceFilterProps> = ({
  isActive,
  handleFilterDrawer,
}) => {
  const { t } = useTranslation(["common", "search"]);
  return (
    <Button
      className="custom-export-button"
      variant="outlined"
      data-testid="export-btn"
      startIcon={
        isActive ? (
          <FilterListOffIcon sx={{ color: colors.common.white }} />
        ) : (
          <FilterListIcon sx={{ color: colors.grey[800] }} />
        )
      }
      sx={{
        minHeight: 40,
        marginBottom: 1,
        fontSize: 13,
        marginLeft: 1,
        color: isActive ? colors.common.white : colors.grey[800],
        border: `1px solid ${colors.grey[400]}`,
        boxShadow: "none",
        textTransform: "none",
        // display: "block",
        backgroundColor: isActive ? colors.grey["800"] : "transparent",
        "&:hover": {
          border: `1px solid ${colors.grey[600]}`,
          color: isActive ? colors.common.white : colors.grey[800],

          backgroundColor: isActive ? colors.grey["800"] : "transparent",
        },
        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
          border: "none",
          "& .MuiOutlinedInput-notchedOutline": {
            border: "none",
          },
          ".MuiOutlinedInput-notchedOutline": {
            border: "none",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            border: "none",
          },
        },
      }}
      onClick={() => handleFilterDrawer(true)}
    >
      {t("Filters", { ns: ["common"] })}
    </Button>
  );
};
