import React from "react";
import {
  Box,
  IconButton,
  Typography,
  Accordion,
  AccordionDetails,
  AccordionSummary,
  InputLabel,
} from "@mui/material";
import { palette } from "../../../../theme/palette";
import Button from "../../../../components/formComponents/Button";
import CloseIcon from "@mui/icons-material/Close";
import { useTranslation } from "react-i18next";
import CInput from "../../../../components/formComponents/Input";
import { AdvancedFiltersProps } from "../model/FormInterface";
import AssetGroupsAdvancedFilterHandler from "../handlers/AssetGroupsAdvancedFilter";
import PeopleAltIcon from "@mui/icons-material/PeopleAlt";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useAssetGroupsStyles } from "../AssetGroupsStyles";

const AdvancedFilters: React.FC<AdvancedFiltersProps> = ({
  handleDrawerClose,
  defaultValues,
  handleApplyAdvancedFilter,
  handleResetAdvancedFilter,
  setAdvancedFilterValues,
}) => {
  const colors = palette();
  const iconColor = colors.common.orange;
  const classes = useAssetGroupsStyles();
  const {
    control,
    errors,
    isValid,
    isDirty,
    handleApplyFilter,
    handleApplyReset,
  } = AssetGroupsAdvancedFilterHandler({
    defaultValues,
    handleApplyAdvancedFilter,
    handleResetAdvancedFilter,
    setAdvancedFilterValues,
  });
  const { t } = useTranslation(["common", "search", "assetGroups"]);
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
              {t("filter", { ns: "assetGroups" })}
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
              <PeopleAltIcon sx={{ color: iconColor }} />
              <Typography sx={{ color: iconColor }}>
                {t("Asset Group Filters", {ns: ["assetGroups"]})}
              </Typography>
            </AccordionSummary>

            <AccordionDetails sx={{ backgroundColor: "white" }}>
              <Box>
                {[
                  {
                    name: "groupName",
                    label: t("groupName", { ns: "assetGroups" }),
                    placeholder: t("assetGroupPlaceholder", {
                      ns: "assetGroups",
                    }),
                    maxLength: 100,
                  },
                  {
                    name: "assetType",
                    label: t("assetType", { ns: "assetGroups" }),
                    placeholder: t("EnterAssetType", {
                      ns: "assetGroups",
                    }),
                    maxLength: 100,
                  },
                  {
                    name: "maintenancePlan",
                    label: t("maintenancePlan", { ns: "assetGroups" }),
                    placeholder: t("maintenancePlanPlaceholder", {
                      ns: "assetGroups",
                    }),
                    maxLength: 100,
                  },
                  {
                    name: "location",
                    label: t("location", { ns: "assetGroups" }),
                    placeholder: t("locationplaceholder", {
                      ns: "assetGroups",
                    }),
                    maxLength: 100,
                  },
                  {
                    name: "assetName",
                    label: t("assetName", { ns: "assetGroups" }),
                    placeholder: t("assetNameplaceholder", {
                      ns: "assetGroups",
                    }),
                    maxLength: 20,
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
                      {t(name, { ns: "assetGroups" })}
                    </InputLabel>
                    <CInput
                      name={name}
                      placeholder={placeholder}
                      control={control}
                      formData={defaultValues}
                      errors={errors}
                      backGroundColor={colors.common.white}
                      label={label}
                      maxLength={maxLength}
                      size="small"
                      height="43px"
                      hideLabel={true}
                      customSX={{
                        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                          borderColor: colors.common.orange,
                        },
                      }}
                    />
                  </Box>
                ))}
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
              borderRadius: "8px",
              color: colors.grey[600],
              textTransform: "capitalize",
              borderColor: colors.grey[600],
            }}
            label={t("ClearAll", { ns: "assetGroups" })}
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
            label={t("apply", { ns: "assetGroups" })}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default AdvancedFilters;
