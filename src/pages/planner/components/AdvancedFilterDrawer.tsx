import React from "react";
import { Box, IconButton, InputLabel, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { palette } from "../../../theme/palette";
import CInput from "../../../components/formComponents/Input";
import CAutocomplete from "../../../components/formComponents/AutoComplete";
import Button from "../../../components/formComponents/Button";
import AdvancedFilterHandler from "../handlers/AdvancedFilterHanlder";
import CDatePicker from "../../../components/formComponents/DatePicker";
import CheckBox from "../../../components/formComponents/CheckBox";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import CloseIcon from "@mui/icons-material/Close";
import { makeStyles } from "@mui/styles";
import { langDefaultValues } from "../constants/PlannerConstants";

const AdvancedFilterDrawer: React.FC<any> = ({
  onClose,
  onFilter,
  onClear,
  currentFilters,
  siteLocale,
}) => {
  const { t } = useTranslation(["planner", "common"]);
  const colors = palette();

  const {
    control,
    isDirty,
    isValid,
    errors,
    taskTypeOptions,
    frequencyOptions,
    statusOptions,
    isFilterApplied,
    datePickerDateFormat,
    handleSubmit,
    onSubmit,
    handleClear,
  } = AdvancedFilterHandler({
    onClose,
    onFilter,
    onClear,
    siteLocale,
    currentFilters,
  });

  const iconColor = colors.common.orange;
  const classes: any = makeStyles(() => ({
    filterLabels: {
      textTransform: "uppercase",
      fontWeight: "500 !important",
      fontSize: "14px !important",
    },
  }));

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "hidden",
        backgroundColor: colors.common.white,
      }}
    >
      {/* Grey Header Section */}
      <Box
        sx={{
          backgroundColor: "#f5f5f5",
          padding: "23px 20px 20px 20px",
          borderBottom: "1px solid #e0e0e0",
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
              {t("filters", { ns: ["common"] })}
            </Typography>
          </Box>
          <IconButton onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Scrollable Content Area */}
      <Box
        sx={{
          py: "16px",
          mx: "20px",
          overflowY: "auto",
          flex: 1,
          backgroundColor: colors.common.white,
        }}
      >
        <form id="advancedFilterForm" onSubmit={handleSubmit(onSubmit)}>
          <Box>
            <Box sx={{ display: "flex", gap: 2 }}>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 0.5,
                  flex: 1,
                }}
              >
                <InputLabel className={classes?.filterLabels}>
                  {t("assetName", {
                    ns: "planner",
                    defaultValue: langDefaultValues.ASSET_NAME,
                  })}
                </InputLabel>
                <CInput
                  name="assetName"
                  placeholder={t("enterAssetName", {
                    ns: "planner",
                    defaultValue: langDefaultValues.ENTER_ASSET_NAME,
                  })}
                  control={control}
                  label=""
                  formData={{}}
                  errors={errors}
                  backGroundColor={colors.common.white}
                  hideLabel={true}
                  maxLength={100}
                  disabled={false}
                  height="50px"
                  customSX={{
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: colors.common.orange,
                    },
                  }}
                />
              </Box>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 0.5,
                  flex: 1,
                }}
              >
                <InputLabel className={classes?.filterLabels}>
                  {t("assetType", {
                    ns: "planner",
                    defaultValue: langDefaultValues.ASSET_TYPE,
                  })}
                </InputLabel>
                <CInput
                  name="assetType"
                  placeholder={t("enterAssetType", {
                    ns: "planner",
                    defaultValue: langDefaultValues.ENTER_ASSET_TYPE,
                  })}
                  control={control}
                  formData={{}}
                  errors={errors}
                  backGroundColor={colors.common.white}
                  label={t("assetType", {
                    ns: "planner",
                    defaultValue: langDefaultValues.ASSET_TYPE,
                  })}
                  maxLength={100}
                  hideLabel={true}
                  disabled={false}
                  height="50px"
                  customSX={{
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#FA4616",
                    },
                  }}
                />
              </Box>
            </Box>
            <Box sx={{ display: "flex", gap: 1, mt: 0 }}>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 0.5,
                  flex: 1,
                }}
              >
                <InputLabel className={classes?.filterLabels}>
                  {t("taskType", {
                    ns: "planner",
                    defaultValue: langDefaultValues.TASK_TYPE,
                  })}
                </InputLabel>
                <CAutocomplete
                  name="taskType"
                  label={t("taskType", {
                    ns: "planner",
                    defaultValue: langDefaultValues.TASK_TYPE,
                  })}
                  placeholder={t("selectTaskType", {
                    ns: "planner",
                    defaultValue: langDefaultValues.SELECT_TASK_TYPE,
                  })}
                  control={control}
                  options={taskTypeOptions}
                  multiple={false}
                  clearable
                  hideLabel={true}
                  customSX={{
                    "& .MuiInputBase-root": {
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderTopLeftRadius: "10px",
                        borderTopRightRadius: "10px",
                        borderBottomLeftRadius: "0px",
                        borderBottomRightRadius: "0px",
                        borderColor: colors.common.orange,
                      },
                    },
                  }}
                  popperCustomSX={{
                    "& .MuiAutocomplete-paper": {
                      marginTop: -1,
                      border: "2px solid #ff5722",
                      borderRadius: "2px",
                    },
                    zIndex: 1350,
                  }}
                />
              </Box>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 0.5,
                  flex: 1,
                }}
              >
                <InputLabel className={classes?.filterLabels}>
                  {t("frequency", {
                    ns: "planner",
                    defaultValue: langDefaultValues.FREQUENCY,
                  })}
                </InputLabel>
                <CAutocomplete
                  name="frequency"
                  label={t("frequency", {
                    ns: "planner",
                    defaultValue: langDefaultValues.FREQUENCY,
                  })}
                  placeholder={t("selectFrequency", {
                    ns: "planner",
                    defaultValue: langDefaultValues.SELECT_FREQUENCY,
                  })}
                  control={control}
                  options={frequencyOptions}
                  multiple={true}
                  hideLabel={true}
                  customSX={{
                    "& .MuiInputBase-root": {
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderTopLeftRadius: "10px",
                        borderTopRightRadius: "10px",
                        borderBottomLeftRadius: "0px",
                        borderBottomRightRadius: "0px",
                        borderColor: colors.common.orange,
                      },
                    },
                  }}
                  popperCustomSX={{
                    "& .MuiAutocomplete-paper": {
                      marginTop: -1,
                      border: "2px solid #ff5722",
                      borderRadius: "2px",
                    },
                    zIndex: 1350,
                  }}
                />
              </Box>
            </Box>
            <Box sx={{ display: "flex", gap: 1, mt: 0, alignItems: "center" }}>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 0.5,
                  flex: 1,
                }}
              >
                <InputLabel className={classes?.filterLabels}>
                  {t("status", {
                    ns: "planner",
                  })}
                </InputLabel>
                <CAutocomplete
                  name="status"
                  label={t("status", {
                    ns: "planner",
                  })}
                  placeholder={t("selectStatus", {
                    ns: "planner",
                  })}
                  control={control}
                  options={statusOptions}
                  multiple={true}
                  hideLabel={true}
                  customSX={{
                    "& .MuiInputBase-root": {
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderTopLeftRadius: "10px",
                        borderTopRightRadius: "10px",
                        borderBottomLeftRadius: "0px",
                        borderBottomRightRadius: "0px",
                        borderColor: colors.common.orange,
                      },
                    },
                  }}
                  popperCustomSX={{
                    "& .MuiAutocomplete-paper": {
                      marginTop: -1,
                      border: "2px solid #ff5722",
                      borderRadius: "2px",
                    },
                    zIndex: 1350,
                  }}
                />
              </Box>
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 1.5,
                  flex: 1,
                }}
              >
                <Box sx={{ display: "flex", gap: 1 }}>
                  <CheckBox
                    name="systemScheduled"
                    control={control}
                    formData={{}}
                    label={t("systemScheduled", {
                      ns: "planner",
                    })}
                    labelPlacement="end"
                  />
                </Box>
              </Box>
            </Box>
            <Box
              sx={{ display: "flex", flexDirection: "column", gap: 0.5, mt: 0 }}
            >
              <InputLabel className={classes?.filterLabels}>
                {t("businessCritical", { ns: "planner" })}
              </InputLabel>
              <Box sx={{ display: "flex", gap: 1 }}>
                <CheckBox
                  name="businessCriticalCritical"
                  control={control}
                  formData={{}}
                  label={t("critical", { ns: "planner" })}
                  labelPlacement="end"
                />
                <CheckBox
                  name="businessCriticalNonCritical"
                  control={control}
                  formData={{}}
                  label={t("nonCritical", { ns: "planner" })}
                  labelPlacement="end"
                />
              </Box>
            </Box>
            <Box
              sx={{ display: "flex", flexDirection: "column", gap: 0.5, mt: 2 }}
            >
              <InputLabel className={classes?.filterLabels}>
                {t("statutory", {
                  ns: "planner",
                  defaultValue: langDefaultValues.STATUTORY,
                })}
              </InputLabel>
              <Box sx={{ display: "flex", gap: 1 }}>
                <CheckBox
                  name="statutoryStatutory"
                  control={control}
                  formData={{}}
                  label={t("statutory", {
                    ns: "planner",
                    defaultValue: langDefaultValues.STATUTORY,
                  })}
                  labelPlacement="end"
                />
                <CheckBox
                  name="statutoryNonStatutory"
                  control={control}
                  formData={{}}
                  label={t("nonStatutory", {
                    ns: "planner",
                    defaultValue: langDefaultValues.NON_STATUTORY,
                  })}
                  labelPlacement="end"
                />
              </Box>
            </Box>
          </Box>
          <Box sx={{ height: "20px" }} />
          <Box sx={{ mb: 2 }}>
            <Box sx={{ display: "flex", flexDirection: "column" }}>
              <InputLabel className="filter-labels">
                {t("Planned Start Date", { ns: ["planner"] })}
              </InputLabel>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-around",
                  margin: "10px 0px",
                }}
              >
                <CDatePicker
                  name="plannedStartDateFrom"
                  control={control}
                  label={t("fromDate", {
                    ns: "common",
                    defaultValue: langDefaultValues.FROM_DATE,
                  })}
                  formData={null}
                  errors={errors}
                  format={datePickerDateFormat}
                  backgroundColor={colors.common.white}
                  hideLabel={false}
                />
                <span style={{ marginLeft: "10px", width: "100%" }}>
                  <CDatePicker
                    name="plannedStartDateTo"
                    control={control}
                    label={t("toDate", {
                      ns: "common",
                      defaultValue: langDefaultValues.TO_DATE,
                    })}
                    formData={null}
                    format={datePickerDateFormat}
                    errors={errors}
                    backgroundColor={colors.common.white}
                    hideLabel={false}
                  />
                </span>
              </Box>

              <InputLabel className="filter-labels">
                {t("Planned End Date", { ns: ["planner"] })}
              </InputLabel>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-around",
                  margin: "10px 0px",
                }}
              >
                <CDatePicker
                  name="plannedEndDateFrom"
                  control={control}
                  label={t("fromDate", {
                    ns: "common",
                    defaultValue: langDefaultValues.FROM_DATE,
                  })}
                  formData={null}
                  format={datePickerDateFormat}
                  errors={errors}
                  backgroundColor={colors.common.white}
                  hideLabel={false}
                />
                <span style={{ marginLeft: "10px", width: "100%" }}>
                  <CDatePicker
                    name="plannedEndDateTo"
                    control={control}
                    label={t("toDate", {
                      ns: "common",
                      defaultValue: langDefaultValues.TO_DATE,
                    })}
                    formData={null}
                    format={datePickerDateFormat}
                    errors={errors}
                    backgroundColor={colors.common.white}
                    hideLabel={false}
                  />
                </span>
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
            disabled={false}
            label={t("clearAll", { ns: "planner" })}
            onClick={() => {
              if (isFilterApplied || isDirty) handleClear();
            }}
          />
          <Button
            variant="contained"
            type="submit"
            form="advancedFilterForm"
            disabled={!isValid || !isDirty}
            sx={{
              textTransform: "capitalize",
              backgroundColor: colors.common.orange,
              borderRadius: "8px",
              "&:hover": { backgroundColor: colors.buttonStates.active.hover },
            }}
            label={t("apply&save", {
              ns: "planner",
              defaultValue: "Apply And Save",
            })}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default AdvancedFilterDrawer;
