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
import CInput from "../../../../components/formComponents/Input";
import AdvancedFilterHandler from "../handlers/AdvancedFiltersHandler";
import CDatePicker from "../../../../components/formComponents/DatePicker";
import { AdvancedFiltersProps } from "../modals/GeneratorRunLogInterface";
import CAutocomplete from "../../../../components/formComponents/AutoComplete";

const AdvancedFilters: React.FC<AdvancedFiltersProps> = ({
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
    readingStartDate,
    runStartStartDate,
    runEndStartDate,
  } = AdvancedFilterHandler({
    defaultValues,
    handleApplyAdvancedFilter,
    handleResetAdvancedFilter,
    setAdvancedFilterValues,
  });
  const { t } = useTranslation(["common", "generatorRunLog"]);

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
              {t("Filters", { ns: ["generatorRunLog"] })}
            </Typography>
          </Box>

          <IconButton onClick={handleDrawerClose}>
            <CloseIcon />
          </IconButton>
        </Box>
      </Box>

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
            {/* Generator Name */}
            <Box sx={{ position: "relative", zIndex: 3 }}>
              <InputLabel className="filter-labels" sx={{ mt: 3, mb: 1 }}>
                {t("generatorName", { ns: ["generatorRunLog"] })}
              </InputLabel>
              <CAutocomplete
                name="generatorId"
                label={t("generatorName", { ns: ["generatorRunLog"] })}
                control={control}
                options={advancedFilterOptions?.generators || []}
                multiple={true}
                clearable={true}
                hideLabel={true}
                placeholder={t("selectGenerators", {
                  ns: ["generatorRunLog"],
                })}
                chipLimit={2}
                chipTextLimit={12}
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

            {/* Reason for Run */}
            <Box sx={{ position: "relative", zIndex: 2 }}>
              <InputLabel className="filter-labels" sx={{ mb: 1 }}>
                {t("reasonForRun", { ns: ["generatorRunLog"] })}
              </InputLabel>
              <CInput
                name="reasonForRun"
                placeholder={t("enterReasonForRun", {
                  ns: ["generatorRunLog"],
                })}
                label={t("reasonForRun", { ns: ["generatorRunLog"] })}
                control={control}
                formData={defaultValues}
                errors={errors}
                maxLength={100}
                size="small"
                height="50px"
                backGroundColor={colors.common.white}
                customSX={{
                  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                    borderColor: "#FA4616",
                  },
                }}
                hideLabel={true}
              />
            </Box>

            {/* Recorded By */}
            <Box sx={{ position: "relative", zIndex: 3 }}>
              <InputLabel className="filter-labels" sx={{ mb: 1 }}>
                {t("recordedBy", { ns: ["generatorRunLog"] })}
              </InputLabel>
              <CAutocomplete
                name="recordedBy"
                label={t("recordedBy", { ns: ["generatorRunLog"] })}
                control={control}
                options={advancedFilterOptions?.recordedByUsers || []}
                multiple={true}
                hideLabel={true}
                placeholder={t("selectRecordedBy", {
                  ns: ["generatorRunLog"],
                })}
                 chipLimit={2}
                chipTextLimit={12}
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

            {/* Reading Date Time */}
            <Box sx={{ position: "relative", zIndex: 1 }}>
              <InputLabel className="filter-labels" sx={{ mb: 1 }}>
                {t("readingDateTime", { ns: ["generatorRunLog"] })}
              </InputLabel>
              <Box sx={{ display: "flex", gap: 1.5 }}>
                <CDatePicker
                  name="readingDateTime.start"
                  control={control}
                  label={t("From Date", { ns: ["generatorRunLog"] })}
                  formData={null}
                  minDate={null}
                  errors={errors}
                  format={dateFormat}
                  backgroundColor={colors.common.white}
                  hideLabel={false}
                />
                <CDatePicker
                  name="readingDateTime.end"
                  control={control}
                  label={t("To Date", { ns: ["generatorRunLog"] })}
                  formData={null}
                  minDate={readingStartDate} 
                  errors={errors}
                  format={dateFormat}
                  backgroundColor={colors.common.white}
                  hideLabel={false}
                />
              </Box>
            </Box>

            {/* Run Start Date Time */}
            <Box sx={{ position: "relative", zIndex: 1 }}>
              <InputLabel className="filter-labels" sx={{ mb: 1 }}>
                {t("runStartDateTime", { ns: ["generatorRunLog"] })}
              </InputLabel>
              <Box sx={{ display: "flex", gap: 1.5 }}>
                <CDatePicker
                  name="runStartDateTime.start"
                  control={control}
                  label={t("From Date", { ns: ["generatorRunLog"] })}
                  formData={null}
                  minDate={null}
                  errors={errors}
                  format={dateFormat}
                  backgroundColor={colors.common.white}
                  hideLabel={false}
                />
                <CDatePicker
                  name="runStartDateTime.end"
                  control={control}
                  label={t("To Date", { ns: ["generatorRunLog"] })}
                  formData={null}
                  minDate={runStartStartDate} 
                  errors={errors}
                  format={dateFormat}
                  backgroundColor={colors.common.white}
                  hideLabel={false}
                />
              </Box>
            </Box>

            {/* Run End Date Time */}
            <Box sx={{ position: "relative", zIndex: 1 }}>
              <InputLabel className="filter-labels" sx={{ mb: 1 }}>
                {t("runEndDateTime", { ns: ["generatorRunLog"] })}
              </InputLabel>
              <Box sx={{ display: "flex", gap: 1.5 }}>
                <CDatePicker
                  name="runEndDateTime.start"
                  control={control}
                  label={t("From Date", { ns: ["generatorRunLog"] })}
                  formData={null}
                  minDate={null}
                  errors={errors}
                  format={dateFormat}
                  backgroundColor={colors.common.white}
                  hideLabel={false}
                />
                <CDatePicker
                  name="runEndDateTime.end"
                  control={control}
                  label={t("To Date", { ns: ["generatorRunLog"] })}
                  formData={null}
                  minDate={runEndStartDate} 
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

      {/* Grey Footer Section */}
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
            label={t("Clear All", { ns: ["generatorRunLog"] })}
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
            label={t("save&apply", { ns: ["generatorRunLog"] })}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default AdvancedFilters;