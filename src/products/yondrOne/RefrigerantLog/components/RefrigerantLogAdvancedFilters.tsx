import React from "react";
import {
  Box,
  IconButton,
  Typography,
  InputLabel,
} from "@mui/material";
import { palette } from "../../../../theme/palette";
import Button from "../../../../components/formComponents/Button";
import CloseIcon from "@mui/icons-material/Close";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import { useTranslation } from "react-i18next";
import RefrigerantLogAdvancedFilterHandler from "../handlers/RefrigerantLogAdvancedFilterHandler";
import CDatePicker from "../../../../components/formComponents/DatePicker";
import CAutocomplete from "../../../../components/formComponents/AutoComplete";

interface RefrigerantLogAdvancedFiltersProps {
  advancedFilterOptions: any;
  handleDrawerClose: () => void;
  defaultValues: any;
  handleApplyAdvancedFilter: (values: any) => void;
  handleResetAdvancedFilter: () => void;
  setAdvancedFilterValues: (values: any) => void;
}

// ✅ FIXED: Added missing < here
const RefrigerantLogAdvancedFilters: React.FC<RefrigerantLogAdvancedFiltersProps> = ({
  advancedFilterOptions,
  handleDrawerClose,
  defaultValues,
  handleApplyAdvancedFilter,
  handleResetAdvancedFilter,
  setAdvancedFilterValues,
}) => {
  const colors = palette();
  const iconColor = "#FA4616";

  const {
    control,
    errors,
    isDirty,
    dateFormat,
    handleApplyFilter,
    handleApplyReset,
    loggedOnStartDate,
  } = RefrigerantLogAdvancedFilterHandler({
    defaultValues,
    handleApplyAdvancedFilter,
    setAdvancedFilterValues,
  });

  const { t } = useTranslation(["common", "refrigerantlog"]);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "visible",
        backgroundColor: colors.common.white,
      }}
    >
      {/* Header */}
      <Box
        sx={{
          backgroundColor: "#f5f5f5",
          padding: "23px 20px 20px 20px",
          borderBottom: "1px solid #e0e0e0",
          flexShrink: 0,
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <FilterAltIcon sx={{ color: iconColor }} />
            <Typography sx={{ fontWeight: "bold" }}>
              {t("Filters", { ns: ["refrigerantlog"] })}
            </Typography>
          </Box>

          <IconButton onClick={handleDrawerClose}>
            <CloseIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Body */}
      <Box
        sx={{
          py: "16px",
          px: "20px",
          overflowY: "auto",
          overflowX: "visible",
          flex: 1,
          backgroundColor: colors.common.white,
        }}
      >
        <form key={JSON.stringify(defaultValues)}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            {/* Asset Name - Multi Select */}
            <Box sx={{ position: "relative", zIndex: 3 }}>
              <InputLabel className="filter-labels" sx={{ mt: 3, mb: 1 }}>
                {t("Asset Name", { ns: ["refrigerantlog"] })}
              </InputLabel>
              <CAutocomplete
                name="assetId"
                label={t("Asset Name", { ns: ["refrigerantlog"] })}
                control={control}
                options={advancedFilterOptions?.assets || []}
                multiple={true}
                clearable={true}
                hideLabel={true}
                placeholder={t("Select Assets", { ns: ["refrigerantlog"] })}
                chipLimit={2}
                chipTextLimit={15}
                customSX={{
                  "& .MuiInputBase-root": {
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderTopLeftRadius: "10px",
                      borderTopRightRadius: "10px",
                      borderBottomLeftRadius: "0px",
                      borderBottomRightRadius: "0px",
                      borderColor: "#FA4616",
                    },
                  },
                }}
                popperCustomSX={{
                  zIndex: "9999 !important",
                }}
              />
            </Box>

            {/* Refrigerant Type - Multi Select */}
            <Box sx={{ position: "relative", zIndex: 2 }}>
              <InputLabel className="filter-labels" sx={{ mb: 1 }}>
                {t("Refrigerant Type", { ns: ["refrigerantlog"] })}
              </InputLabel>
              <CAutocomplete
                name="refrigerantTypeId"
                label={t("Refrigerant Type", { ns: ["refrigerantlog"] })}
                control={control}
                options={advancedFilterOptions?.refrigerantTypes || []}
                multiple={true}
                clearable={true}
                hideLabel={true}
                placeholder={t("Select Refrigerant Types", {
                  ns: ["refrigerantlog"],
                })}
                chipLimit={2}
                chipTextLimit={15}
                customSX={{
                  "& .MuiInputBase-root": {
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderTopLeftRadius: "10px",
                      borderTopRightRadius: "10px",
                      borderBottomLeftRadius: "0px",
                      borderBottomRightRadius: "0px",
                      borderColor: "#FA4616",
                    },
                  },
                }}
                popperCustomSX={{
                  zIndex: "9999 !important",
                }}
              />
            </Box>

            {/* Logged By - Multi Select */}
            <Box sx={{ position: "relative", zIndex: 2 }}>
              <InputLabel className="filter-labels" sx={{ mb: 1 }}>
                {t("Logged By", { ns: ["refrigerantlog"] })}
              </InputLabel>
              <CAutocomplete
                name="loggedBy"
                label={t("Logged By", { ns: ["refrigerantlog"] })}
                control={control}
                options={advancedFilterOptions?.users || []}
                multiple={true}
                clearable={true}
                hideLabel={true}
                placeholder={t("Select Users", { ns: ["refrigerantlog"] })}
                chipLimit={2}
                chipTextLimit={15}
                customSX={{
                  "& .MuiInputBase-root": {
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderTopLeftRadius: "10px",
                      borderTopRightRadius: "10px",
                      borderBottomLeftRadius: "0px",
                      borderBottomRightRadius: "0px",
                      borderColor: "#FA4616",
                    },
                  },
                }}
                popperCustomSX={{
                  zIndex: "9999 !important",
                }}
              />
            </Box>

            {/* Logged On Date Range */}
            <Box sx={{ position: "relative", zIndex: 1 }}>
              <InputLabel className="filter-labels" sx={{ mb: 1 }}>
                {t("Logged On", { ns: ["refrigerantlog"] })}
              </InputLabel>
              <Box sx={{ display: "flex", gap: 1.5 }}>
                <CDatePicker
                  name="loggedOn.start"
                  control={control}
                  label={t("From Date", { ns: ["refrigerantlog"] })}
                  formData={null}
                  minDate={null}
                  errors={errors}
                  format={dateFormat}
                  backgroundColor={colors.common.white}
                  hideLabel={false}
                />
                <CDatePicker
                  name="loggedOn.end"
                  control={control}
                  label={t("To Date", { ns: ["refrigerantlog"] })}
                  formData={null}
                  minDate={loggedOnStartDate}
                  errors={errors}
                  format={dateFormat}
                  backgroundColor={colors.common.white}
                  hideLabel={false}
                />
              </Box>
            </Box>
          </Box>
        </form>
      </Box>

      {/* Footer */}
      <Box
        sx={{
          backgroundColor: "#f5f5f5",
          padding: "16px 20px",
          borderTop: "1px solid #e0e0e0",
          flexShrink: 0,
          position: "sticky",
          bottom: 0,
          zIndex: 10,
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 2,
          }}
        >
          <Button
            variant="outlined"
            sx={{
              textTransform: "capitalize",
              borderRadius: "8px",
              borderColor: colors.grey[600],
              color: colors.grey[600],
              "&:hover": {
                borderColor: colors.grey[600],
                backgroundColor: `${colors.grey[600]}1A`,
              },
            }}
            label={t("Clear All", { ns: ["refrigerantlog"] })}
            onClick={() => {
              handleApplyReset();
              handleResetAdvancedFilter();
            }}
          />
          <Button
            variant="contained"
            onClick={handleApplyFilter}
            disabled={!isDirty}
            sx={{
              textTransform: "capitalize",
              backgroundColor: colors.common.orange,
              borderRadius: "8px",
              "&:hover": { backgroundColor: colors.buttonStates.active.hover },
            }}
            label={t("save&apply", { ns: ["refrigerantlog"] })}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default RefrigerantLogAdvancedFilters;