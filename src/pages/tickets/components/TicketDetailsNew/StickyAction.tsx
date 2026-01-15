import React from "react";
import { Box, IconButton, Paper, Divider } from "@mui/material";

import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import { useSelector } from "react-redux";
import {
  FormData,
  TICKET_VARIABLES,
  TICKET_STATUS,
} from "../../constants/TicketsConstants";

import PersonAddAlt1OutlinedIcon from "@mui/icons-material/PersonAddAlt1Outlined";
import AddLinkOutlinedIcon from "@mui/icons-material/AddLinkOutlined";
import FormatListNumberedIcon from "@mui/icons-material/FormatListNumbered";
// import SportsEsportsIcon from "@mui/icons-material/SportsEsports";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import SchemaOutlinedIcon from "@mui/icons-material/SchemaOutlined";
// import ListAltIcon from "@mui/icons-material/ListAlt";
import DatasetIcon from "@mui/icons-material/Dataset";
import ListAltIcon from "@mui/icons-material/ListAlt";
import CustomTooltip from "../../../../components/Tooltip/portalTooltip";
import { useTranslation } from "react-i18next";
const StickyAction = ({
  handleTaskAttachmentModal,
  handleOpenAddLogsModal,
  handleOpenAddLinksModal,
  handleOpenWorkflowModal,
  handleOpenPlannerTaskModal,
  cardDatamain,
  getUsersList,
  selectedUser,
  handleOpenAssetsModal,
  getTaskList,
  workflowName,
}: // handleOpenAssetListModal,
// setSelectedUser,
// userList,
{
  handleTaskAttachmentModal: () => void;
  handleOpenAddLogsModal: () => void;
  handleOpenAddLinksModal: () => void;
  handleOpenWorkflowModal: () => void;
  handleOpenTaskListModal: () => void;
  handleOpenPlannerTaskModal: () => void;
  getUsersList: (groupName: string, user: string) => void;
  selectedUser: string;
  handleOpenAssetListModal: () => void;
  handleOpenAssetsModal: any;
  getTaskList: () => void;
  workflowName?: string;
  cardDatamain: any;
}) => {
  const { t } = useTranslation(["AllTickets", "common"]);
  const initialValue = useSelector((store: any) => store.TicketsState);
  const initialFormData: FormData = initialValue?.FormData;
  const assignee = useSelector((store: any) => store.TicketsState.assignee);

  const cardDatamainState = useSelector(
    (store: any) => store.TicketsState.cardDatamainState
  );
  // Check if status is "Resolved" to conditionally hide buttons and set default tab
  const isResolved =
    cardDatamainState?.status === "Resolved" ||
    cardDatamainState?.status === "Deferred" ||
    cardDatamainState?.status === "Cancelled" ||
    cardDatamainState?.status === TICKET_STATUS.PENDING_APPROVAL;

  // Only show Task List button for Planned Maintenance workflow
  const isPlannedMaintenance = workflowName === "Planned Maintenance";
  const stickyIcons = [
    {
      icon: <SchemaOutlinedIcon />,
      tooltip: "WorkFlow",
      color: "#1976d2",
      backgroundColor: "#e3f2fd",
      onClick: handleOpenWorkflowModal,
      disabled: false,
    },
    {
      icon: <DescriptionOutlinedIcon />,
      tooltip: "Add Logs",
      color: "#1976d2",
      backgroundColor: "#e3f2fd",
      onClick: handleOpenAddLogsModal,
      disabled: isResolved,
    },

    {
      icon: <AttachFileIcon />,
      tooltip: "Add Attachments",
      color: "#1976d2",
      backgroundColor: "#e3f2fd",
      onClick: handleTaskAttachmentModal,
      disabled: isResolved,
    },
    {
      icon: <AddLinkOutlinedIcon />,
      tooltip: "Add Link",
      color: "#1976d2",
      backgroundColor: "#e3f2fd",
      onClick: handleOpenAddLinksModal,
      disabled: isResolved,
    },
    {
      icon: <PersonAddAlt1OutlinedIcon />,
      tooltip: "Assign User",
      color: "#1976d2",
      backgroundColor: "#e3f2fd",
      onClick: () => {
        if (assignee !== "") {
          getUsersList(
            initialFormData?.pendingTask?.taskGroupName || "",
            selectedUser
          );
        } else {
          getUsersList(
            initialFormData?.pendingTask?.taskGroupName || "",
            assignee || ""
          );
        }
      },
      disabled: isResolved,
    },
    cardDatamain?.workflowName === TICKET_VARIABLES.AssetApproval && {
      icon: <DatasetIcon />,
      tooltip: "Asset",
      color: "#1976d2",
      backgroundColor: "#e3f2fd",
      onClick: handleOpenAssetsModal,
    },
    isPlannedMaintenance && {
      icon: <ListAltIcon />,
      tooltip: "Task List",
      color: "#1976d2",
      backgroundColor: "#e3f2fd",
      onClick: () => {
        getTaskList();
      },
      disabled: false,
    },
    cardDatamain?.workflowName === TICKET_VARIABLES.PlannerApproval
      && {
          icon: <FormatListNumberedIcon />,
          tooltip: t("taskChanges", { ns: ["AllTickets"] }),
          color: "#1976d2",
          backgroundColor: "#e3f2fd",
          onClick: handleOpenPlannerTaskModal,
        }
    ,
    // selectedAssetvalue?.selectedAsset && {
    //   icon: <ListAltIcon />,
    //   tooltip: "Asset List",
    //   color: "#1976d2",
    //   backgroundColor: "#e3f2fd",
    //   onClick: handleOpenAssetListModal,
    //   disabled: isResolved,
    // },
    // {
    //   icon: <ExtensionIcon />,
    //   tooltip: "Extensions",
    //   color: "#666666",
    //   backgroundColor: "#f5f5f5",
    //   onClick: () => console.log("Information"),
    // },
  ];

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "row", sm: "row", md: "column" },
        gap: { xs: 0.5, sm: 1, md: 1 },
        width: "100%",
        // height: { xs: "auto", sm: "auto", md: "100vh" },
        justifyContent: { xs: "space-around", sm: "center", md: "flex-start" },
        alignItems: { xs: "center", sm: "center", md: "stretch" },
        marginBottom: { xs: 2, sm: 2, md: 0 },
      }}
    >
      <Paper
        elevation={3}
        sx={{
          width: "100%",
          display: "flex",
          flexDirection: { xs: "row", sm: "row", md: "column" },
          padding: { xs: 0, sm: 0.5, md: 1 },
          borderRadius: { xs: 0, sm: 1, md: 0 },
          backgroundColor: "white",
          boxShadow: { xs: "none", sm: "none", md: "none" },
          borderLeft: { xs: "none", sm: "none", md: "1px solid #e0e0e0" },
          justifyContent: {
            xs: "space-around",
            sm: "center",
            md: "flex-start",
          },
          alignItems: "center",
          gap: { xs: 0, sm: 0.5, md: 0 },
        }}
      >
        {stickyIcons?.map(
          (item, index) =>
            item && (
              <React.Fragment key={index}>
                <CustomTooltip
                  value={item?.tooltip || ""}
                  alwaysShow
                  isText={false}
                  position="left"
                >
                  <IconButton
                    size="small"
                    sx={{
                      width: { xs: 35, sm: 30, md: 30 },
                      height: { xs: 35, sm: 30, md: 30 },
                      margin: { xs: 0.25, sm: 0.5, md: 1 },
                      borderRadius: 1,
                      color: item.color as string,
                      backgroundColor: {
                        xs: "transparent",
                        sm: "transparent",
                        md: "transparent",
                      },
                      "&:hover": {
                        backgroundColor: item.backgroundColor ?? "transparent",
                        opacity: 0.8,
                        transform: "scale(1.05)",
                        boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
                      },
                      transition: "all 0.2s ease-in-out",
                      minWidth: { xs: "auto", sm: "auto", md: 40 },
                    }}
                    onClick={item.onClick}
                    disabled={item.disabled}
                  >
                    {item.icon}
                  </IconButton>
                </CustomTooltip>
                {/* Add divider after each icon except the last one */}
                {index < stickyIcons.filter(Boolean).length - 1 && (
                  <Divider
                    orientation="horizontal"
                    sx={{
                      display: { xs: "none", sm: "none", md: "block" },
                      width: "60%",
                      margin: "1px auto",
                      backgroundColor: "#e0e0e0",
                    }}
                  />
                )}
              </React.Fragment>
            )
        )}
      </Paper>
    </Box>
  );
};

export default StickyAction;
