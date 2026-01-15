import React, { useCallback } from "react";
import { Box, Grid, Paper, Typography } from "@mui/material";

import RenderFormVariables from "../formRender/renderFormVariables";
import { FormData } from "../../../../constants/TicketsConstants";

interface MainProps {
  tabValue?: number;
  handlers: any; // Add handlers prop
  suggestions: any;
  SubmitButton?: React.ReactNode;
  onOpenAssetListModal?: () => void;
}

const Main: React.FC<MainProps> = ({
  handlers,
  suggestions,
  SubmitButton,
  onOpenAssetListModal,
}) => {
  const {
    localFormValues,
    parseVariableInfo,
    checkConditionalRequired,
    checkVisibility,
    isValidJSON,
    CurrentDateANDTime,
    parseFormConfig,
    getDateRestrictions,
    isNumberField,
    getMinValue,
    getMaxValue,
    cardDatamain,
    errors,
    handleLocalFieldChange,
    getAssetListData,
    handlePopulateFields,
    defaultSite,
    // suggestions,
    loading,
    fetchSuggestions,
    parseHtmlOptions,
  } = handlers;

  const renderTaskSection = useCallback(
    (taskType: keyof FormData) => {
      if (!localFormValues) {
        return null;
      }

      const section = localFormValues[taskType];

      if (!section) {
        return null;
      }

      return (
        <Grid>
          {section?.workFlowFormVariables &&
            section?.workFlowFormVariables.length > 0 && (
              <Grid item xs={12}>
                <Box sx={{ mb: 2 }}>
                  <Paper
                    elevation={2}
                    sx={{
                      boxShadow: "none",
                    }}
                  >
                    <RenderFormVariables
                      variables={section.workFlowFormVariables}
                      path={`${taskType}.workFlowFormVariables`}
                      handlers={{
                        localFormValues,
                        parseVariableInfo,
                        checkConditionalRequired,
                        checkVisibility,
                        isValidJSON,
                        CurrentDateANDTime,
                        parseFormConfig,
                        getDateRestrictions,
                        getAssetListData,
                        isNumberField,
                        getMinValue,
                        getMaxValue,
                        cardDatamain,
                        errors,
                        handleLocalFieldChange,
                        handlePopulateFields,
                        defaultSite,
                        suggestions,
                        loading,
                        fetchSuggestions,
                        parseHtmlOptions,
                      }}
                      onOpenAssetListModal={onOpenAssetListModal}
                    />
                  </Paper>
                </Box>
              </Grid>
            )}
        </Grid>
      );
    },
    [localFormValues, suggestions, loading, fetchSuggestions]
  );

  if (!localFormValues?.pendingTask) {
    return (
      <Box sx={{ p: 3, textAlign: "center" }}>
        <Typography variant="h6" color="text.secondary">
          No pending task data available
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 0 }}>
      {renderTaskSection("pendingTask")}
      {SubmitButton}
    </Box>
  );
};

export default Main;
