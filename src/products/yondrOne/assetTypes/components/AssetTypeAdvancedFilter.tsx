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
import { palette } from "../../../../theme/palette";
import Button from "../../../../components/formComponents/Button";
import CloseIcon from "@mui/icons-material/Close";
import { useTranslation } from "react-i18next";
import CInput from "../../../../components/formComponents/Input";
import AdvancedFilterAssetTypesHandler from "../handlers/AssetTypeAdvancedFilterHandler";
import CAutocomplete from "../../../../components/formComponents/AutoComplete";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import DatasetIcon from "@mui/icons-material/Dataset";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useAssetTypeStyle } from "../AssetTypeStyles";
import CheckBox from "../../../../components/formComponents/CheckBox";

interface AdvancedFiltersAssetTypesProps {
  handleDrawerClose: () => void;
  defaultValues: any;
  handleApplyAdvancedFilter: (values: any) => void;
  handleResetAdvancedFilter: () => void;
  setAdvancedFilterValues: (values: any) => void;
  handleSaveFilter?: (values: any) => void;
  assetOptions?: any;
  assetTypeDisciplineOptions?: any;
}

const AdvancedFilterAssetTypes: React.FC<AdvancedFiltersAssetTypesProps> = ({
  handleDrawerClose,
  defaultValues,
  assetTypeDisciplineOptions,
  handleApplyAdvancedFilter,
  handleResetAdvancedFilter,
  setAdvancedFilterValues,
  handleSaveFilter,
}) => {
  const colors = palette();
  const iconColor = colors.common.orange;
  const classes = useAssetTypeStyle();
  const {
    control,
    errors,
    isValid,
    isDirty,
    register,
    handleApplyFilter,
    handleApplyReset,
  } = AdvancedFilterAssetTypesHandler({
    defaultValues,
    handleApplyAdvancedFilter,
    setAdvancedFilterValues,
    handleSaveFilter,
  });
  const { t } = useTranslation(["common", "search", "assetTypes"]);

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
                {t("assetInformation", { ns: "assetTypes" })}
              </Typography>
            </AccordionSummary>

            <AccordionDetails sx={{ backgroundColor: "white" }}>
              <Box>
                {[
                  {
                    name: "assetTypeName",
                    label: t("assetType", { ns: "assetTypes" }),
                    placeholder: t("assetTypePlaceholder", {
                      ns: "assetTypes",
                    }),
                    maxLength: 100,
                  },
                  {
                    name: "maintenancePlan",
                    label: t("maintenancePlan", { ns: "assetTypes" }),
                    placeholder: t("maintenancePlanPlaceholder", {
                      ns: "assetTypes",
                    }),
                    maxLength: 100,
                  },
                ].map(({ name, label, placeholder, maxLength }) => (
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 1.5,
                    }}
                    key={name}
                  >
                    <InputLabel className={classes?.filterLabels}>
                      {t(label, { ns: "assetTypes" })}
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
                ))}

                {
                  <Box
                    sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}
                  >
                    <InputLabel className={classes?.filterLabels}>
                      {t("discipline", { ns: "assetTypes" })}
                    </InputLabel>
                    <CAutocomplete
                      {...register("assetTypeDiscipline")}
                      name="assetTypeDiscipline"
                      label={t("discipline", { ns: "assetTypes" })}
                      placeholder={t("assetTypeDisciplinePlaceholder", {
                        ns: "assetTypes",
                      })}
                      control={control}
                      options={assetTypeDisciplineOptions}
                      defaultValue={defaultValues?.assetTypeDiscipline}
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
                }

                {
                  <Box
                    sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}
                  >
                    <InputLabel className={classes?.filterLabels}>
                      {t("businessCritical", { ns: "assetTypes" })}
                    </InputLabel>
                    <Box sx={{ display: "flex", gap: 1 }}>
                      <CheckBox
                        name="critical"
                        control={control}
                        formData={defaultValues}
                        label={t("critical", { ns: "assetTypes" })}
                        labelPlacement="end"
                      />
                      <CheckBox
                        name="nonCritical"
                        control={control}
                        formData={defaultValues}
                        label={t("non-critical", { ns: "assetTypes" })}
                        labelPlacement="end"
                      />
                    </Box>
                  </Box>
                }
              </Box>
            </AccordionDetails>
          </Accordion>
          <Box sx={{ height: "20px" }} />
        </form>
      </Box>

      {/* Grey Footer Section */}
      <Box
        sx={{
          backgroundColor: "#f5f5f5", // Grey background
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
            label={t("clearAll", { ns: "assetTypes" })}
            onClick={() => {
              handleApplyReset();
              handleResetAdvancedFilter();
            }}
          />

          <Button
            variant="contained"
            disabled={!isValid || !isDirty}
            onClick={handleApplyFilter}
            sx={{
              textTransform: "capitalize",
              backgroundColor: colors.common.orange,
              borderRadius: "8px",
              "&:hover": { backgroundColor: colors.buttonStates.active.hover },
            }}
            label={t("applyandsave", { ns: "assetTypes" })}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default AdvancedFilterAssetTypes;
