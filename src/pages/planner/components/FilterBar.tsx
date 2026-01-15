import React, { useState, useEffect, useCallback } from "react";
import {
  TextField,
  InputAdornment,
  IconButton,
  Chip,
  Box,
  styled,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import { useTranslation } from "react-i18next";
import { langDefaultValues } from "../constants/PlannerConstants";

// Styled components
const FilterContainer = styled(Box)(({}) => ({
  display: "flex",
  alignItems: "center",
  gap: "12px",
  padding: "8px 0",
  borderBottom: "1px solid #e0e0e0",
  marginBottom: "8px",
}));

const SearchInput = styled(TextField)(({}) => ({
  minWidth: "300px",
  "& .MuiOutlinedInput-root": {
    height: "36px",
    fontSize: "14px",
    backgroundColor: "#ffffff",
    "&:hover": {
      backgroundColor: "#f9f9f9",
    },
    "&.Mui-focused": {
      backgroundColor: "#ffffff",
    },
  },
  "& .MuiInputLabel-root": {
    fontSize: "14px",
    transform: "translate(14px, 10px) scale(1)",
    "&.Mui-focused, &.MuiFormLabel-filled": {
      transform: "translate(14px, -6px) scale(0.75)",
    },
  },
}));

const FilterChip = styled(Chip)(({}) => ({
  height: "28px",
  fontSize: "12px",
  "& .MuiChip-deleteIcon": {
    fontSize: "16px",
  },
}));

const ClearAllButton = styled(IconButton)(({}) => ({
  padding: "6px",
  color: "#666",
  "&:hover": {
    backgroundColor: "#f5f5f5",
    color: "#d32f2f",
  },
}));

// Types
interface FilterState {
  assetSearch: string;
}

interface FilterBarProps {
  onFilterChange: (filters: FilterState) => void;
  onClearAll: () => void;
  totalAssets: number;
  filteredAssets: number;
}

// Debounce hook
const useDebounce = (value: string, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

const FilterBar: React.FC<FilterBarProps> = ({
  onFilterChange,
  onClearAll,
  totalAssets,
  filteredAssets,
}) => {
  const { t } = useTranslation(["planner", "common"]);

  // Filter state
  const [filters, setFilters] = useState<FilterState>({
    assetSearch: "",
  });

  // Debounce search input to avoid excessive filtering
  const debouncedSearchTerm = useDebounce(filters.assetSearch, 300);

  // Handle filter changes
  const handleFilterChange = useCallback((newFilters: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  }, []);

  // Handle search input change
  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    handleFilterChange({ assetSearch: value });
  };

  // Handle clear search
  const handleClearSearch = () => {
    handleFilterChange({ assetSearch: "" });
  };

  // Handle clear all filters
  const handleClearAll = () => {
    setFilters({
      assetSearch: "",
    });
    onClearAll();
  };

  // Effect to call parent filter function when debounced search changes
  useEffect(() => {
    const currentFilters = {
      ...filters,
      assetSearch: debouncedSearchTerm,
    };
    onFilterChange(currentFilters);
  }, [debouncedSearchTerm, onFilterChange]);

  // Check if any filters are active
  const hasActiveFilters = filters.assetSearch.length > 0;

  // Show results count
  const showResultsCount = hasActiveFilters && totalAssets !== filteredAssets;

  return (
    <FilterContainer>
      {/* Search Input */}
      <SearchInput
        size="small"
        variant="outlined"
        placeholder={t("searchAssets", {
          ns: "planner",
          defaultValue: langDefaultValues.SEARCH_ASSETS,
        })}
        value={filters.assetSearch}
        onChange={handleSearchChange}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon fontSize="small" color="action" />
            </InputAdornment>
          ),
          endAdornment: filters.assetSearch && (
            <InputAdornment position="end">
              <IconButton
                size="small"
                onClick={handleClearSearch}
                edge="end"
                aria-label="clear search"
              >
                <ClearIcon fontSize="small" />
              </IconButton>
            </InputAdornment>
          ),
        }}
      />

      {/* Active Filter Chips */}
      {filters.assetSearch && (
        <FilterChip
          label={`Asset: "${filters.assetSearch}"`}
          onDelete={handleClearSearch}
          variant="outlined"
          color="primary"
        />
      )}

      {/* Results Count */}
      {showResultsCount && (
        <Box
          sx={{
            fontSize: "12px",
            color: "#666",
            fontWeight: 500,
            minWidth: "fit-content",
          }}
        >
          {filteredAssets} of {totalAssets} assets
        </Box>
      )}

      {/* Clear All Button */}
      {hasActiveFilters && (
        <ClearAllButton
          onClick={handleClearAll}
          title={t("clearAllFilters", {
            ns: "planner",
            defaultValue: langDefaultValues.CLEAR_ALL_FILTERS,
          })}
        >
          <ClearIcon fontSize="small" />
        </ClearAllButton>
      )}
    </FilterContainer>
  );
};

export default FilterBar;
