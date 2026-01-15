import React from "react";
import { Box, Typography, Button, Popover, Grid, Divider } from "@mui/material";
import {
  CheckCircle as CheckCircleIcon,
  PlayCircle as PlayCircleIcon,
  AccessTime as ClockIcon,
  ChevronLeft as ChevronLeftIcon,
  ArrowForward as _ArrowForwardIcon,
  Person as PersonIcon,
  Event as CalendarIcon,
} from "@mui/icons-material";
import ProcessFlowhandlers from "../handlers/ProcessFlowhandlers";
import { useTranslation } from "react-i18next";
import { FormattedDateTimeGrid } from "../../../components/DateDropDown/DateDropDown";
import CloseIcon from "@mui/icons-material/Close";

interface ProcessFlowProps {
  currentStep: number;

  ticket: any;
  FlowItems: any;
  isExpanded: any;
  siteTimeZone?: string;
}

const StatusIcon = ({ status }: { status: string }) => {
  switch (status) {
    case "Resolved":
      return (
        <CheckCircleIcon
          sx={{ fontSize: 20, color: "green" }}
          color="success"
        />
      );
    case "inprogress":
      return (
        <PlayCircleIcon
          sx={{ fontSize: 20, color: "black " }}
          color="primary"
        />
      );
    case "pending":
      return (
        <ClockIcon sx={{ fontSize: 20, color: "#f57c00" }} color="warning" />
      );
    case "Cancelled":
      return (
        <CloseIcon sx={{ fontSize: 20, color: "#d50000" }} color="warning" />
      );
    default:
      return (
        <ClockIcon sx={{ fontSize: 20, color: "#f57c00 " }} color="disabled" />
      );
  }
};
const SteperTag = ({ text, status, popoverFunction }: any) => {
  return (
    <Box
      onClick={(e) => {
        popoverFunction(e);
      }}
      sx={{
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        backgroundColor:
          status === "Resolved"
            ? "#81c784"
            : status === "Cancelled"
            ? "#42a5f5"
            : status === "inprogress"
            ? "blue"
            : "#ffcc80",
        border: `1px solid ${
          status === "Resolved"
            ? "#81c784"
            : status === "Cancelled"
            ? "#42a5f5"
            : status === "inprogress"
            ? "blue"
            : "#ffcc80"
        }`,
        padding: "12px 20px",
        position: "relative",
        minWidth: "200px",
        maxWidth: "250px",
        fontWeight: "bold",
        color: status === "Cancelled" ? "white" : "black",
        clipPath: "polygon(0 0, 95% 0, 100% 50%, 95% 100%, 0 100%, 5% 50%)",
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
      }}
    >
      <StatusIcon status={status} />

      <Typography
        variant="body1"
        sx={{
          marginLeft: "8px",
          overflow: "hidden",
          whiteSpace: "nowrap",
          textOverflow: "ellipsis",
          maxWidth: "100%",
          color: status === "Cancelled" ? "white" : "inherit",
        }}
        title={text}
      >
        {text}
      </Typography>
    </Box>
  );
};

