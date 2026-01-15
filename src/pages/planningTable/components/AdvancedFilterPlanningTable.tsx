import React from "react";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  IconButton,
  InputLabel,
  Typography,
} from "@mui/material";
import { useWatch } from "react-hook-form";
import { palette } from "../../../theme/palette";
import Button from "../../../components/formComponents/Button";
import CloseIcon from "@mui/icons-material/Close";
import { useTranslation } from "react-i18next";
import CInput from "../../../components/formComponents/Input";
import CAutocomplete from "../../../components/formComponents/AutoComplete";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import DatasetIcon from "@mui/icons-material/Dataset";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useAssetTypeStyle } from "../../../products/yondrOne/assetTypes/AssetTypeStyles";
import DateRangePickerWrapper from "../../../components/formComponents/DateRangePickerWrapper";
import AdvancedFilterPlanningTableHandler from "../handlers/AdvancedFilterPlanningTableHandler";

interface AdvancedFilterPlanningTableProps {
  handleDrawerClose: () => void;
  defaultValues: any;
  handleApplyAdvancedFilter: (values: any) => void;
  handleResetAdvancedFilter: () => void;
  setAdvancedFilterValues: (values: any) => void;
  handleSaveFilter?: (values: any) => void;
  frequencyOptions?: any;
  statusOptions?: any;
  assetOptions?: any;
  dateFormat?: string;
}

const AdvancedFilterPlanningTable: React.FC<
  AdvancedFilterPlanningTableProps
