import React, { memo } from "react";
import {
  Box,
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
import PersonIcon from "@mui/icons-material/Person";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useTranslation } from "react-i18next";
import CInput from "../../../components/formComponents/Input";
import { AdvancedFiltersProps } from "../model/TicketsInterface";
import AdvancedFilterTicketsHandler from "../handlers/AdvancedFilterTicketsHandler";
import CAutocomplete from "../../../components/formComponents/AutoComplete";
import DateRangePickerWrapper from "../../../components/formComponents/DateRangePickerWrapper";
import CheckBox from "../../../components/formComponents/CheckBox";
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
  const classes = useAllTicketsStyles();
  const iconColor = colors.common.orange;

  const {
    control,
    errors,
    isDirty,
    isValid,
    dateFormat,
    register,
    handleApplyFilter,
    handleApplyReset,
  } = AdvancedFilterTicketsHandler({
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
          padding: "10px 5px 7px 20px",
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

      {/* Scrollable Content Area */}
      <Box
        sx={{
          py: "10px",
          mx: "10px",
          overflowY: "auto",
          flex: 1,
          backgroundColor: colors.common.white,
        }}
      >
        <form className="tickets-accordion">
          {/* Ticket Information Accordion */}
          <Accordion
            defaultExpanded
            sx={{
              backgroundColor: "white",
              "&:before": { display: "none" },
              boxShadow: "none",
              border: "none",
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
              <ViewInArIcon sx={{ color: iconColor }} />
              <Typography sx={{ color: iconColor }}>
                {t("accordionTicketInfo", { ns: "AllTickets" })}
              </Typography>
            </AccordionSummary>

            <AccordionDetails sx={{ backgroundColor: "white" }}>
              <Box>
                {/* Title */}
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}
                >
                  <InputLabel className={classes?.filterLabels}>
                    {t("labelTitle", { ns: "AllTickets" })}
                  </InputLabel>
                  <CInput
                    name="title"
                    hideLabel={true}
                    placeholder={t("titlePlaceholder", { ns: "AllTickets" })}
                    control={control}
                    formData={defaultValues}
                    errors={errors}
                    backGroundColor={colors.common.white}
                    label="Title"
                    maxLength={100}
                    customSX={{
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderColor: colors.common.orange,
                      },
                    }}
                  />
                </Box>

                {/* Ticket ID */}
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}
                >
                  <InputLabel className={classes?.filterLabels}>
                    {t("TicketId", { ns: "AllTickets" })}
                  </InputLabel>
                  <CInput
                    name="ticketId"
                    hideLabel={true}
                    placeholder={t("TicketIdPlaceholder", { ns: "AllTickets" })}
                    control={control}
                    formData={defaultValues}
                    errors={errors}
                    backGroundColor={colors.common.white}
                    label={t("TicketId", { ns: "AllTickets" })}
                    maxLength={100}
                    customSX={{
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderColor: colors.common.orange,
                      },
                    }}
                  />
                </Box>

                {/* Ticket Type */}
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}
                >
                  <InputLabel className={classes?.filterLabels}>
                    {t("labelTicketType", { ns: "AllTickets" })}
                  </InputLabel>
                  <CAutocomplete
                    {...register("ticketType")}
                    name="ticketType"
                    label={t("TicketType", { ns: "AllTickets" })}
                    placeholder={t("ticketTypePlaceholder", {
                      ns: "AllTickets",
                    })}
                    control={control}
                    options={assetOptions["TicketType"] || []}
                    defaultValue={defaultValues?.TicketType}
                    multiple={true}
                    hideLabel={true}
                    chipTextLimit={20}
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

                {/* Status */}
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}
                >
                  <InputLabel className={classes?.filterLabels}>
                    {t("labelStatus", { ns: "AllTickets" })}
                  </InputLabel>
                  <CAutocomplete
                    {...register("status")}
                    name="status"
                    label={t("Status", { ns: "AllTickets" })}
                    placeholder={t("statusPlaceholder", { ns: "AllTickets" })}
                    control={control}
                    options={assetOptions["Status"] || []}
                    defaultValue={defaultValues?.Status}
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

                {/* Creator */}
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}
                >
                  <InputLabel className={classes?.filterLabels}>
                    {t("labelCreator", { ns: "AllTickets" })}
                  </InputLabel>
                  <CInput
                    name="creator"
                    hideLabel={true}
                    placeholder={t("creatorPlaceholder", { ns: "AllTickets" })}
                    control={control}
                    formData={defaultValues}
                    errors={errors}
                    backGroundColor={colors.common.white}
                    label="Creator"
                    maxLength={100}
                    customSX={{
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderColor: colors.common.orange,
                      },
                    }}
                  />
                </Box>

                {/* Task Name */}
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}
                >
                  <InputLabel className={classes?.filterLabels}>
                    {t("labelTaskName", { ns: "AllTickets" })}
                  </InputLabel>
                  <CInput
                    name="taskName"
                    hideLabel={true}
                    placeholder={t("taskNamePlaceholder", { ns: "AllTickets" })}
                    control={control}
                    formData={defaultValues}
                    errors={errors}
                    backGroundColor={colors.common.white}
                    label="Task Name"
                    maxLength={100}
                    customSX={{
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderColor: colors.common.orange,
                      },
                    }}
                  />
                </Box>

                {/* Statutory */}
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}
                >
                  <InputLabel className={classes?.filterLabels}>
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
              </Box>
            </AccordionDetails>
          </Accordion>

          <Box sx={{ height: "20px" }} />

          {/* Asset Details Accordion */}
          <Accordion
            sx={{
              backgroundColor: "white",
              "&:before": { display: "none" },
              boxShadow: "none",
              border: "none",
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
                {t("assetDetails", { ns: "AllTickets" })}
              </Typography>
            </AccordionSummary>

            <AccordionDetails sx={{ backgroundColor: "white" }}>
              <Box>
                {/* Asset */}
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}
                >
                  <InputLabel className={classes?.filterLabels}>
                    {t("labelAsset", { ns: "AllTickets" })}
                  </InputLabel>
                  <CInput
                    name="asset"
                    hideLabel={true}
                    placeholder={t("assetPlaceholder", { ns: "AllTickets" })}
                    label={t("Asset", { ns: "AllTickets" })}
                    control={control}
                    formData={defaultValues}
                    errors={errors}
                    maxLength={100}
                    backGroundColor={colors.common.white}
                    customSX={{
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderColor: colors.common.orange,
                      },
                    }}
                  />
                </Box>

                {/* Location */}
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}
                >
                  <InputLabel className={classes?.filterLabels}>
                    {t("labelLocation", { ns: "AllTickets" })}
                  </InputLabel>
                  <CInput
                    name="location"
                    hideLabel={true}
                    placeholder={t("locationPlaceholder", { ns: "AllTickets" })}
                    label="Location"
                    control={control}
                    formData={defaultValues}
                    errors={errors}
                    maxLength={100}
                    backGroundColor={colors.common.white}
                    customSX={{
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderColor: colors.common.orange,
                      },
                    }}
                  />
                </Box>

                {/* Frequency */}
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}
                >
                  <InputLabel className={classes?.filterLabels}>
                    {t("labelFrequency", { ns: "AllTickets" })}
                  </InputLabel>
                  <CInput
                    name="frequency"
                    hideLabel={true}
                    placeholder={t("frequencyPlaceholder", {
                      ns: "AllTickets",
                    })}
                    label="Frequency"
                    control={control}
                    formData={defaultValues}
                    errors={errors}
                    maxLength={100}
                    backGroundColor={colors.common.white}
                    customSX={{
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderColor: colors.common.orange,
                      },
                    }}
                  />
                </Box>

                {/* Level of Work */}
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}
                >
                  <InputLabel className={classes?.filterLabels}>
                    {t("labelLOR", { ns: "AllTickets" })}
                  </InputLabel>
                  <CInput
                    name="levelOfWork"
                    hideLabel={true}
                    placeholder={t("lorPlaceholder", { ns: "AllTickets" })}
                    label="levelOfWork"
                    control={control}
                    formData={defaultValues}
                    errors={errors}
                    maxLength={100}
                    backGroundColor={colors.common.white}
                    customSX={{
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderColor: colors.common.orange,
                      },
                    }}
                  />
                </Box>

                {/* Vendor */}
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}
                >
                  <InputLabel className={classes?.filterLabels}>
                    {t("labelVendor", { ns: "AllTickets" })}
                  </InputLabel>
                  <CInput
                    name="vendor"
                    hideLabel={true}
                    placeholder={t("vendorPlaceholder", { ns: "AllTickets" })}
                    label="Vendor"
                    control={control}
                    formData={defaultValues}
                    errors={errors}
                    maxLength={100}
                    backGroundColor={colors.common.white}
                    customSX={{
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderColor: colors.common.orange,
                      },
                    }}
                  />
                </Box>

                {/* Critical */}
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}
                >
                  <InputLabel className={classes?.filterLabels}>
                    {t("labelCritical", { ns: "AllTickets" })}
                  </InputLabel>
                  <Box sx={{ display: "flex", gap: 1 }}>
                    <CheckBox
                      name="critical"
                      control={control}
                      formData={defaultValues}
                      label={t("Critical", { ns: "AllTickets" })}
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
              </Box>
            </AccordionDetails>
          </Accordion>

          <Box sx={{ height: "20px" }} />

          {/* Date Ranges Accordion */}
          <Accordion
            sx={{
              backgroundColor: "white",
              "&:before": { display: "none" },
              boxShadow: "none",
              border: "none",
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
              <CalendarMonthIcon sx={{ color: iconColor }} />
              <Typography sx={{ color: iconColor }}>
                {t("accordionDateRanges", { ns: "AllTickets" })}
              </Typography>
            </AccordionSummary>

            <AccordionDetails sx={{ backgroundColor: "white" }}>
              <Box>
                {[
                  { name: "targetStartDate", label: "startDate" },
                  { name: "targetEndDate", label: "endDate" },
                  { name: "createdDate", label: "createdDate" },
                  { name: "closedDate", label: "closedDate" },
                  { name: "actualStartDate", label: "actualStartDate" },
                  { name: "actualEndDate", label: "actualEndDate" },
                ].map(({ name, label }) => (
                  <Box
                    key={name}
                    sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}
                  >
                    <InputLabel className={classes?.filterLabels}>
                      {t(label, { ns: "AllTickets" })}
                    </InputLabel>
                    <DateRangePickerWrapper
                      name={name}
                      control={control}
                      hideLabel={true}
                      label={t(label, { ns: "AllTickets" })}
                      format={dateFormat}
                      formData={defaultValues}
                      errors={errors}
                      backgroundColor={colors.common.white}
                      customSX={{
                        "& .MuiOutlinedInput-root": {
                          width: "100%",
                          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                            borderColor: colors.common.orange,
                          },
                        },
                      }}
                    />
                  </Box>
                ))}
              </Box>
            </AccordionDetails>
          </Accordion>

          <Box sx={{ height: "20px" }} />

          {/* Assignment Accordion */}
          <Accordion
            sx={{
              backgroundColor: "white",
              "&:before": { display: "none" },
              boxShadow: "none",
              border: "none",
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
              <PersonIcon sx={{ color: iconColor }} />
              <Typography sx={{ color: iconColor }}>
                {t("accordionAssignment", { ns: "AllTickets" })}
              </Typography>
            </AccordionSummary>

            <AccordionDetails sx={{ backgroundColor: "white" }}>
              <Box>
                {/* Assigned To */}
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}
                >
                  <InputLabel className={classes?.filterLabels}>
                    {t("assignedTo", { ns: "AllTickets" })}
                  </InputLabel>
                  <CAutocomplete
                    {...register("AssignedTo")}
                    name="AssignedTo"
                    placeholder={t("userPlaceholder", { ns: "AllTickets" })}
                    label={t("AssignedTo", { ns: "AllTickets" })}
                    hideLabel={true}
                    control={control}
                    options={userList || []}
                    defaultValue={defaultValues?.assignedTo}
                    multiple={true}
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

                {/* Owner Group */}
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}
                >
                  <InputLabel className={classes?.filterLabels}>
                    {t("labelOwnerGroup", { ns: "AllTickets" })}
                  </InputLabel>
                  <CAutocomplete
                    {...register("ownerGroups")}
                    name="ownerGroup"
                    placeholder={t("ownerGroupPlaceholder", {
                      ns: "AllTickets",
                    })}
                    label={t("OwnerGroup", { ns: "AllTickets" })}
                    control={control}
                    hideLabel={true}
                    options={assetOptions["ownerGroup"] || []}
                    defaultValue={defaultValues?.ownerGroup}
                    multiple={true}
                    chipTextLimit={20}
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

          <Box sx={{ height: "20px" }} />
        </form>
      </Box>

      {/* Grey Footer Section */}
      <Box
        sx={{
          backgroundColor: "#f5f5f5",
          padding: "10px 20px",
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
            size="small"
            variant="outlined"
            sx={{
              textTransform: "capitalize",
              borderRadius: "8px",
              color: colors.grey[600],
              borderColor: colors.grey[600],
            }}
            label={t("clearAll", { ns: "AllTickets" })}
            onClick={() => {
              handleApplyReset();
              handleResetAdvancedFilter();
            }}
          />

          <Button
            size="small"
            variant="contained"
            disabled={!isValid || !isDirty}
            onClick={handleApplyFilter}
            sx={{
              textTransform: "capitalize",
              backgroundColor: colors.common.orange,
              borderRadius: "8px",
              "&:hover": { backgroundColor: colors.buttonStates.active.hover },
            }}
            label={t("Apply and Save", { ns: "AllTickets" })}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default memo(AdvancedFiltersTickets);
