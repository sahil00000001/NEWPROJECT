import React, { useMemo, useCallback, memo } from "react";
import {
  Box,
  Divider,
  IconButton,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  InputLabel,
} from "@mui/material";
import { palette } from "../../../theme/palette";
import Button from "../../../components/formComponents/Button";
import CloseIcon from "@mui/icons-material/Close";
import ViewInArIcon from "@mui/icons-material/ViewInAr";
import DatasetIcon from "@mui/icons-material/Dataset";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useTranslation } from "react-i18next";
import CInput from "../../../components/formComponents/Input";
import { AdvancedFiltersProps } from "../model/TicketsInterface";
import AdvancedFilterTicketsHandler from "../handlers/AdvancedFilterTicketsHandler";
import CAutocomplete from "../../../components/formComponents/AutoComplete";
import DateRangePickerWrapper from "../../../components/formComponents/DateRangePickerWrapper";
import CheckBox from "../../../components/formComponents/CheckBox";
import { useThemeContext } from "../../../theme/ThemeProvider";
import { useAllTicketsStyles } from "../TicketsStyles";

const AdvancedFiltersTickets: React.FC<AdvancedFiltersProps> = ({
  assetOptions,
  handleDrawerClose,
  defaultValues,
  handleApplyAdvancedFilter,
  handleResetAdvancedFilter,
  setAdvancedFilterValues,
  userList,
}) => {
  const colors = palette();
  const { mode } = useThemeContext();
  const buttonTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;
  const classes = useAllTicketsStyles();

  const { control, errors, isDirty, dateFormat, register, handleApplyFilter } =
    AdvancedFilterTicketsHandler({
      defaultValues,
      handleApplyAdvancedFilter,
      handleResetAdvancedFilter,
      setAdvancedFilterValues,
      userList,
    });

  const { t } = useTranslation([
    "common",
    "search",
    "AllTickets",
    "assetregister",
  ]);

  const memoizedHandleApplyFilter = useCallback(() => {
    handleApplyFilter();
  }, [handleApplyFilter]);

  const memoizedHandleReset = useCallback(() => {
    handleResetAdvancedFilter();
  }, [handleResetAdvancedFilter]);

  const headerStyles = useMemo(
    () => ({
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      padding: "12px 0px",
    }),
    []
  );

  const filterIconStyles = useMemo(
    () => ({
      color: colors.common.orange,
    }),
    [colors.common.orange]
  );

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <Box sx={headerStyles}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          <FilterAltIcon sx={filterIconStyles} />
          <Typography sx={{ fontWeight: "bold", fontSize: "18px" }}>
            {t("Filters")}
          </Typography>
        </Box>
        <IconButton onClick={handleDrawerClose}>
          <CloseIcon />
        </IconButton>
      </Box>

      <Divider />

      <Box sx={{ padding: "6px", overflowY: "auto", flex: 1 }}>
        <form>
          <Box sx={{ mb: 2 }}>
            <Accordion
              defaultExpanded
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
                <ViewInArIcon sx={{ color: colors.common.orange }} />
                <Typography
                  className={classes.filterSectionTitle}
                  sx={{ color: colors.common.orange }}
                >
                  {t("accordionTicketInfo", { ns: "AllTickets" })}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ backgroundColor: "white" }}>
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 0.1 }}
                >
                  <InputLabel className={classes.filterLabels}>
                    {t("labelTitle", { ns: "AllTickets" })}
                  </InputLabel>
                  <CInput
                    name="title"
                    placeholder={t("titlePlaceholder", { ns: "AllTickets" })}
                    control={control}
                    formData={defaultValues}
                    errors={errors}
                    hideLabel={true}
                    backGroundColor={colors.common.white}
                    label="Title"
                    maxLength={100}
                    size="small"
                    height="50px"
                    customSX={{
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        border: `2px solid ${colors.common.orange}`,
                      },
                      borderRadius: "12px",
                    }}
                  />
                  <InputLabel className={classes.filterLabels}>
                    {t("lableTicketId", { ns: "AllTickets" })}
                  </InputLabel>
                  <CInput
                    name="ticketId"
                    placeholder={t("TicketIdPlaceholder", { ns: "AllTickets" })}
                    control={control}
                    formData={defaultValues}
                    errors={errors}
                    hideLabel={true}
                    backGroundColor={colors.common.white}
                    label={t("TicketId", { ns: "AllTickets" })}
                    maxLength={100}
                    size="small"
                    height="50px"
                    customSX={{
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        border: `2px solid ${colors.common.orange}`,
                      },
                      borderRadius: "12px",
                    }}
                  />
                  <InputLabel className={classes.filterLabels}>
                    {t("labelTicketType", { ns: "AllTickets" })}
                  </InputLabel>
                  <CAutocomplete
                    {...register("ticketType")}
                    name="ticketType"
                    placeholder={t("ticketTypePlaceholder", {
                      ns: "AllTickets",
                    })}
                    label={t("TicketType", { ns: "AllTickets" })}
                    control={control}
                    hideLabel={true}
                    options={assetOptions["TicketType"] || []}
                    defaultValue={defaultValues?.TicketType || []}
                    multiple={true}
                    chipTextLimit={20}
                    customSX={{
                      "& .MuiInputBase-root": {
                        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                          borderTopLeftRadius: "10px",
                          borderTopRightRadius: "10px",
                          borderBottomLeftRadius: "0px",
                          borderBottomRightRadius: "0px",
                          border: `2px solid ${colors.common.orange}`,
                        },
                        "& .MuiOutlinedInput-notchedOutline": {
                          borderRadius: "12px",
                        },
                      },
                    }}
                    popperCustomSX={{
                      "& .MuiAutocomplete-paper": {
                        marginTop: -1,
                        border: `2px solid ${colors.common.orange}`,
                        borderRadius: "2px",
                      },
                    }}
                  />
                  <InputLabel className={classes.filterLabels}>
                    {t("labelStatus", { ns: "AllTickets" })}
                  </InputLabel>
                  <CAutocomplete
                    {...register("status")}
                    name="status"
                    placeholder={t("statusPlaceholder", { ns: "AllTickets" })}
                    label={t("Status", { ns: "AllTickets" })}
                    control={control}
                    hideLabel={true}
                    options={assetOptions["Status"] || []}
                    defaultValue={defaultValues?.Status || []}
                    multiple={true}
                    customSX={{
                      "& .MuiInputBase-root": {
                        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                          borderTopLeftRadius: "10px",
                          borderTopRightRadius: "10px",
                          borderBottomLeftRadius: "0px",
                          borderBottomRightRadius: "0px",
                          borderColor: "#FA4616",
                        },
                        "& .MuiOutlinedInput-notchedOutline": {
                          borderRadius: "12px",
                        },
                      },
                    }}
                    popperCustomSX={{
                      "& .MuiAutocomplete-paper": {
                        marginTop: -1,
                        border: `2px solid ${colors.common.orange}`,
                        borderRadius: "2px",
                      },
                    }}
                  />
                  <InputLabel className={classes.filterLabels}>
                    {t("labelCreator", { ns: "AllTickets" })}
                  </InputLabel>
                  <CInput
                    name="creator"
                    placeholder={t("creatorPlaceholder", { ns: "AllTickets" })}
                    control={control}
                    formData={defaultValues}
                    errors={errors}
                    hideLabel={true}
                    backGroundColor={colors.common.white}
                    label="Creator"
                    maxLength={100}
                    size="small"
                    height="50px"
                    customSX={{
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        border: `2px solid ${colors.common.orange}`,
                      },
                      borderRadius: "12px",
                    }}
                  />
                  <InputLabel className={classes.filterLabels}>
                    {t("labelTaskName", { ns: "AllTickets" })}
                  </InputLabel>
                  <CInput
                    name="taskName"
                    placeholder={t("taskNamePlacholder", { ns: "AllTickets" })}
                    control={control}
                    formData={defaultValues}
                    errors={errors}
                    hideLabel={true}
                    backGroundColor={colors.common.white}
                    label="Task Name"
                    maxLength={100}
                    size="small"
                    height="50px"
                    customSX={{
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        border: `2px solid ${colors.common.orange}`,
                      },
                      borderRadius: "12px",
                    }}
                  />
                  <InputLabel className={classes.filterLabels}>
                    {t("labelStatutory", { ns: "AllTickets" })}
                  </InputLabel>
                  <Box sx={{ display: "flex", gap: 1 }}>
                    <CheckBox
                      name="statutory"
                      control={control}
                      formData={defaultValues}
                      label={t("labelStatutory", { ns: "AllTickets" })}
                      labelPlacement="end"
                    />
                    <CheckBox
                      name="nonStatutory"
                      control={control}
                      formData={defaultValues}
                      label={t("labelNonStatutory", { ns: "AllTickets" })}
                      labelPlacement="end"
                    />
                  </Box>
                </Box>
              </AccordionDetails>
            </Accordion>
          </Box>

          <Divider />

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
                <DatasetIcon sx={{ color: colors.common.orange }} />
                <Typography
                  className={classes.filterSectionTitle}
                  sx={{ color: colors.common.orange }}
                >
                  {t("assetDetails", { ns: "AllTickets" })}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ backgroundColor: "white" }}>
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 0.1 }}
                >
                  <InputLabel className={classes.filterLabels}>
                    {t("labelAsset", { ns: "AllTickets" })}
                  </InputLabel>
                  <CInput
                    name="asset"
                    placeholder={t("assetPlaceholder", { ns: "AllTickets" })}
                    label={t("Asset", { ns: "AllTickets" })}
                    control={control}
                    hideLabel={true}
                    formData={defaultValues}
                    errors={errors}
                    maxLength={100}
                    size="small"
                    height="50px"
                    backGroundColor={colors.common.white}
                    customSX={{
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        border: `2px solid ${colors.common.orange}`,
                      },
                      borderRadius: "12px",
                    }}
                  />
                  <InputLabel className={classes.filterLabels}>
                    {t("labelLocation", { ns: "AllTickets" })}
                  </InputLabel>
                  <CInput
                    name="location"
                    placeholder={t("locationPlaceholder", { ns: "AllTickets" })}
                    label="Location"
                    control={control}
                    hideLabel={true}
                    formData={defaultValues}
                    errors={errors}
                    maxLength={100}
                    size="small"
                    height="50px"
                    backGroundColor={colors.common.white}
                    customSX={{
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        border: `2px solid ${colors.common.orange}`,
                      },
                      borderRadius: "12px",
                    }}
                  />
                  <InputLabel className={classes.filterLabels}>
                    {t("labelFrequency", { ns: "AllTickets" })}
                  </InputLabel>
                  <CInput
                    name="frequency"
                    placeholder={t("frequencyPlaceholder", {
                      ns: "AllTickets",
                    })}
                    label="Frequency"
                    control={control}
                    hideLabel={true}
                    formData={defaultValues}
                    errors={errors}
                    maxLength={100}
                    size="small"
                    height="50px"
                    backGroundColor={colors.common.white}
                    customSX={{
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        border: `2px solid ${colors.common.orange}`,
                      },
                      borderRadius: "12px",
                    }}
                  />
                  <InputLabel className={classes.filterLabels}>
                    {t("labelLOR", { ns: "AllTickets" })}
                  </InputLabel>
                  <CInput
                    name="levelOfWork"
                    placeholder={t("lorPlaceholder", { ns: "AllTickets" })}
                    label="levelOfWork"
                    control={control}
                    hideLabel={true}
                    formData={defaultValues}
                    errors={errors}
                    maxLength={100}
                    size="small"
                    height="50px"
                    backGroundColor={colors.common.white}
                    customSX={{
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        border: `2px solid ${colors.common.orange}`,
                      },
                      borderRadius: "12px",
                    }}
                  />
                  <InputLabel className={classes.filterLabels}>
                    {t("labelVendor", { ns: "AllTickets" })}
                  </InputLabel>
                  <CInput
                    name="vendor"
                    placeholder={t("vendorPlaceholder", { ns: "AllTickets" })}
                    label="Vendor"
                    control={control}
                    hideLabel={true}
                    formData={defaultValues}
                    errors={errors}
                    maxLength={100}
                    size="small"
                    height="50px"
                    backGroundColor={colors.common.white}
                    customSX={{
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        border: `2px solid ${colors.common.orange}`,
                      },
                      borderRadius: "12px",
                    }}
                  />
                  <InputLabel className={classes.filterLabels}>
                    {t("labelCritical", { ns: "AllTickets" })}
                  </InputLabel>
                  <Box sx={{ display: "flex", gap: 1 }}>
                    <CheckBox
                      name="critical"
                      control={control}
                      formData={defaultValues}
                      label={t("labelCritical", { ns: "AllTickets" })}
                      labelPlacement="end"
                    />
                    <CheckBox
                      name="nonCritical"
                      control={control}
                      formData={defaultValues}
                      label={t("labelNonCritical", { ns: "AllTickets" })}
                      labelPlacement="end"
                    />
                  </Box>
                </Box>
              </AccordionDetails>
            </Accordion>
          </Box>

          <Divider />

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
                  {t("accordionDateRanges", { ns: "AllTickets" })}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ backgroundColor: "white" }}>
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 0.1 }}
                >
                  <InputLabel className={classes.filterLabels}>
                    {t("startDate", { ns: "AllTickets" })}
                  </InputLabel>
                  <DateRangePickerWrapper
                    name="targetStartDate"
                    control={control}
                    hideLabel={true}
                    label={t("TargetStartDate", { ns: "AllTickets" })}
                    format={dateFormat}
                    formData={null}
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
                    {t("endDate", { ns: "AllTickets" })}
                  </InputLabel>
                  <DateRangePickerWrapper
                    name="targetEndDate"
                    control={control}
                    hideLabel={true}
                    label={t("TargetEndDate", { ns: "AllTickets" })}
                    formData={null}
                    errors={errors}
                    format={dateFormat}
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
                    {t("createdDate", { ns: "AllTickets" })}
                  </InputLabel>
                  <DateRangePickerWrapper
                    name="createdDate"
                    control={control}
                    hideLabel={true}
                    label={t("TargetEndDate", { ns: "AllTickets" })}
                    format={dateFormat}
                    formData={null}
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
                    {t("closedDate", { ns: "AllTickets" })}
                  </InputLabel>
                  <DateRangePickerWrapper
                    name="closedDate"
                    control={control}
                    hideLabel={true}
                    label={t("TargetEndDate", { ns: "AllTickets" })}
                    format={dateFormat}
                    formData={null}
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
                    {t("actualStartDate", { ns: "AllTickets" })}
                  </InputLabel>
                  <DateRangePickerWrapper
                    name="actualStartDate"
                    control={control}
                    hideLabel={true}
                    label={t("ActualStartDate", { ns: "AllTickets" })}
                    format={dateFormat}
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
                    {t("actualEndDate", { ns: "AllTickets" })}
                  </InputLabel>
                  <DateRangePickerWrapper
                    name="actualEndDate"
                    control={control}
                    hideLabel={true}
                    label={t("ActualEndDate", { ns: "AllTickets" })}
                    format={dateFormat}
                    formData={defaultValues}
                    errors={errors}
                    backgroundColor={colors.common.white}
                    customSX={{
                      "& .MuiOutlinedInput-root": {
                        width: "100%",
                        height: "45px",
                        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                          borderColor: "#FA4616",
                        },
                      },
                    }}
                  />
                </Box>
              </AccordionDetails>
            </Accordion>
          </Box>
        </form>
      </Box>

      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end", // Aligns children (buttons) to the right
          gap: 2,
          padding: "15px 20px",
          marginBottom: -1,
          borderTop: `1px solid ${colors.grey[300]}`,
          backgroundColor: colors.common.white,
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
          label={t("clearAll", { ns: "AllTickets" })}
          onClick={memoizedHandleReset}
        />
        <Button
          variant="contained"
          onClick={memoizedHandleApplyFilter}
          disabled={!isDirty}
          sx={{
            textTransform: "capitalize",
            borderRadius: "8px",

            backgroundColor: buttonTheme.background,
            "&:hover": {
              backgroundColor: buttonTheme.background,
            },
          }}
          label={t("save&apply", { ns: "AllTickets" })}
        />
      </Box>
    </Box>
  );
};

export default memo(AdvancedFiltersTickets);
