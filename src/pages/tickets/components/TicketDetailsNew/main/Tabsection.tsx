import React, { useEffect } from "react";
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Paper,
  Button,
  Tooltip,
} from "@mui/material";
import {
  Info as InfoIcon,
  // CheckCircle as CheckCircleIcon,
  Timeline as TimelineIcon,
  AttachMoney as AttachMoneyIcon,
  Save as SaveIcon,
  Send as SendIcon,
  FormatListNumbered as FormatListNumberedIcon,
  Attachment as AttachmentIcon,
  AccountTree as AccountTreeIcon,
  Link as LinkIcon,
} from "@mui/icons-material";
import Main from "./PendingTab";
// import ResolvedMain from "./ResolvedTab";
import TicketsDetailshandlers from "../../../handlers/TicketsDetailshandlers";
import { useTranslation } from "react-i18next";
import { useThemeContext } from "../../../../../theme/ThemeProvider";
import { palette } from "../../../../../theme/palette";
import Cost from "../../costs/Cost";
import Relations from "../../Relations/Relations";
import ActivityTab from "../../ActivityTab";
import Log from "../../Log";
import TaskAttachments from "../../TaskAttachments";
import TaskAttachmentsTab from "../../TaskAttachmentsTab";
import Links from "../../Links";
import LinksTab from "../../LinksTab";
import { useParams } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { showToast } from "../../../../../components/toast/Toast";
import { setTabValue } from "../../../redux/TicketsRedux";
import { TICKET_STATUS } from "../../../constants/TicketsConstants";

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

interface TabConfig {
  icon: React.ReactElement;
  label: string;
  count: number;
  color: string;
  bgcolor: string;
  disabled?: boolean;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 2.5 }}>{children}</Box>}
    </div>
  );
}

