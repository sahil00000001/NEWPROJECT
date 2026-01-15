import React, { useCallback } from "react";
import { Box, Grid, Typography } from "@mui/material";
import { ExpandMore as ExpandMoreIcon } from "@mui/icons-material";
import { Accordion, AccordionSummary, AccordionDetails } from "@mui/material";
import RenderFormVariables from "../formRender/renderFormVariables";
import { FormData } from "../../../../constants/TicketsConstants";
import { formatDateTime } from "../../../../../../core/utilities/localizationUtils";
import StatusChip from "../../../../../../components/chips/TicketChip";

interface MainProps {
  tabValue?: number;
  handlers: any;
  siteTimeZone?: string;
  resolvedTask?: any;
}

const Main: React.FC<MainProps> = ({
  handlers,
  siteTimeZone,
  resolvedTask,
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
    handlePopulateFields,
    defaultSite,
    suggestions,
    loading,
    fetchSuggestions,
    parseHtmlOptions,
  } = handlers;

  const renderTaskSection = useCallback(
    (taskType: keyof FormData) => {
      if (!resolvedTask) {
        return null;
      }

      const section = resolvedTask;

      // if (!section) {
      //   return null;
      // }
      return (
        <Grid>
          {section?.workFlowTasks &&
            section?.workFlowTasks.length > 0 &&
            [...section.workFlowTasks]
              ?.sort((a: any, b: any) => b.taskId - a.taskId)
              ?.map((task: any, taskIndex: any) => (
                <Grid item xs={12} key={task.taskId}>
                  <Box sx={{ mb: 3, width: "100%" }}>
                    <Accordion
                      defaultExpanded={false}
                      sx={{ background: "#fff" }}
                    >
                      <AccordionSummary
                        expandIcon={<ExpandMoreIcon />}
                        sx={{
                          // p: 3,
                          mb: 1,
                          bgcolor: "#e8f5e8",
                          borderLeft: "4px solid #4caf50",
                          borderRadius: "8px",
                          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                          width: "100%",
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            width: "100%",
                          }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 3,
                            }}
                          >
                            {/* <Box
                              sx={{
                                width: 64,
                                height: 64,
                                borderRadius: "50%",
                                bgcolor: "#4caf50",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                color: "white",
                                fontWeight: "bold",
                                fontSize: "1.75rem",
                                boxShadow: "0 4px 12px rgba(76, 175, 80, 0.3)",
                              }}
                            >
                              2
                            </Box> */}
                            <Box>
                              <Typography
                                variant="h5"
                                sx={{
                                  fontWeight: "bold",
                                  color: "#333",
                                  mb: 0.5,
                                }}
                              >
                                {task.taskName}
                              </Typography>
                              <Typography
                                variant="body1"
                                color="#666"
                                sx={{ fontSize: "0.95rem" }}
                              >
                                {task.taskGroupId}
                              </Typography>
                            </Box>
                          </Box>

                          <Box sx={{ textAlign: "right" }}>
                            <StatusChip
                              status={task.workflowTaskStatus}
                              size="medium"
                            />

                            <Typography
                              variant="body2"
                              color="#666"
                              sx={{ fontSize: "0.875rem" }}
                            >
                              Opened:{" "}
                              {formatDateTime(
                                task.resolvedDate,
                                true,
                                siteTimeZone
                              )}
                            </Typography>
                          </Box>
                        </Box>
                      </AccordionSummary>
                      <AccordionDetails sx={{ background: "#fff" }}>
                        <Box>
                          {task?.workFlowFormVariables?.length === 0 ? (
                            <Box
                              sx={{ display: "flex", justifyContent: "center" }}
                            >
                              <Typography>No form variables found</Typography>
                            </Box>
                          ) : (
                            <RenderFormVariables
                              variables={task.workFlowFormVariables}
                              path={`${taskType}.workFlowTasks[${taskIndex}].workFlowFormVariables`}
                              handlers={{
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
                                handlePopulateFields,
                                defaultSite,
                                suggestions,
                                loading,
                                fetchSuggestions,
                                parseHtmlOptions,
                                siteTimeZone,
                              }}
                              isResolved={true}
                            />
                          )}
                        </Box>
                      </AccordionDetails>
                    </Accordion>
                  </Box>
                </Grid>
              ))}
        </Grid>
      );
    },
    [localFormValues]
  );

  if (!resolvedTask) {
    return (
      <Box sx={{ p: 3, textAlign: "center" }}>
        <Typography variant="h6" color="text.secondary">
          No resolved task data available
        </Typography>
      </Box>
    );
  }

  return <Box>{renderTaskSection("resolvedTask")}</Box>;
};

export default Main;
