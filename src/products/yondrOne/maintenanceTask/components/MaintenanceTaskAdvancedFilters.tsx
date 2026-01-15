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
import AdvancedFilterHandler from "../handlers/MaintenanceTaskAdvancedFilterHandler";
import { AdvancedFiltersProps } from "../models/MaintenanceTaskInterface";
import CAutocomplete from "../../../../components/formComponents/AutoComplete";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import DescriptionIcon from "@mui/icons-material/Description";
import EditNoteIcon from "@mui/icons-material/EditNote";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { useMaintenanceTaskStyles } from "../MaintenanceTaskStyles";

const AdvancedFilters: React.FC<AdvancedFiltersProps> = ({
  maintenanceAttributes,
  handleDrawerClose,
  defaultValues,
  handleApplyAdvancedFilter,
  handleResetAdvancedFilter,
  setAdvancedFilterValues,
}) => {
  const colors = palette();
  const iconColor = colors.common.orange;
  const { control, errors, isValid, isDirty, register, handleApplyFilter, handleApplyReset } =
    AdvancedFilterHandler({
      defaultValues,
      handleApplyAdvancedFilter,
      handleResetAdvancedFilter,
      setAdvancedFilterValues,
    });

  const classes = useMaintenanceTaskStyles();
  const { t } = useTranslation(["common", "search", "maintenanceTasks"]);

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
              <EditNoteIcon sx={{ color: iconColor }} />
              <Typography sx={{ color: iconColor }}>
                {t("Task Information", { ns: ["maintenanceTasks"] })}
              </Typography>
            </AccordionSummary>

            <AccordionDetails sx={{ backgroundColor: "white" }}>
              <Box>
                {[
                  {
                    name: "maintenancePlan",
                    label: t("MaintenancePlan", { ns: "maintenanceTasks" }),
                    placeholder: t("MaintenancePlanPlaceholder", {
                      ns: "maintenanceTasks",
                    }),
                    maxLength: 100,
                  },
                  {
                    name: "assetType",
                    label: t("AssetType", { ns: "maintenanceTasks" }),
                    placeholder: t("AssetTypePlaceholder", {
                      ns: "maintenanceTasks",
                    }),
                    maxLength: 100,
                  },
                  {
                    name: "name",
                    label: t("taskName", { ns: "maintenanceTasks" }),
                    placeholder: t("namePlaceholder", {
                      ns: "maintenanceTasks",
                    }),
                    maxLength: 50,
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
                      {t(label, { ns: "maintenanceTasks" })}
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
              </Box>
            </AccordionDetails>
          </Accordion>
          
          <Box sx={{ height: "10px" }} />
          
          <Accordion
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
              <DescriptionIcon sx={{ color: iconColor }} />
              <Typography sx={{ color: iconColor }}>
                {t("Task Attributes", { ns: ["maintenanceTasks"] })}
              </Typography>
            </AccordionSummary>
            <AccordionDetails sx={{ backgroundColor: "white" }}>
              <Box>
                {[
                  {
                    name: "frequency",
                    label: t("frequency", { ns: "maintenanceTasks" }),
                    optionName: "frequencies",
                    placeholder: t("frequencyPlaceholder", {
                      ns: "maintenanceTasks",
                    }),
                  },
                  {
                    name: "levelOfRiskId",
                    label: t("LevelOfRisk", { ns: "maintenanceTasks" }),
                    optionName: "levelOfRisk",
                    placeholder: t("LevelOfRiskPlaceholder", {
                      ns: "maintenanceTasks",
                    }),
                  },
                  {
                    name: "statutoryCompliance",
                    label: t("statutoryCompliance", { ns: "maintenanceTasks" }),
                    optionName: "statutoryCompliance",
                    placeholder: t("statutoryCompliancePlaceholder", {
                      ns: "maintenanceTasks",
                    }),
                  },
                  {
                    name: "taskType",
                    label: t("taskType", { ns: "maintenanceTasks" }),
                    optionName: "taskType",
                    placeholder: t("taskTypePlaceholder", {
                      ns: "maintenanceTasks",
                    }),
                  },
                ].map(({ name, label, optionName, placeholder }) => (
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 1.5,
                    }}
                    key={name}
                  >
                    <InputLabel className={classes?.filterLabels}>
                      {t(label, { ns: "maintenanceTasks" })}
                    </InputLabel>
                    <CAutocomplete
                      {...register(name)}
                      name={name}
                      label={label}
                      control={control}
                      placeholder={placeholder}
                      options={maintenanceAttributes?.[optionName] || []}
                      defaultValue={defaultValues?.[name]}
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
            label={t("ClearAll", { ns: "maintenanceTasks" })}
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
            label={t("save&apply", { ns: "maintenanceTasks" })}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default AdvancedFilters;