const Tabsection: React.FC<{
  localFormValues: any;
  ticketId: any;
  initialFormData: any;
  formatDate?: any;
  resolvedTask?: any;
}> = ({
  localFormValues,
  ticketId,
  initialFormData,
  formatDate,
  // resolvedTask,
}) => {
  const dispatch = useDispatch();
  const { id } = useParams();
  const colors = palette();
  const { mode } = useThemeContext();
  const buttonTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;

  const cardDatamainState = useSelector(
    (store: any) => store.TicketsState.cardDatamainState
  );

  const workflowTaskData = useSelector(
    (store: any) => store.TicketsState.workflowTaskData
  );
  const { t } = useTranslation(["AllTickets"]);
  const tabValue = useSelector((store: any) => store.TicketsState.tabValue);

  // Check if status is "Resolved" to conditionally hide buttons and set default tab
  const isResolved =
    cardDatamainState?.status === "Resolved" ||
    cardDatamainState?.status === "Deferred" ||
    cardDatamainState?.status === "Cancelled";
  //  for the submit Permissions
  const rolePermissionsArray = cardDatamainState.workflowRolePermissions
    ?.split(",")
    ?.map((role: string) => role.trim())
    .filter((role: string) => role.length > 0);

  const hasSubmitPermission = () => {
    const taskGroupName = handlers.initialFormData?.pendingTask?.taskGroupName;
    if (!taskGroupName) return true;

    return rolePermissionsArray?.includes(taskGroupName);
  };

  const handlers = TicketsDetailshandlers();

  const tabsConfig: TabConfig[] = [
    ...(!isResolved
      ? [
          {
            icon: <InfoIcon />,
            label: "Details",
            count: 1,
            color: "#e65100",
            bgcolor: "#fff3e0",
          },
        ]
      : []),
    // {
    //   icon: <CheckCircleIcon />,
    //   label: "Resolved",
    //   count: 0,
    //   color: "#e65100",
    //   bgcolor: "#e8f5e8",
    // },
    {
      icon: <AccountTreeIcon />,
      label: "Relations",
      count: 0,
      color: "#e65100",
      bgcolor: "#f3e5f5",
      // Disable if resolved
    },
    {
      icon: <AttachMoneyIcon />,
      label: "Costs",
      count: 0,
      color: "#e65100",
      bgcolor: "#f3e5f5",
      // Disable if resolved
    },
    {
      icon: <FormatListNumberedIcon />,
      label: "Logs",
      count: 0,
      color: "#e65100",
      bgcolor: "#e3f2fd",
    },

    {
      icon: <AttachmentIcon />,
      label: "Attachments",
      count: 0,
      color: "#e65100",
      bgcolor: "#f3e5f5",
    },
    {
      icon: <TimelineIcon />,
      label: "Timeline",
      count: 0,
      color: "#e65100",
      bgcolor: "#f3e5f5",
    },
  ];
  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    dispatch(setTabValue(newValue));
  };

  const renderTabContent = (index: number) => {
    if (isResolved) {
      // Resolved state: Pending tab is hidden, all tabs shift up
      switch (index) {
        // case 0:
        //   return (
        //     <ResolvedMain
        //       tabValue={tabValue}
        //       handlers={handlers}
        //       siteTimeZone={siteTimeZone}
        //       resolvedTask={resolvedTask}
        //     />
        //   );
        case 0:
          return (
            <Relations
              ticketId={Number(ticketId)}
              taskId={initialFormData?.pendingTask?.taskId}
            />
          );
        case 1:
          return (
            <Cost
              ticketId={Number(ticketId)}
              taskId={initialFormData?.pendingTask?.taskId}
              formatDate={formatDate}
            />
          );
        case 2:
          return (
            <Log
              FieldName="ticketId"
              id={ticketId}
              initialFormData={initialFormData}
              formatDate={formatDate}
              showNoDataFound={true}
            />
          );
        case 3:
          return (
            <Box>
              {/* Links Section */}
              <Box sx={{ mb: 4 }}>
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}
                >
                  <LinkIcon sx={{ color: "text.primary" }} />
                  <Typography sx={{ fontWeight: "bold", fontSize: "1.1rem" }}>
                    {t("Links", { ns: ["AllTickets"] })}
                  </Typography>
                </Box>
                <LinksTab
                  FieldName="ticketId"
                  id={id}
                  initialFormData={initialFormData}
                  formatDate={formatDate}
                />
              </Box>

              {/* <Divider sx={{ my: 3 }} /> */}

              {/* Attachments Section */}
              <Box>
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}
                >
                  <AttachmentIcon sx={{ color: "text.primary" }} />
                  <Typography sx={{ fontWeight: "bold", fontSize: "1.1rem" }}>
                    {t("Attachments", { ns: ["AllTickets"] })}
                  </Typography>
                </Box>
                <TaskAttachmentsTab
                  ticketId={Number(ticketId)}
                  field="ticket"
                  formatDate={formatDate}
                />
              </Box>
            </Box>
          );
        case 4:
          return (
            <>
              <ActivityTab
                ticketId={Number(ticketId)}
                localFormValues={localFormValues}
                formatDate={formatDate}
                workflowTaskData={workflowTaskData}
              />
            </>
          );
        default:
          return null;
      }
    } else {
      // Not resolved state: Pending tab is shown, use normal indexing
      switch (index) {
        case 0:
          return (
            <Main
              tabValue={tabValue}
              handlers={handlers}
              suggestions={handlers.suggestions}
              onOpenAssetListModal={(assetGroupCode?: string) => {
                handlers.getAssetListData(assetGroupCode);
              }}
              SubmitButton={
                <>
                  {cardDatamainState?.status ===
                  TICKET_STATUS.PENDING_APPROVAL ? null : (
                    <Box
                      sx={{
                        backgroundColor: "white",
                        display: "flex",
                        justifyContent: "flex-end",
                        boxShadow: "none",
                        paddingBottom: "10px",
                      }}
                    >
                      <Box sx={{ display: "flex", gap: 2 }}>
                        <Tooltip
                          title={
                            !hasSubmitPermission()
                              ? t("have_permission_to_save_this_form", {
                                  ns: ["AllTickets"],
                                })
                              : ""
                          }
                          arrow
                        >
                          <span>
                            <Button
                              size="medium"
                              startIcon={
                                !hasSubmitPermission() ? (
                                  <InfoIcon sx={{ fontSize: "16px" }} />
                                ) : (
                                  <SaveIcon />
                                )
                              }
                              onClick={(e: any) => {
                                if (!hasSubmitPermission()) {
                                  showToast(
                                    "You don't have access to submit this form",
                                    "info"
                                  );
                                  return;
                                }
                                handlers.handleSubmit(e, "Save");
                              }}
                              variant="outlined"
                              color="primary"
                              disabled={
                                !hasSubmitPermission() ||
                                (import.meta.env.VITE_APP_NAME ===
                                "ClientPortal"
                                  ? !handlers.TicketSubmittable.canSubmit
                                  : false)
                              }
                              sx={{
                                fontSize: "14px",
                                borderColor: buttonTheme.background,
                                color: buttonTheme.background,
                                borderRadius: "10px",

                                "&:hover": {
                                  borderColor: buttonTheme.background,
                                  backgroundColor: `${buttonTheme.background}1A`,
                                },
                              }}
                            >
                              {t("SaveButton", { ns: ["AllTickets"] })}
                            </Button>
                          </span>
                        </Tooltip>
                        <Tooltip
                          title={
                            !hasSubmitPermission()
                              ? t("have_permission_to_submit_this_form", {
                                  ns: ["AllTickets"],
                                })
                              : ""
                          }
                          arrow
                        >
                          <span>
                            <Button
                              size="medium"
                              startIcon={
                                !hasSubmitPermission() ? (
                                  <InfoIcon sx={{ fontSize: "16px" }} />
                                ) : (
                                  <SendIcon />
                                )
                              }
                              onClick={(e: any) => {
                                if (!hasSubmitPermission()) {
                                  showToast(
                                    "You don't have access to submit this form",
                                    "info"
                                  );
                                  return;
                                }
                                handlers.handleSubmit(e, "Complete");
                              }}
                              variant="contained"
                              color="primary"
                              disabled={
                                !hasSubmitPermission() ||
                                (import.meta.env.VITE_APP_NAME ===
                                "ClientPortal"
                                  ? !handlers.TicketSubmittable.canSubmit
                                  : false)
                              }
                              sx={{
                                backgroundColor: buttonTheme.background,
                                borderRadius: "10px",

                                "&:hover": {
                                  backgroundColor: buttonTheme.background,
                                },
                              }}
                            >
                              {t("SubmitButton", { ns: ["AllTickets"] })}
                            </Button>
                          </span>
                        </Tooltip>
                      </Box>
                    </Box>
                  )}
                </>
              }
            />
          );
        // case 1:
        //   return (
        //     <ResolvedMain
        //       tabValue={tabValue}
        //       handlers={handlers}
        //       siteTimeZone={siteTimeZone}
        //     />
        //   ); // ← ADD SITEZONE
        case 1:
          return (
            <Relations
              ticketId={Number(ticketId)}
              taskId={initialFormData?.pendingTask?.taskId}
            />
          );
        case 2:
          return (
            <Cost
              ticketId={Number(ticketId)}
              taskId={initialFormData?.pendingTask?.taskId}
              formatDate={formatDate}
            />
          );
        case 3:
          return (
            <Log
              FieldName="ticketId"
              id={ticketId}
              initialFormData={initialFormData}
              formatDate={formatDate}
              showNoDataFound={true}
              showTooltip={false}
            />
          );
        case 4:
          return (
            <Box>
              {/* Links Section */}
              <Box sx={{ mb: 4 }}>
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}
                >
                  <LinkIcon sx={{ color: "text.primary" }} />
                  <Typography sx={{ fontWeight: "bold", fontSize: "1.1rem" }}>
                    {t("Links", { ns: ["AllTickets"] })}
                  </Typography>
                </Box>
                <LinksTab
                  FieldName="ticketId"
                  id={id}
                  initialFormData={initialFormData}
                  formatDate={formatDate}
                />
              </Box>

              {/* Attachments Section */}
              <Box>
                <Box
                  sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}
                >
                  <AttachmentIcon sx={{ color: "text.primary" }} />
                  <Typography sx={{ fontWeight: "bold", fontSize: "1.1rem" }}>
                    {t("Attachments", { ns: ["AllTickets"] })}
                  </Typography>
                </Box>
                <TaskAttachmentsTab
                  ticketId={Number(ticketId)}
                  field="ticket"
                  formatDate={formatDate}
                />
              </Box>
            </Box>
          );
        case 5:
          return (
            <>
              <ActivityTab
                ticketId={Number(ticketId)}
                localFormValues={localFormValues}
                formatDate={formatDate}
                workflowTaskData={workflowTaskData}
              />
            </>
          );
        default:
          return null;
      }
    }
  };

  useEffect(() => {
    if (cardDatamainState?.status === "Resolved") {
      dispatch(setTabValue(4));
      // GetWorkFlowTaskById(Number(id)).then((res: any) => {
      //   dispatch(setWorkflowTaskData(res?.data));
      // });
    }
    if (cardDatamainState?.status === "Pending") {
      dispatch(setTabValue(0));
    }
  }, [cardDatamainState?.status]);

  return (
    <Box
      sx={{
        width: "100%",
        bgcolor: "#fff",
        // p: 2,
        pb: 1,
        mb: tabValue === 0 ? "0%" : "6%", // No bottom margin for Details tab
        marginLeft: 0,
        height: tabValue === 0 ? "auto" : "auto", // Auto height for all tabs
      }}
    >
      <Box
        sx={{
          boxShadow: "none",
          border: "1px solid #e0e0e0",
          maxWidth: "100%",
          height: tabValue === 0 ? "auto" : "100vh", // Auto height for Details tab
          display: "flex",
          flexDirection: "column",
          // position: "relative", // Add relative positioning for absolute children
        }}
      >
        {/* Dynamic Tab Section */}
        <Paper
          elevation={2}
          sx={{
            boxShadow: "none",
            flexShrink: 0,
            position: "sticky",
            // top: 0,
            // zIndex: 1000,
            backgroundColor: "white",
            padding: "0px 17px",
          }}
        >
          <Tabs
            value={tabValue}
            onChange={handleTabChange}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              borderBottom: 1,
              borderColor: "divider",
              maxWidth: "100%",
              padding: "0 8px 0 0",
              "& .MuiTab-root": {
                minHeight: 50,
                minWidth: "120px",
                maxWidth: "120px",
                textTransform: "none",
                fontWeight: "bold",
                alignItems: "center",
                // borderRadius: "8px 8px 0 0",
                margin: "0 0px",
                "&.Mui-selected": {
                  backgroundColor: "transparent",
                  borderBottom: "2px solid #e65100",
                },
              },
              "& .MuiTabs-indicator": {
                backgroundColor: "transparent",
                height: 2.5,
                borderRadius: "2px 2px 0 0",
              },
            }}
          >
            {tabsConfig?.map((tab, index) => (
              <Tab
                key={index}
                // icon={tab.icon}
                // iconPosition="start"
                disabled={
                  tab.disabled ||
                  cardDatamainState?.status === "PendingApproval"
                }
                disableRipple={true}
                disableFocusRipple={true}
                disableTouchRipple={true}
                label={
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5,
                      flexWrap: "nowrap",
                    }}
                  >
                    <Typography variant="body2" sx={{ fontSize: "0.875rem" }}>
                      {tab.label}
                    </Typography>
                  </Box>
                }
                sx={{
                  color: tabValue === index ? tab.color : "#666",
                  "&.Mui-selected": {
                    color: tab.color,
                    backgroundColor: "transparent",
                  },
                  "&:hover": {
                    backgroundColor: "transparent",
                  },
                  "&:focus": {
                    backgroundColor: "transparent",
                    outline: "none",
                  },
                  "&:active": {
                    backgroundColor: "transparent",
                  },
                  "& .MuiTouchRipple-root": {
                    display: "none",
                  },
                }}
              />
            ))}
          </Tabs>
        </Paper>

        {/* Dynamic Tab Content - Content-based height */}
        <Box
          sx={{
            flex: 1,
            overflowY: tabValue === 0 ? "visible" : "auto", // Only scroll for non-Details tabs
            overflowX: "hidden",
            paddingBottom: !isResolved && tabValue === 0 ? "80px" : "0px", // Add padding when buttons are visible
            height: tabValue === 0 ? "auto" : "100%", // Auto height for Details tab
          }}
        >
          {tabsConfig?.map((_, index) => (
            <TabPanel key={index} value={tabValue} index={index}>
              {renderTabContent(index)}
            </TabPanel>
          ))}

          {/* Additional sections for Pending tab only - CLEANED VERSION */}
          {!isResolved && tabValue === 0 && (
            <>
              {/* Logs */}

              <Log
                Fromdetails={true}
                FieldName="taskId"
                id={initialFormData?.pendingTask?.taskId}
                initialFormData={initialFormData}
                formatDate={formatDate}
                showTooltip={true}
              />

              {/* Links Section */}

              <Links
                FieldName="taskId"
                id={initialFormData?.pendingTask?.taskId}
                initialFormData={initialFormData}
                formatDate={formatDate}
              />

              {/* Attachments Section */}

              <TaskAttachments
                ticketId={Number(initialFormData?.pendingTask?.taskId)}
                field="task"
                formatDate={formatDate}
              />

              {/* Save and Submit Buttons - Only show for Pending tab */}
            </>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default Tabsection;
