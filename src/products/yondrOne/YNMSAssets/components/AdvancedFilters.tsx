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
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useTranslation } from "react-i18next";
import CInput from "../../../../components/formComponents/Input";
import AdvancedFilterHandler from "../handlers/YNMSAssetsAdvancedFilter";
import { AdvancedFiltersProps } from "../modal/YNMSAssetsInterface";
import { Controller } from "react-hook-form";

const AdvancedFilters: React.FC<AdvancedFiltersProps> = ({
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
              {t("Filters", { ns: ["assetregister"] })}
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
                  {t("Asset Information", { ns: ["assetregister"] })}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ backgroundColor: "white" }}>
                <Box
                  sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}
                >
                  {/* Asset Name */}
                  <InputLabel className="filter-labels">
                    {t("AssetName", { ns: ["assetregister"] })}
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

                  {/* Asset Type */}
                  <InputLabel className="filter-labels">
                    {t("assetType", { ns: "assetregister" })}
                  </InputLabel>
                  <CInput
                    name="assetTypeName"
                    placeholder={t("Enter Asset Type...", {
                      ns: "assetregister",
                    })}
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

                  {/* Site Asset Alias */}
                  <InputLabel className="filter-labels">
                    {t("SiteAssetAlias", { ns: ["assetregister"] })}
                  </InputLabel>
                  <CInput
                    name="siteAliasName"
                    placeholder={t("SiteAssetAliasPlaceholder", {
                      ns: "assetregister",
                    })}
                    label={t("SiteAssetAlias", { ns: "assetregister" })}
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

                  {/* Status */}
                  <InputLabel className="filter-labels">
                    {t("Status", { ns: "assetregister" })}
                  </InputLabel>

                  <FormControl component="fieldset" error={!!errors.status}>
                    <Controller
                      name="status"
                      control={control}
                      render={({ field }) => (
                        <RadioGroup
                          row
                          value={field.value === null ? "null" : field.value.toString()}
                          onChange={(e) => {
                            const val = e.target.value;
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
                            label={t("All", { ns: ["assetregister"] })}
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
                            label={t("Active", { ns: ["assetregister"] })}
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
                            label={t("Inactive", { ns: ["assetregister"] })}
                          />
                        </RadioGroup>
                      )}
                    />
                  </FormControl>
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