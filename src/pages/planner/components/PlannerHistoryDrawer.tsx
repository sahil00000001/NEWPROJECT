import React, { useState } from "react";
import {
  Box,
  Button,
  IconButton,
  Typography,
  styled,
  Chip,
  Accordion,
  AccordionSummary,
  Card,
  AccordionDetails,
  CardContent,
  Grid,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import { palette } from "../../../theme/palette";
import { useDispatch } from "react-redux";
import { setHistoryData } from "../redux/PlannerRedux";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import CommentIcon from "@mui/icons-material/Comment";
import { useTranslation } from "react-i18next";
import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup";
import {
  CANCELLED,
  CONFLICT,
  CRITICAL,
  GENERATED,
  PLANNED,
  UNKNOWN,
} from "../constants/PlannerConstants";

// Styled components
const HeaderBox = styled(Box)(({ theme }) => ({
  position: "sticky",
  top: 0,
  zIndex: 10,
  backgroundColor: "#f9fafb",
  padding: theme.spacing(3),
  borderBottom: "1px solid #e5e7eb",
}));

const ContentBox = styled(Box)(({ theme }) => ({
  flex: 1,
  overflow: "auto",
  padding: theme.spacing(3),
  backgroundColor: "#fff",
}));

const FooterBox = styled(Box)(({ theme }) => ({
  position: "sticky",
  bottom: 0,
  zIndex: 10,
  backgroundColor: "#f9fafb",
  borderTop: "1px solid #e5e7eb",
  padding: theme.spacing(3),
}));

const FrequencyBadge = styled(Box)(({ theme }) => ({
  display: "inline-flex",
  alignItems: "center",
  gap: theme.spacing(1),
  backgroundColor: "#dbeafe",
  color: "#1e40af",
  padding: theme.spacing(0.5, 1.5),
  borderRadius: "9999px",
  fontSize: "0.875rem",
  fontWeight: 500,
}));

const CompactAccordion = styled(Accordion)(() => ({
  boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
  border: "1px solid #fff",
  borderRadius: "8px",
  "&:before": {
    display: "none",
  },
  "&.Mui-expanded": {
    margin: "0 0 8px 0",
  },
}));

const CompactAccordionSummary = styled(AccordionSummary)(() => ({
  backgroundColor: "#f9fafb",
  minHeight: "48px",
  padding: "0 16px",
  "&.Mui-expanded": {
    minHeight: "48px",
  },
  "& .MuiAccordionSummary-content": {
    margin: "8px 0",
    "&.Mui-expanded": {
      margin: "8px 0",
    },
  },
}));

const TaskCard = styled(Card)(() => ({
  boxShadow: "none",
  border: "none",
  borderTop: "2px solid #dfdfdf",
  borderRadius: 0,
  "&:first-of-type": {
    borderTop: "none",
  },
}));
const DateBox = styled(Box)<{ variant: "forecast" | "planned" }>(
  ({ variant }) => ({
    backgroundColor: variant === "forecast" ? "#f0f4ff" : "#fff7ed",
    border: variant === "forecast" ? "1px solid #e0e7ff" : "1px solid #fed7aa",
    borderRadius: "6px",
    padding: "8px",
  })
);

const CommentBox = styled(Box)(() => ({
  borderRadius: "6px",
  padding: "6px 8px",
  fontSize: "0.75rem",
  color: "#6b7280",
  lineHeight: 1.4,
  display: "flex",
  WebkitLineClamp: 2,
  WebkitBoxOrient: "vertical",
  overflow: "hidden",
  maxHeight: "2.5rem",
}));
const StatusChip = styled(Chip)<{ status: string }>(({ status }) => {
  const getStatusColor = () => {
    switch (status) {
      case PLANNED: // Planned
        return {
          bg: "#4EB267",
          color: "white",
          border: " #419756",
        };
      case CONFLICT: // Conflict
        return {
          bg: "#FF4040",
          color: "white",
          border: "#b11111",
        };
      case CANCELLED: // Cancelled
        return {
          bg: "#91989E",
          color: "white",
          border: "#5c5d5e",
        };
      case CRITICAL: // Critical
        return {
          bg: "#fef2f2",
          color: "#b91c1c",
          border: "#fca5a5",
        };
      case GENERATED: // Generated
        return {
          bg: "#71a4f7",
          color: "white",
          border: "#71a4f7",
        };
      default: // Unknown
        return {
          bg: "#f3f4f6",
          color: "#4b5563",
          border: "#d1d5db",
        };
    }
  };

  const { bg, color, border } = getStatusColor();

  return {
    backgroundColor: bg,
    color: color,
    border: `1px solid ${border}`,
    fontWeight: 500,
    fontSize: "0.75rem",
    height: "24px",
    "& .MuiChip-icon": {
      color: color,
      fontSize: "0.875rem",
    },
    "& .MuiChip-label": {
      paddingLeft: "6px",
      paddingRight: "8px",
    },
    "&:hover": {
      backgroundColor: bg,
      opacity: 0.8,
      transform: "scale(1.02)",
      transition: "all 0.2s ease-in-out",
    },
  };
});

// Helper to check if dates are different
const areDatesDifferent = (date1: string, date2: string): boolean => {
  if (!date1 || !date2) return false;
  const d1 = new Date(date1).getTime();
  const d2 = new Date(date2).getTime();
  return d1 !== d2;
};

// Group data by asset name
const groupDataByAsset = (data: any[]) => {
  const grouped = data.reduce((acc, item: any) => {
    const assetName = item.name || "Unknown Asset";
    if (!acc[assetName]) {
      acc[assetName] = [];
    }
    acc[assetName].push(item);
    return acc;
  }, {} as Record<string, any[]>);

  return Object.entries(grouped).map(([assetName, items]: any) => ({
    assetName,
    items,
    count: items.length,
  }));
};

const PlannerHistoryDrawer: React.FC<any> = ({
  onClose,
  historyData,
  // setRecallData,
  onUpdateAll,
  setPossibleUpdates,
  setTaskUpdateList,
  onRevertAll,
  onIndividualRevert,
  formatDate,
}) => {
  const { t } = useTranslation(["planner", "common"]);

  const [expandedGroups, setExpandedGroups] = useState<string[]>([]);
  const [showStackedDatesSyncModal, setShowStackedDatesSyncModal] =
    useState<boolean>(false);
  const colors = palette();
  const dispatch = useDispatch();

  // Format date helper
  const formatDateWithMonthName = (dateString: string): string => {
    if (!dateString) return "N/A";
    return formatDate(dateString, { options: { month: "short" } });
  };

  const handleDeleteIndividualTask = (item: any) => {
    if (onIndividualRevert) {
      onIndividualRevert(item?.id);
    }
  };

  const handleSaveBtnClick = () => {
    for (let task of historyData) {
      if (!task.isSynced) {
        setShowStackedDatesSyncModal(true);
        return;
      }
    }
    saveAllModifiedTasks();
  };

  const saveAllModifiedTasks = () => {
    setShowStackedDatesSyncModal(false);
    onUpdateAll();
    onClose();
  };

  const handleAccordionChange =
    (assetName: string) => (_: React.SyntheticEvent, isExpanded: boolean) => {
      setExpandedGroups((prev: any) =>
        isExpanded
          ? [...prev, assetName]
          : prev.filter((name: any) => name !== assetName)
      );
    };

  const groupedData = groupDataByAsset(historyData);
  return (
    <>
      <Box
        sx={{
          height: "100%",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#fff",
        }}
      >
        {/* Header Section */}
        <HeaderBox>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Typography
              variant="h5"
              component="h2"
              fontWeight={400}
              sx={{ color: colors.common.orange }}
            >
              Modified Planner History
            </Typography>
            <IconButton
              edge="end"
              color="inherit"
              onClick={onClose}
              aria-label="close"
              sx={{
                p: 1,
                backgroundColor: "rgba(0, 0, 0, 0.04)",
                "&:hover": {
                  backgroundColor: "rgba(0, 0, 0, 0.08)",
                },
              }}
            >
              <CloseIcon />
            </IconButton>
          </Box>
        </HeaderBox>

        {/* Content Section */}
        <ContentBox>
          {groupedData?.length > 0 ? (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              {groupedData.map(({ assetName, items, count }) => {
                const isExpanded = expandedGroups.includes(assetName);

                return (
                  <CompactAccordion
                    key={assetName}
                    expanded={isExpanded}
                    onChange={handleAccordionChange(assetName)}
                  >
                    <CompactAccordionSummary expandIcon={<ExpandMoreIcon />}>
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
                            gap: 1.5,
                          }}
                        >
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 500, color: "#1f2937" }}
                          >
                            {assetName}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{ color: "#6b7280" }}
                          >
                            ({count})
                          </Typography>
                        </Box>
                      </Box>
                    </CompactAccordionSummary>

                    <AccordionDetails sx={{ p: 0 }}>
                      {items.map((item: any) => {
                        const startDateChanged = areDatesDifferent(
                          item.forecastStartDate,
                          item.plannedStartDate
                        );
                        const endDateChanged = areDatesDifferent(
                          item.forecastEndDate,
                          item.plannedEndDate
                        );

                        return (
                          <TaskCard key={item.id}>
                            <CardContent
                              sx={{ p: 2, "&:last-child": { pb: 2 } }}
                            >
                              <Box sx={{ position: "relative", pr: 4 }}>
                                {/* Close Button */}
                                <IconButton
                                  onClick={() =>
                                    handleDeleteIndividualTask(item)
                                  }
                                  size="small"
                                  sx={{
                                    color: "black",
                                    position: "absolute",
                                    top: -4,
                                    right: -4,
                                    backgroundColor: "rgba(0, 0, 0, 0.04)",
                                    "&:hover": {
                                      backgroundColor: "rgba(0, 0, 0, 0.08)",
                                    },
                                  }}
                                >
                                  <CloseIcon sx={{ fontSize: 14 }} />
                                </IconButton>

                                {/* Task Header */}
                                <Box sx={{ mb: 1.5 }}>
                                  <Box
                                    sx={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: 1.5,
                                      mb: 1,
                                    }}
                                  >
                                    <StatusChip
                                      status={item?.status}
                                      icon={<CheckCircleIcon />}
                                      label={
                                        item.status ? item.status : UNKNOWN
                                      }
                                      size="small"
                                    />
                                    <FrequencyBadge>
                                      <AccessTimeIcon
                                        sx={{ fontSize: "1rem" }}
                                      />
                                      {item.frequency}
                                    </FrequencyBadge>
                                  </Box>
                                  {item.comment && (
                                    <CommentBox>
                                      <CommentIcon
                                        sx={{
                                          fontSize: 15,
                                          marginRight: "5px",
                                        }}
                                      />{" "}
                                      {item.comment}
                                    </CommentBox>
                                  )}
                                </Box>

                                {/* Date Comparison - Compact */}
                                <Grid container spacing={1.5}>
                                  {/* Forecast */}
                                  <Grid item xs={6}>
                                    <DateBox variant="forecast">
                                      <Typography
                                        variant="caption"
                                        sx={{
                                          color: "#000",
                                          fontWeight: 400,
                                          display: "block",
                                          mb: 0.5,
                                        }}
                                      >
                                        Forecast
                                      </Typography>
                                      <Box
                                        sx={{
                                          display: "flex",
                                          flexDirection: "column",
                                          gap: 0.5,
                                        }}
                                      >
                                        <Box
                                          sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 0.5,
                                          }}
                                        >
                                          <CalendarTodayIcon
                                            sx={{
                                              fontSize: 12,
                                              color: "#000",
                                            }}
                                          />
                                          <Typography
                                            variant="caption"
                                            sx={{
                                              color: "#000",
                                              minWidth: 30,
                                            }}
                                          >
                                            Start:
                                          </Typography>
                                          <Typography
                                            variant="caption"
                                            sx={{ color: "#1f2937" }}
                                          >
                                            {formatDateWithMonthName(
                                              item.forecastStartDate
                                            )}
                                          </Typography>
                                        </Box>
                                        <Box
                                          sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 0.5,
                                          }}
                                        >
                                          <CalendarTodayIcon
                                            sx={{
                                              fontSize: 12,
                                              color: "#000",
                                            }}
                                          />
                                          <Typography
                                            variant="caption"
                                            sx={{
                                              color: "#000",
                                              minWidth: 30,
                                            }}
                                          >
                                            End:
                                          </Typography>
                                          <Typography
                                            variant="caption"
                                            sx={{ color: "#1f2937" }}
                                          >
                                            {formatDateWithMonthName(
                                              item.forecastEndDate
                                            )}
                                          </Typography>
                                        </Box>
                                      </Box>
                                    </DateBox>
                                  </Grid>

                                  {/* Planned */}
                                  <Grid item xs={6}>
                                    <DateBox variant="forecast">
                                      <Typography
                                        variant="caption"
                                        sx={{
                                          color: "#000",
                                          fontWeight: 400,
                                          display: "block",
                                          mb: 0.5,
                                        }}
                                      >
                                        Planned
                                      </Typography>
                                      <Box
                                        sx={{
                                          display: "flex",
                                          flexDirection: "column",
                                          gap: 0.5,
                                        }}
                                      >
                                        <Box
                                          sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 0.5,
                                          }}
                                        >
                                          <CalendarTodayIcon
                                            sx={{
                                              fontSize: 12,
                                              color: "#000",
                                            }}
                                          />
                                          <Typography
                                            variant="caption"
                                            sx={{
                                              color: "#000",
                                              minWidth: 30,
                                            }}
                                          >
                                            Start:
                                          </Typography>
                                          <Typography
                                            variant="caption"
                                            sx={{
                                              color: startDateChanged
                                                ? "#dc2626"
                                                : "#1f2937",
                                            }}
                                          >
                                            {formatDateWithMonthName(
                                              item.plannedStartDate
                                            )}
                                          </Typography>
                                        </Box>
                                        <Box
                                          sx={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 0.5,
                                          }}
                                        >
                                          <CalendarTodayIcon
                                            sx={{
                                              fontSize: 12,
                                              color: "#000",
                                            }}
                                          />
                                          <Typography
                                            variant="caption"
                                            sx={{
                                              color: "#000",
                                              minWidth: 30,
                                            }}
                                          >
                                            End:
                                          </Typography>
                                          <Typography
                                            variant="caption"
                                            sx={{
                                              color: endDateChanged
                                                ? "#dc2626"
                                                : "#1f2937",
                                            }}
                                          >
                                            {formatDateWithMonthName(
                                              item.plannedEndDate
                                            )}
                                          </Typography>
                                        </Box>
                                      </Box>
                                    </DateBox>
                                  </Grid>
                                </Grid>
                              </Box>
                            </CardContent>
                          </TaskCard>
                        );
                      })}
                    </AccordionDetails>
                  </CompactAccordion>
                );
              })}
            </Box>
          ) : (
            <Box sx={{ p: 6, textAlign: "center" }}>
              <Typography color="text.secondary" variant="h6">
                No modified tasks found.
              </Typography>
            </Box>
          )}
        </ContentBox>

        {/* Footer Section */}
        <FooterBox>
          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 2,
            }}
          >
            <Button
              variant="outlined"
              onClick={() => {
                onRevertAll();
                setPossibleUpdates([]);
                setTaskUpdateList((prev: any) => ({
                  ...prev,
                  details: [],
                }));
                dispatch(setHistoryData([]));
                // setRecallData((prev: any) => !prev);
                onClose();
              }}
              sx={{
                px: 3,
                py: 1,
                fontSize: "0.875rem",
                fontWeight: 500,
                textTransform: "none",
                borderColor: "#d1d5db",
                color: "#374151",
                backgroundColor: "transparent",
                "&:hover": {
                  backgroundColor: "#f9fafb",
                  borderColor: "#d1d5db",
                },
              }}
              disabled={historyData?.length === 0}
            >
              Discard Changes
            </Button>
            <Button
              variant="contained"
              onClick={handleSaveBtnClick}
              sx={{
                px: 3,
                py: 1,
                fontSize: "0.875rem",
                fontWeight: 500,
                textTransform: "none",
                backgroundColor: colors.common.orange,
                color: "white",
                "&:hover": {
                  backgroundColor: colors.orange.main,
                },
              }}
              disabled={historyData?.length === 0}
            >
              Save Changes
            </Button>
          </Box>
        </FooterBox>
      </Box>
      <DeleteConfirmationPopup
        open={showStackedDatesSyncModal}
        dialogCancelContent={{
          title: t("confirmation", { ns: ["planner"] }),
          content: t("datesNotSynced", {
            ns: ["planner"],
          }),
          cancel: t("cancelOk", { ns: ["common"] }),
          ok: t("no", { ns: ["common"] }),
        }}
        handleCancel={() => {
          setShowStackedDatesSyncModal(false);
          onClose();
        }}
        handleClose={saveAllModifiedTasks}
        variant={"plannerSyncDates"}
        isWarning={true}
      />
    </>
  );
};

export default PlannerHistoryDrawer;
