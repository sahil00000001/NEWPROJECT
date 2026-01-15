import React from "react";
import {
  Box,
  IconButton,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  InputLabel,
  FormControl,
  FormControlLabel,
  RadioGroup,
  Radio,
} from "@mui/material";
import { palette } from "../../../../theme/palette";
import Button from "../../../../components/formComponents/Button";
import CloseIcon from "@mui/icons-material/Close";
import DatasetIcon from "@mui/icons-material/Dataset";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useTranslation } from "react-i18next";
import CInput from "../../../../components/formComponents/Input";
import AdvancedFilterHandler from "../handlers/AdvancedFilter";
import CDatePicker from "../../../../components/formComponents/DatePicker";
import { AdvancedFiltersProps } from "../modal/AssetsInterface";
import CAutocomplete from "../../../../components/formComponents/AutoComplete";
import { Controller } from "react-hook-form";

const AdvancedFilters: React.FC<AdvancedFiltersProps> = ({
  assetOptions,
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

    register,
    handleApplyFilter,
    handleApplyReset,
  } = AdvancedFilterHandler({
    defaultValues,
    handleApplyAdvancedFilter,
    handleResetAdvancedFilter,
    setAdvancedFilterValues,
  });
  const { t } = useTranslation(["common", "search", "assetregister"]);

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
          backgroundColor: "#f5f5f5", // Grey background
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
            {t("Filters" , {ns: ["assetregister"]})}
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
          {/* Asset Information Accordion */}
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
                <DatasetIcon sx={{ color: iconColor }} />
                <Typography sx={{ color: iconColor, fontSize: "15px" }}>
                  {t("Asset Information", {ns: ["assetregister"]})}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ backgroundColor: "white" }}>
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}
                >
                  <InputLabel className="filter-labels">
                    {t("AssetName" , {ns : ["assetregister"]})}
                  </InputLabel>
                  <CInput
                    name="assetName"
                    placeholder={t("Enter Asset Name...", {
                      ns: "assetregister",
                    })}
                    label={t("AssetName", { ns: "assetregister" })}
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
                  <InputLabel className="filter-labels">
                    {t("Parent Asset", { ns: "assetregister" })}
                  </InputLabel>
                  <CInput
                    name="parentAssetName"
                    placeholder={t("Enter Parent Asset...", {
                      ns: "assetregister",
                    })}
                    label={t("ParentAsset", { ns: "assetregister" })}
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
                  <InputLabel className="filter-labels">{t("assetType", { ns: "assetregister" })}</InputLabel>
                  <CInput
                    name="assetTypeName"
                    placeholder={t("Enter Asset Type...", { ns: "assetregister" })}
                    label={t("AssetType", { ns: "assetregister" })}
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
                  <InputLabel className="filter-labels">
                    {t("Manufacturer", { ns: "assetregister" })}
                  </InputLabel>
                  <CInput
                    name="manufacturerName"
                    placeholder={t("Enter Manufacturer...", { ns: "assetregister" })}
                    label={t("manufacturer", { ns: "assetregister" })}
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
                  <InputLabel className="filter-labels">
                    {t("Maintenance Plan", { ns: "assetregister" })}
                  </InputLabel>
                  <CInput
                    name="maintenancePlan"
                    placeholder={t("Enter Maintenance Plan...", { ns: "assetregister" })}
                    label={t("Maintenance Plan", { ns: "assetregister" })}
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
                  <InputLabel className="filter-labels">{t("Category", { ns: "assetregister" })}</InputLabel>
                  <CAutocomplete
                    {...register("categoryId")}
                    name="categoryId"
                    label={t("category", { ns: "assetregister" })}
                    control={control}
                    options={assetOptions.categories || []}
                    defaultValue={defaultValues?.categoryId}
                    multiple={true}
                    hideLabel={true}
                    placeholder={t("Select Categories...", { ns: "assetregister" })}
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
                      "& .MuiAutocomplete-paper": {
                        marginTop: -1,
                        border: "2px solid #ff5722",
                        borderRadius: "2px",                   
                        maxHeight: "240px",
                        overflowY: "auto",
                      },
                      zIndex: 1350,
                    }}
                  />
                  <InputLabel className="filter-labels">{t("Status", { ns: "assetregister" })}</InputLabel>

                  <FormControl component="fieldset" error={!!errors.status}>
                    <Controller
                      name="status"
                      control={control}
                      render={({ field }) => (
                        <RadioGroup
                          row
                          value={field.value}
                          onChange={(e) => {
                            const val = e.target.value;
                            // Convert string to appropriate type
                            if (val === "null") field.onChange(null);
                            else if (val === "true") field.onChange(true);
                            else if (val === "false") field.onChange(false);
                          }}
                        >
                          <FormControlLabel
                            value="null"
                            control={
                              <Radio
                                sx={{
                                  color: "gray",
                                  "&.Mui-checked": {
                                    color: colors.common.orange,
                                  },
                                }}
                              />
                            }
                            label={t("All", {ns: ["assetregister"]})}
                          />
                          <FormControlLabel
                            value="true"
                            control={
                              <Radio
                                sx={{
                                  color: "gray",
                                  "&.Mui-checked": {
                                    color: colors.common.orange,
                                  },
                                }}
                              />
                            }
                            label={t("Active", {ns: ["assetregister"]})}
                          />
                          <FormControlLabel
                            value="false"
                            control={
                              <Radio
                                sx={{
                                  color: "gray",
                                  "&.Mui-checked": {
                                    color: colors.common.orange,
                                  },
                                }}
                              />
                            }
                            label={t("Inactive", {ns: ["assetregister"]})}
                          />
                        </RadioGroup>
                      )}
                    />
                  </FormControl>
                </Box>
              </AccordionDetails>
            </Accordion>
          </Box>

          {/* Location Accordion */}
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
                <LocationOnIcon sx={{ color: iconColor }} />
                <Typography sx={{ color: iconColor, fontSize: "15px" }}>
                  {t("Location" , {ns: ["assetregister"]})}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ backgroundColor: "white" }}>
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}
                >
                  <InputLabel className="filter-labels">{t("Location" , {ns: ["assetregister"]})}</InputLabel>
                  <CInput
                    name="locationName"
                    placeholder={t("Enter Location..." , {ns: ["assetregister"]})}
                    label={t("Location", { ns: "assetregister" })}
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
                  <InputLabel className="filter-labels">
                    {t("Site Asset Alias" , {ns: ["assetregister"]})}
                  </InputLabel>
                  <CInput
                    name="siteAliasName"
                    placeholder={t("SiteAssetAliasPlaceholder", {
                      ns: "assetregister",
                    })}
                    label={t("Site Asset Alias", { ns: "assetregister" })}
                    control={control}
                    formData={defaultValues}
                    errors={errors}
                    maxLength={100}
                    size="small"
                    height="50px"
                    backGroundColor={colors.common.white}
                    hideLabel={true}
                    customSX={{
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#FA4616",
                      },
                    }}
                  />
                  <InputLabel className="filter-labels">
                    {t("Site Location Alias", { ns: "assetregister" })}
                  </InputLabel>
                  <CInput
                    name="siteLocationAlias"
                    placeholder={t("Enter Site Location Alias...", {
                      ns: "assetregister",
                    })}
                    label={t("siteLocationAlias", { ns: "assetregister" })}
                    control={control}
                    formData={defaultValues}
                    errors={errors}
                    maxLength={20}
                    size="small"
                    height="50px"
                    backGroundColor={colors.common.white}
                    hideLabel={true}
                    customSX={{
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderColor: "#FA4616",
                      },
                    }}
                  />
                </Box>
              </AccordionDetails>
            </Accordion>
          </Box>

          {/* Asset Condition and Dates Accordion */}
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
                <CalendarMonthIcon sx={{ color: iconColor }} />
                <Typography sx={{ color: iconColor, fontSize: "15px" }}>
                  {t("Asset Condition & Dates" , {ns: ["assetregister"]})}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ backgroundColor: "white" }}>
                <Box sx={{ display: "flex", flexDirection: "column" }}>
                  <InputLabel className="filter-labels">
                    {t("Asset Condition" , {ns: ["assetregister"]})}
                  </InputLabel>
                  <CAutocomplete
                    {...register("assetConditionId")}
                    name="assetConditionId"
                    label={t("AssetCondition", { ns: "assetregister" })}
                    control={control}
                    options={assetOptions.assetConditions || []}
                    defaultValue={defaultValues?.assetConditionId}
                    multiple={true}
                    hideLabel={true}
                    placeholder={t("Select Asset Conditions..." , {ns: ["assetregister"]})}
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
                      "& .MuiAutocomplete-paper": {
                        marginTop: -1,
                        border: "2px solid #ff5722",
                        borderRadius: "2px",
                      },
                    }}
                  />
                  <InputLabel className="filter-labels">
                    {t("Warranty Start Date" , {ns: ["assetregister"]})}
                  </InputLabel>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-around",
                      margin: "10px 0px",
                    }}
                  >
                    <CDatePicker
                      name="warrantyStart.start"
                      control={control}
                      label={t("From Date", { ns: "assetregister" })}
                      formData={null}
                      minDate={null}
                      errors={errors}
                      format={dateFormat}
                      backgroundColor={colors.common.white}
                      hideLabel={false}
                    />
                    <span style={{ marginLeft: "10px", width: "100%" }}>
                      <CDatePicker
                        name="warrantyStart.end"
                        control={control}
                        label={t("To Date", { ns: "assetregister" })}
                        formData={null}
                        minDate={null}
                        errors={errors}
                        format={dateFormat}
                        backgroundColor={colors.common.white}
                        hideLabel={false}
                      />
                    </span>
                  </Box>

                  <InputLabel className="filter-labels">
                    {t("Warranty End Date", { ns: "assetregister" })}
                  </InputLabel>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-around",
                      margin: "10px 0px",
                    }}
                  >
                    <CDatePicker
                      name="warrantyEnd.start"
                      control={control}
                      label={t("From Date", { ns: "assetregister" })}
                      formData={null}
                      minDate={null}
                      errors={errors}
                      format={dateFormat}
                      backgroundColor={colors.common.white}
                      hideLabel={false}
                    />
                    <span style={{ marginLeft: "10px", width: "100%" }}>
                      <CDatePicker
                        name="warrantyEnd.end"
                        control={control}
                        label={t("To Date", { ns: "assetregister" })}
                        formData={null}
                        minDate={null}
                        errors={errors}
                        format={dateFormat}
                        backgroundColor={colors.common.white}
                        hideLabel={false}
                      />
                    </span>
                  </Box>

                  <InputLabel className="filter-labels">
                    {t("Install Date", { ns: "assetregister" })}
                  </InputLabel>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-around",
                      margin: "10px 0px",
                    }}
                  >
                    <CDatePicker
                      name="installDate.start"
                      control={control}
                      label={t("From Date", { ns: "assetregister" })}
                      formData={null}
                      minDate={null}
                      errors={errors}
                      format={dateFormat}
                      backgroundColor={colors.common.white}
                      hideLabel={false}
                    />
                    <span style={{ marginLeft: "10px", width: "100%" }}>
                      <CDatePicker
                        name="installDate.end"
                        control={control}
                        label={t("To Date", { ns: "assetregister" })}
                        formData={null}
                        minDate={null}
                        errors={errors}
                        format={dateFormat}
                        backgroundColor={colors.common.white}
                        hideLabel={false}
                      />
                    </span>
                  </Box>
                </Box>
              </AccordionDetails>
            </Accordion>
          </Box>
        </form>
      </Box>

      {/* Grey Footer Section */}
      <Box
        sx={{
          backgroundColor: "#f5f5f5",
          padding: "16px 20px",
          borderTop: "1px solid #e0e0e0",
          flexShrink: 0, // Prevent shrinking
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
            label={t("Clear All", { ns: "assetregister" })}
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
            label={t("save&apply", { ns: "assetregister" })}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default AdvancedFilters;
