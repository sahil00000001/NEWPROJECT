import {
  ChevronRight,
  ChevronLeft,
  Paperclip,
  Users,
  Plus,
} from "lucide-react";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import duration from "dayjs/plugin/duration";
import {
  Box,
  CardContent,
  Typography,
  Button,
  Chip,
  Collapse,
  Stack,
} from "@mui/material";
import SideBarHandler from "../../handlers/ticketDetailsNewHandler/SideBarHandler";
import InsertDriveFileIcon from "@mui/icons-material/InsertDriveFile";
import { useSelector } from "react-redux";

dayjs.extend(utc);
dayjs.extend(duration);

const Sidebar = ({
  handleOpenAddLogsModal,
  handleTaskAttachmentModal,
  getUsersList,
  selectedUser,
  handleOpenAddLinksModal,
  riskTypevalue,
}: any) => {
  const {
    calculateTimeDifference,
    StyledSidebar,
    PriorityCard,
    AssignmentCard,
    TimeCard,
    ActionsCard,
    sidebarCollapsed,
    setSidebarCollapsed,
    initialFormData,
  } = SideBarHandler();
  const cardDatamainState = useSelector(
    (store: any) => store.TicketsState.cardDatamainState
  );

  const assignee = useSelector((store: any) => store.TicketsState.assignee);

  return (
    <StyledSidebar collapsed={sidebarCollapsed}>
      <Box sx={{ mb: 2, width: "100%" }}>
        <Button
          onClick={() => {
            setSidebarCollapsed(!sidebarCollapsed); // 1st event
            sessionStorage.setItem(
              "sidebarCollapsed",
              JSON.stringify(sidebarCollapsed)
            ); // 2nd event
          }}
          variant="text"
          fullWidth
          sx={{
            justifyContent: sidebarCollapsed ? "center" : "space-between",
            textTransform: "none",
            color: "text.primary",
            minHeight: "40px",
            borderRadius: "8px",
            "&:hover": {
              backgroundColor: "action.hover",
            },
          }}
        >
          {!sidebarCollapsed && (
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Quick Info
            </Typography>
          )}
          {sidebarCollapsed ? (
            <ChevronLeft size={20} />
          ) : (
            <ChevronRight size={20} />
          )}
        </Button>
      </Box>

      <Collapse in={!sidebarCollapsed}>
        <Stack spacing={2}>
          {/* Priority Card */}
          <PriorityCard>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                Priority Level
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: "warning.main",
                  fontWeight: 600,
                  fontSize: "0.875rem",
                }}
              >
                {cardDatamainState?.riskLevel || riskTypevalue || "-"}
              </Typography>
            </CardContent>
          </PriorityCard>
          {/* Quick Actions Card */}

          {cardDatamainState?.status === "Resolved" ? null : (
            <ActionsCard>
              <CardContent sx={{ p: 2 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                  Quick Actions
                </Typography>
                <Stack spacing={1}>
                  <Button
                    onClick={handleOpenAddLogsModal}
                    variant="outlined"
                    startIcon={<Plus size={16} />}
                    fullWidth
                    sx={{
                      justifyContent: "flex-start",
                      textTransform: "none",
                      whiteSpace: "nowrap",
                      borderColor: "primary.main",
                      color: "primary.main",
                      backgroundColor: "primary.50",
                      "&:hover": {
                        backgroundColor: "primary.100",
                        borderColor: "primary.main",
                      },
                    }}
                  >
                    Add Log
                  </Button>
                  <Button
                    onClick={handleTaskAttachmentModal}
                    variant="outlined"
                    startIcon={<InsertDriveFileIcon sx={{ fontSize: 16 }} />}
                    fullWidth
                    sx={{
                      whiteSpace: "nowrap",
                      justifyContent: "flex-start",
                      textTransform: "none",
                      borderColor: "grey.400",
                      color: "text.secondary",
                      "&:hover": {
                        backgroundColor: "grey.100",
                      },
                    }}
                  >
                    Add Attachment
                  </Button>
                  <Button
                    onClick={handleOpenAddLinksModal}
                    variant="outlined"
                    startIcon={<Paperclip size={16} />}
                    fullWidth
                    sx={{
                      whiteSpace: "nowrap",
                      justifyContent: "flex-start",
                      textTransform: "none",
                      borderColor: "grey.400",
                      color: "text.secondary",
                      "&:hover": {
                        backgroundColor: "grey.100",
                      },
                    }}
                  >
                    Add Link
                  </Button>
                  <Button
                    onClick={() => {
                      if (assignee !== "") {
                        getUsersList(
                          initialFormData?.pendingTask?.taskGroupName,
                          selectedUser
                        );
                      } else {
                        getUsersList(
                          initialFormData?.pendingTask?.taskGroupName,
                          assignee
                        );
                      }
                    }}
                    variant="outlined"
                    startIcon={<Users size={16} />}
                    fullWidth
                    sx={{
                      whiteSpace: "nowrap",
                      justifyContent: "flex-start",
                      textTransform: "none",
                      borderColor: "secondary.main",
                      color: "secondary.main",
                      backgroundColor: "secondary.50",
                      "&:hover": {
                        backgroundColor: "secondary.100",
                        borderColor: "secondary.main",
                      },
                    }}
                  >
                    Assign User
                  </Button>
                </Stack>
              </CardContent>
            </ActionsCard>
          )}
          {/* Assignment Card */}
          <AssignmentCard>
            <CardContent sx={{ p: 2 }}>
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 600, mb: 1 }}
              >
                Assignment
              </Typography>
              <Stack spacing={1}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    Assignee
                  </Typography>
                  {selectedUser === "" ? (
                    <Chip
                      label={selectedUser || "Unassigned"}
                      size="small"
                      color="warning"
                      variant="outlined"
                    />
                  ) : (
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {assignee || "Unassigned"}
                    </Typography>
                  )}
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Owner Group
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {initialFormData?.pendingTask?.taskGroupName || "No Owner"}
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </AssignmentCard>

          {/* Time Tracking Card */}
          <TimeCard>
            <CardContent sx={{ p: 2 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                Time Tracking
              </Typography>
              <Stack spacing={1}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Typography
                    variant="body2"
                    color="text.secondary"
                  >
                    Current Step
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 700, color: "warning.main" }}
                  >
                    {calculateTimeDifference(
                      cardDatamainState?.status === "Resolved"
                        ? cardDatamainState?.resolvedDate
                        : cardDatamainState?.taskDate
                    )}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Total Time
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    {calculateTimeDifference(
                      cardDatamainState?.status === "Resolved"
                        ? cardDatamainState?.resolvedDate
                        : cardDatamainState?.createdOn
                    )}
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </TimeCard>
        </Stack>
      </Collapse>
    </StyledSidebar>
  );
};

export default Sidebar;