> = ({
  handleDrawerClose,
  defaultValues,
  handleApplyAdvancedFilter,
  handleResetAdvancedFilter,
  setAdvancedFilterValues,
  handleSaveFilter,
  frequencyOptions,
  statusOptions,
}) => {
  const colors = palette();
  const iconColor = colors.common.orange;
  const classes = useAssetTypeStyle();
  const {
    control,
    errors,
    isValid,
    isResetting,
    register,
    handleApplyFilter,
    handleApplyReset,
  } = AdvancedFilterPlanningTableHandler({
    defaultValues,
    handleApplyAdvancedFilter,
    setAdvancedFilterValues,
    handleSaveFilter,
    handleResetAdvancedFilter,
  });
  const { t } = useTranslation(["common", "search", "assetTypes", "planner"]);

  // Watch for task selection to show/hide vendor field
  const watchedTask = useWatch({
    control,
    name: "task",
    defaultValue: defaultValues?.task || [],
  });

  // Check if vendor option (id: 2) is selected in the task autocomplete
  const shouldShowVendorField =
    Array.isArray(watchedTask) &&
    watchedTask.some((task) => (task?.id || task) === 2);

  // Task options for CAutocomplete
  const taskOptions = [
    { id: 1, name: t("inHouse", { ns: "planner" }) },
    { id: 2, name: t("Vendor", { ns: "planner" }) },
  ];

  // Statutory options for CAutocomplete
  const statutoryOptions = [
    { id: 1, name: t("statutory", { ns: "planner" }) },
    { id: 2, name: t("nonStatutory", { ns: "planner" }) },
  ];

  const businessCriticalOptions = [
    { id: 1, name: t("critical", { ns: "planner" }) },
    { id: 2, name: t("nonCritical", { ns: "planner" }) },
  ];

  const textInputFields = [
    {
      name: "assetType",
      label: t("assetType", { ns: "planner" }),
      placeholder: t("assetTypePlaceholder", {
        ns: "planner",
      }),
      maxLength: 100,
    },
    {
      name: "assetGroup",
      label: t("assetGroup", { ns: "planner" }),
      placeholder: t("assetGroupPlaceholder", {
        ns: "planner",
      }),
      maxLength: 100,
    },
    {
      name: "assetName",
      label: t("assetName", { ns: "planner" }),
      placeholder: t("assetNamePlaceholder", {
        ns: "planner",
      }),
      maxLength: 100,
    },
    {
      name: "clientAssetAlias",
      label: t("clientAssetAlias", { ns: "planner" }),
      placeholder: t("ClientAssetAliasPlaceholder", {
        ns: "planner",
      }),
      maxLength: 100,
    },
  ];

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
              {t("Filters", { ns: ["common"] })}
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
          mx: "20px",
          overflowY: "auto",
          flex: 1,
          backgroundColor: colors.common.white,
        }}
      >
        <form>
          <Accordion
            defaultExpanded
            sx={{
              backgroundColor: "white",
              "&:before": {
                display: "none",
              },
              boxShadow: "none",
              border: "none",
              "& .MuiAccordion-root": {
                border: "none",
              },
              "& .MuiPaper-root": {
                border: "none",
              },
            }}
          >
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              sx={{
                "& .MuiAccordionSummary-content": {
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                },
                backgroundColor: "white",
              }}
            >
              <DatasetIcon sx={{ color: iconColor }} />
              <Typography sx={{ color: iconColor }}>
                {t("planningTableInformation", { ns: "planner" })}
              </Typography>
            </AccordionSummary>

            <AccordionDetails sx={{ backgroundColor: "white" }}>
              <Box>
                {textInputFields.map(
                  ({ name, label, placeholder, maxLength }) => (
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 1.5,
                        mb: 2,
                      }}
                      key={name}
                    >
                      <InputLabel className={classes?.filterLabels}>
                        {label}
                      </InputLabel>
                      <CInput
                        name={name}
                        hideLabel={true}
                        placeholder={placeholder}
                        control={control}
                        formData={defaultValues}
                        errors={errors}
                        backGroundColor={colors.common.white}
                        label={label}
                        maxLength={maxLength}
                        customSX={{
                          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                            borderColor: colors.common.orange,
                          },
                        }}
                      />
                    </Box>
                  )
                )}

                {/* Task CAutocomplete */}
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 1.5,
                    mb: 2,
                  }}
                >
                  <InputLabel className={classes?.filterLabels}>
                    {t("task", { ns: "planner" })}
                  </InputLabel>
                  <CAutocomplete
                    {...register("task")}
                    name="task"
                    label={t("task", { ns: "planner" })}
                    placeholder={t("taskPlaceholder", {
                      ns: "planner",
                    })}
                    control={control}
                    options={taskOptions}
                    defaultValue={defaultValues?.task || []}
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
                    }}
                  />
                </Box>

                {/* Vendor text field - only show when taskVendor is selected */}
                {shouldShowVendorField && (
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 1.5,
                      mb: 2,
                    }}
                  >
                    <InputLabel className={classes?.filterLabels}>
                      {t("vendor", { ns: "planner" })}
                    </InputLabel>
                    <CInput
                      name="vendor"
                      hideLabel={true}
                      placeholder={t("VendorPlaceholder", {
                        ns: "planner",
                      })}
                      control={control}
                      formData={defaultValues}
                      errors={errors}
                      backGroundColor={colors.common.white}
                      label={t("vendor", { ns: "planner" })}
                      maxLength={100}
                      customSX={{
                        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                          borderColor: colors.common.orange,
                        },
                      }}
                    />
                  </Box>
                )}

                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 1.5,
                    mb: 2,
                  }}
                >
                  <InputLabel className={classes?.filterLabels}>
                    {t("frequency", { ns: "planner" })}
                  </InputLabel>
                  <CAutocomplete
                    {...register("frequency")}
                    name="frequency"
                    label={t("frequency", { ns: "planner" })}
                    placeholder={t("FrequencyPlaceholder", {
                      ns: "planner",
                    })}
                    control={control}
                    options={frequencyOptions || []}
                    defaultValue={defaultValues?.frequency || []}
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
                    }}
                  />
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 1.5,
                    mb: 2,
                  }}
                >
                  <InputLabel className={classes?.filterLabels}>
                    {t("status", { ns: "planner" })}
                  </InputLabel>
                  <CAutocomplete
                    {...register("status")}
                    name="status"
                    label={t("status", { ns: "planner" })}
                    placeholder={t("StatusPlaceholder", {
                      ns: "planner",
                    })}
                    control={control}
                    options={statusOptions || []}
                    defaultValue={defaultValues?.status || []}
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
                    }}
                  />
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 1.5,
                    mb: 2,
                  }}
                >
                  <InputLabel className={classes?.filterLabels}>
                    {t("businessCritical", { ns: "planner" })}
                  </InputLabel>
                  <CAutocomplete
                    {...register("businessCritical")}
                    name="businessCritical"
                    label={t("businessCritical", { ns: "planner" })}
                    placeholder={t("businessCriticalPlaceholder", {
                      ns: "planner",
                    })}
                    control={control}
                    options={businessCriticalOptions}
                    defaultValue={defaultValues?.businessCritical || []}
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
                    }}
                  />
                </Box>

                {/* Updated Statutory Compliance section with CAutocomplete */}
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 1.5,
                    mb: 2,
                  }}
                >
                  <InputLabel className={classes?.filterLabels}>
                    {t("statutoryCompliance", { ns: "planner" })}
                  </InputLabel>
                  <CAutocomplete
                    {...register("statutoryCompliance")}
                    name="statutoryCompliance"
                    label={t("statutoryCompliance", { ns: "planner" })}
                    placeholder={t("statutoryCompliancePlaceholder", {
                      ns: "planner",
                    })}
                    control={control}
                    options={statutoryOptions}
                    defaultValue={defaultValues?.statutoryCompliance || []}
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
                    }}
                  />
                </Box>
              </Box>
            </AccordionDetails>
          </Accordion>

          <Box sx={{ height: "10px" }} />

          <Box sx={{ mb: 2 }}>
            <Accordion
              sx={{
                backgroundColor: "white",
                "&:before": {
                  display: "none",
                },
                boxShadow: "none",
              }}
            >
              <AccordionSummary
                expandIcon={<ExpandMoreIcon />}
                sx={{
                  "& .MuiAccordionSummary-content": {
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                  },
                  backgroundColor: "white",
                }}
              >
                <CalendarMonthIcon sx={{ color: colors.common.orange }} />
                <Typography
                  className={classes.filterSectionTitle}
                  sx={{ color: colors.common.orange }}
                >
                  {t("dateRanges", { ns: "planner" })}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ backgroundColor: "white" }}>
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 0.1 }}
                >
                  <InputLabel className={classes.filterLabels}>
                    {t("forecastStartDate", { ns: "planner" })}
                  </InputLabel>
                  <DateRangePickerWrapper
                    name="forecastStartDate"
                    control={control}
                    hideLabel={true}
                    label={t("forecastStartDate", { ns: "planner" })}
                    formData={defaultValues}
                    errors={errors}
                    backgroundColor={colors.common.white}
                    customSX={{
                      "& .MuiOutlinedInput-root": {
                        width: "100%",
                        height: "45px",
                        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                          border: `2px solid ${colors.common.orange}`,
                        },
                      },
                    }}
                  />
                  <InputLabel className={classes.filterLabels}>
                    {t("forecastEndDate", { ns: "planner" })}
                  </InputLabel>
                  <DateRangePickerWrapper
                    name="forecastEndDate"
                    control={control}
                    hideLabel={true}
                    label={t("forecastEndDate", { ns: "planner" })}
                    formData={defaultValues}
                    errors={errors}
                    backgroundColor={colors.common.white}
                    customSX={{
                      "& .MuiOutlinedInput-root": {
                        width: "100%",
                        height: "45px",
                        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                          border: `2px solid ${colors.common.orange}`,
                        },
                      },
                    }}
                  />
                  <InputLabel className={classes.filterLabels}>
                    {t("plannedStartDate", { ns: "planner" })}
                  </InputLabel>
                  <DateRangePickerWrapper
                    name="plannedStartDate"
                    control={control}
                    hideLabel={true}
                    label={t("plannedStartDate", { ns: "planner" })}
                    formData={defaultValues}
                    errors={errors}
                    backgroundColor={colors.common.white}
                    customSX={{
                      "& .MuiOutlinedInput-root": {
                        width: "100%",
                        height: "45px",
                        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                          border: `2px solid ${colors.common.orange}`,
                        },
                      },
                    }}
                  />
                  <InputLabel className={classes.filterLabels}>
                    {t("plannedEndDate", { ns: "planner" })}
                  </InputLabel>
                  <DateRangePickerWrapper
                    name="plannedEndDate"
                    control={control}
                    hideLabel={true}
                    label={t("plannedEndDate", { ns: "planner" })}
                    formData={defaultValues}
                    errors={errors}
                    backgroundColor={colors.common.white}
                    customSX={{
                      "& .MuiOutlinedInput-root": {
                        width: "100%",
                        height: "45px",
                        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                          border: `2px solid ${colors.common.orange}`,
                        },
                      },
                    }}
                  />
                </Box>
              </AccordionDetails>
            </Accordion>
          </Box>

          <Box sx={{ height: "20px" }} />
        </form>
      </Box>

     
      <Box
        sx={{
          backgroundColor: "#f5f5f5",
          padding: "16px 20px",
          borderTop: "1px solid #e0e0e0",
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
              color: colors.grey[600],
              borderColor: colors.grey[600],
            }}
            label={t("clearAll", { ns: "planner" })}
            onClick={() => {
              handleApplyReset();
              handleResetAdvancedFilter();
            }}
          />

          <Button
            variant="contained"
            disabled={!isValid || isResetting}
            onClick={handleApplyFilter}
            sx={{
              textTransform: "capitalize",
              backgroundColor: colors.common.orange,
              borderRadius: "8px",
              "&:hover": { backgroundColor: colors.buttonStates.active.hover },
            }}
            label={t("applyandsave", { ns: "planner" })}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default AdvancedFilterPlanningTable;