const ProcessFlow: React.FC<ProcessFlowProps> = ({
  currentStep = 1,
  ticket,
  FlowItems,
  isExpanded,
  siteTimeZone,
}) => {
  const { anchorEl, selectedNode, setSelectedNode, setAnchorEl } =
    ProcessFlowhandlers();

  const { t } = useTranslation(["AllTickets", "common"]);

  const handlePopoverOpen = (
    event: React.MouseEvent<HTMLElement>,
    node: Node
  ) => {
    setAnchorEl(event.currentTarget);
    setSelectedNode(node);
  };

  const handlePopoverClose = () => {
    setAnchorEl(null);
    setSelectedNode(null);
  };

  const nodes: any[] = [ticket];
  const safeCurrentStep = Math.min(Math.max(1, currentStep), nodes.length);
  const currentNode = nodes[safeCurrentStep - 1];

  return (
    <Box>
      {!isExpanded ? (
        <Box
          sx={{
            padding: 1,
          }}
        >
          <Box
            sx={{
              p: 1,
              borderLeft: 4,
              borderColor: `${
                currentNode?.status === "Resolved" ? "green" : "primary.main"
              }`,
              bgcolor: "grey.50",
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                mb: 3,
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <StatusIcon status={currentNode?.status} />
                <Typography variant="h6">{currentNode?.title}</Typography>
              </Box>

              <Button
                startIcon={<ChevronLeftIcon />}
                variant="outlined"
                size="small"
              >
                {t("Show-History", { ns: ["AllTickets"] })}{" "}
              </Button>
            </Box>

            {/* Current Step Details */}
            <Grid container spacing={3}>
              <Grid item xs={6}>
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <Box
                    sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}
                  >
                    <PersonIcon
                      sx={{ color: "text.secondary", fontSize: 20 }}
                    />
                    <Box>
                      <Typography variant="subtitle2">
                        {t("Assignee", { ns: ["AllTickets"] })}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {currentNode?.assignee || "-"}
                      </Typography>
                    </Box>
                  </Box>
                  <Box
                    sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}
                  >
                    <CalendarIcon
                      sx={{ color: "text.secondary", fontSize: 20 }}
                    />
                    <Box>
                      <Typography variant="subtitle2">
                        {" "}
                        {t("Timeline", { ns: ["AllTickets"] })}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {t("StartDate", { ns: ["AllTickets"] })}:
                        <FormattedDateTimeGrid
                          date={currentNode?.createdDate}
                          showTime={true}
                          siteTimeZone={siteTimeZone}
                        />
                        <br />
                        {t("EndDate", { ns: ["AllTickets"] })}:
                        <FormattedDateTimeGrid
                          date={currentNode?.createdOn}
                          showTime={true}
                          siteTimeZone={siteTimeZone}
                        />
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              </Grid>
              <Grid item xs={6}>
                <Box
                  sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}
                >
                  <Box>
                    <Typography variant="subtitle2">
                      {" "}
                      {t("Description", { ns: ["AllTickets"] })}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {currentNode?.description || "-"}
                    </Typography>
                  </Box>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </Box>
      ) : (
        <Box sx={{ p: 1 }}>
          <Box
            sx={{
              display: "flex",
              overflowX: "auto",
              overflowY: "hidden",
              width: "100%",
              scrollbarWidth: "none",
              msOverflowStyle: "none",
              "&::-webkit-scrollbar": {
                display: "none",
              },
            }}
          >
            <Box
              sx={{
                display: "flex",
                py: 2,
                ml: 8,
                minWidth: "max-content",
              }}
            >
              {FlowItems.slice()
                .reverse()
                .map((node: any, index: number) => (
                  <SteperTag
                    key={index}
                    text={node?.taskName}
                    status={node?.status}
                    popoverFunction={(e: React.MouseEvent<HTMLElement>) =>
                      handlePopoverOpen(e, node)
                    }
                  />
                ))}
            </Box>
          </Box>

          <Popover
            open={Boolean(anchorEl)}
            anchorEl={anchorEl}
            onClose={handlePopoverClose}
            anchorOrigin={{
              vertical: "bottom",
              horizontal: "center",
            }}
            transformOrigin={{
              vertical: "top",
              horizontal: "center",
            }}
            elevation={3}
          >
            <Box sx={{ p: 2, width: 280 }}>
              <Typography variant="subtitle1" gutterBottom>
                {selectedNode?.taskName}
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  mb: 1.5,
                }}
              >
                <PersonIcon fontSize="small" sx={{ color: "text.secondary" }} />
                <Typography variant="body2">
                  {selectedNode?.assignee || "-"}
                </Typography>
              </Box>
              {selectedNode?.open && (
                <Box>
                  <Divider sx={{ my: 1.5 }} />

                  <Typography variant="body2" color="text.secondary">
                    {t("StartDate", { ns: ["AllTickets"] })}:
                    <FormattedDateTimeGrid
                      date={selectedNode.open}
                      showTime={true}
                      siteTimeZone={siteTimeZone}
                    />
                    {selectedNode.resolved && (
                      <>
                        <br />
                        {t("EndDate", { ns: ["AllTickets"] })}:
                        <FormattedDateTimeGrid
                          date={selectedNode.resolved}
                          showTime={true}
                          siteTimeZone={siteTimeZone}
                        />
                      </>
                    )}
                  </Typography>
                </Box>
              )}
            </Box>
          </Popover>
        </Box>
      )}
    </Box>
  );
};

export default ProcessFlow;
