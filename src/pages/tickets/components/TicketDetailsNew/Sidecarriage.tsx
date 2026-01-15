import { Box, CardContent, Stack, Typography, Card, Chip } from "@mui/material";
import CheckCircle from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import { useDispatch, useSelector } from "react-redux";
import SideBarHandler from "../../handlers/ticketDetailsNewHandler/SideBarHandler";
import { setTabValue } from "../../redux/TicketsRedux";
import { TICKET_STATUS } from "../../constants/TicketsConstants";
import CustomTooltip from "../../../../components/Tooltip/portalTooltip";

const Sidecarriage = ({ selectedUser, riskTypevalue, formatDate }: any) => {
  const dispatch = useDispatch();
  const tabValue = useSelector((store: any) => store.TicketsState.tabValue);
  const { calculateTimeDifference, TimeCard, initialFormData } =
    SideBarHandler();
  const assignee = useSelector((store: any) => store.TicketsState.assignee);
  const cardDatamainState = useSelector(
    (store: any) => store.TicketsState.cardDatamainState
  );
  const cancelReason = useSelector(
    (store: any) => store?.TicketsState?.FormData?.pendingTask
  );
  const isResolved = cardDatamainState?.status === "Resolved";
  const isCancelled = cardDatamainState?.status === "Cancelled";
  const severityvalue = ["SecurityIncidentV2", "Incident Management"];
  const levelrisk = [
    "Ad Hoc Maintenance",
    "AdhocMaintenance",
    "Planned Maintenance",
  ];

  // Completion UI Component
  const CompletionCard = () => (
    <Card
      sx={{
        mb: 2,
        backgroundColor: "#fff",
        textAlign: "center",
        p: 1,
        border: "none",
        boxShadow: "none",
      }}
    >
      <CardContent>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
          }}
        >
          <CheckCircle
            sx={{
              fontSize: 60,
              backgroundColor: "#4caf50",
              borderRadius: "50%",
              color: "white",
            }}
          />
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              color: "#333",
              mb: 1,
            }}
          >
            Ticket Completed
          </Typography>
          <Typography
            variant="body1"
            sx={{
              color: "#666",
              mb: 2,
              maxWidth: "300px",
            }}
          >
            All tasks in this ticket have been completed successfully. You can
            track the complete progress and history in the Timeline tab.
          </Typography>
          {tabValue !== 4 && (
            <Typography
              variant="body2"
              onClick={() => {
                dispatch(setTabValue(4));
              }}
              sx={{
                color: "#ff5722",
                cursor: "pointer",
                fontWeight: 500,
                "&:hover": {
                  textDecoration: "underline",
                },
              }}
            >
              View Timeline →
            </Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  );

  // Cancelled UI Component
  const CancelledCard = () => (
    <Card
      sx={{
        mb: 2,
        backgroundColor: "#fff",
        textAlign: "center",
        p: 1,
        border: "none",
        boxShadow: "none",
      }}
    >
      <CardContent>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
          }}
        >
          <CancelIcon
            sx={{
              fontSize: 60,
              backgroundColor: "#f44336",
              borderRadius: "50%",
              color: "white",
            }}
          />
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              color: "#333",
              mb: 1,
            }}
          >
            Ticket Cancelled
          </Typography>
          <Typography
            variant="body1"
            sx={{
              color: "#666",
              mb: 2,
              maxWidth: "300px",
            }}
          >
            This ticket has been cancelled. You can view the complete history
            and details in the Timeline tab.
          </Typography>
          {tabValue !== 4 && (
            <Typography
              variant="body2"
              onClick={() => {
                dispatch(setTabValue(4));
              }}
              sx={{
                color: "#ff5722",
                cursor: "pointer",
                fontWeight: 500,
                "&:hover": {
                  textDecoration: "underline",
                },
              }}
            >
              View Timeline →
            </Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Box
      sx={{
        m: 1.5,
        paddingBottom: { xs: 6, sm: 6, md: 0 },
        marginBottom: { xs: 4, sm: 4, md: 0 },
      }}
    >
      {cardDatamainState?.status === TICKET_STATUS.PENDING_APPROVAL ||
      cardDatamainState?.type === TICKET_STATUS.DEFER ||
      cardDatamainState?.type === TICKET_STATUS.CANCEL ? (
        <>
          <Card
            sx={{
              mb: 2,
              borderRadius: 2,
              backgroundColor: "#f5f5f5",
              boxShadow: "0 2px 8px rgba(158, 158, 158, 0.15)",
              border: "1px solid #e0e0e0",
              overflow: "hidden",
              display: cardDatamainState?.type === "Defer" ? "block" : "none",
            }}
          >
            <CardContent sx={{ p: 2.5 }}>
              {/* Header Section */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  pb: 1,
                }}
              >
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 700,
                    color: "#616161",
                    fontSize: "1.1rem",
                  }}
                >
                  Deferment Details
                </Typography>
              </Box>

              {/* Content Section */}
              <Stack spacing={2.5}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      color: "#757575",
                      fontWeight: 500,
                      minWidth: "140px",
                    }}
                  >
                    Deferment Reason :
                  </Typography>
                  <CustomTooltip value={cancelReason?.deferReason || "-"}>
                    <Typography
                      variant="body2"
                      noWrap
                      sx={{
                        fontWeight: 600,
                        color: "#424242",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        textAlign: "right",
                      }}
                    >
                      {cancelReason?.deferReason || "-"}
                    </Typography>
                  </CustomTooltip>
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      color: "#757575",
                      fontWeight: 500,
                      minWidth: "140px",
                    }}
                  >
                    Deferred On :
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 600,
                      color: "#424242",
                      textAlign: "right",
                    }}
                  >
                    {formatDate(cardDatamainState?.updatedOn, true) || "-"}
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>

          <Card
            sx={{
              mb: 2,
              borderRadius: 2,
              backgroundColor: "#FFF5F5",
              boxShadow: "0 2px 8px rgba(249, 160, 160, 0.15)",
              border: "1px solid #FFE2D9",
              overflow: "hidden",
              display: cardDatamainState?.type === "Cancel" ? "block" : "none",
            }}
          >
            <CardContent sx={{ p: 2.5 }}>
              {/* Header Section */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,

                  pb: 1,
                }}
              >
                {/* <CancelIcon
                sx={{
                  fontSize: 28,
                  color: "#F44336",
                  backgroundColor: "#FFEBEE",
                  borderRadius: "50%",
                  p: 0.5,
                }}
              /> */}
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 700,
                    color: "#C62828",
                    fontSize: "1.1rem",
                  }}
                >
                  Cancellation Details
                </Typography>
              </Box>

              {/* Content Section */}
              <Stack spacing={2.5}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      color: "#666",
                      fontWeight: 500,
                      minWidth: "140px",
                    }}
                  >
                    Cancellation Reason :
                  </Typography>
                  <CustomTooltip
                    value={cancelReason?.cancellationReason || "-"}
                  >
                    <Typography
                      variant="body2"
                      noWrap
                      sx={{
                        fontWeight: 600,
                        color: "#333",
                        // maxWidth: "200px",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        textAlign: "right",
                      }}
                    >
                      {cancelReason?.cancellationReason || "-"}
                    </Typography>
                  </CustomTooltip>
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      color: "#666",
                      fontWeight: 500,
                      minWidth: "140px",
                    }}
                  >
                    Cancellation Date :
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 600,
                      color: "#333",
                      textAlign: "right",
                    }}
                  >
                    {formatDate(cardDatamainState?.updatedOn, true) || "-"}
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </>
      ) : null}

      {isResolved ? (
        <CompletionCard />
      ) : isCancelled ? (
        <CancelledCard />
      ) : (
        /* Incident Details Card */

        <Card
          sx={{
            mb: 2,
            borderRadius: 2,
            backgroundColor: "rgb(255, 247, 227)",
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            border: "1px solid rgb(255, 238, 198)",
          }}
        >
          <CardContent sx={{ p: 2.5 }}>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                mb: 1,
                color: "#333",
                fontSize: "1.1rem",
              }}
            >
              {initialFormData?.pendingTask?.taskName || "-"}
            </Typography>
            <Box
              sx={{
                height: "2px",
                //  backgroundColor: "rgb(255, 238, 198)",
                mb: 1,
                borderRadius: 1,
              }}
            />
            <Stack spacing={2.5}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Typography
                  variant="body2"
                  sx={{ color: "#666", fontWeight: 500 }}
                >
                  Opened On :
                </Typography>

                <Typography
                  variant="body2"
                  sx={{ fontWeight: 600, color: "#333" }}
                >
                  {formatDate(initialFormData?.pendingTask?.createdDate, true)}
                </Typography>
              </Box>
              {(severityvalue.includes(cardDatamainState?.workflowName) ||
                levelrisk.includes(cardDatamainState?.workflowName)) && (
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{ color: "#666", fontWeight: 500 }}
                  >
                    {(severityvalue.includes(cardDatamainState?.workflowName) &&
                      "Severity :") ||
                      (levelrisk.includes(cardDatamainState?.workflowName) &&
                        "Level of Risk :")}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 600, color: "#333" }}
                  >
                    {cardDatamainState?.riskLevel || riskTypevalue || "-"}
                  </Typography>
                </Box>
              )}
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Typography
                  variant="body2"
                  sx={{ color: "#666", fontWeight: 500 }}
                >
                  Assigned :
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
                <Typography
                  variant="body2"
                  sx={{ color: "#666", fontWeight: 500 }}
                >
                  Owner Group :
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 600, color: "#333" }}
                >
                  {initialFormData?.pendingTask?.taskGroupName || "No Owner"}
                </Typography>
              </Box>
            </Stack>
          </CardContent>
        </Card>
      )}

      {/* Time Tracking Card - Show for non-resolved and non-cancelled tickets */}
      {!isResolved && !isCancelled && (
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
                <Typography variant="body2" color="text.secondary">
                  Current Step
                </Typography>
                {/* {isCancelled ? (
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 700, color: "warning.main" }}
                  >
                    -
                  </Typography>
                ) : ( */}
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 700, color: "warning.main" }}
                >
                  {calculateTimeDifference(
                    cardDatamainState?.status === "Resolved" ||
                      cardDatamainState?.status === "Cancelled"
                      ? cardDatamainState?.resolvedDate
                      : cardDatamainState?.taskDate
                  )}
                </Typography>
                {/* )} */}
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
                {/* {isCancelled ? (
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                    -
                  </Typography>
                ) : ( */}
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  {calculateTimeDifference(
                    cardDatamainState?.status === "Resolved" ||
                      cardDatamainState?.status === "Cancelled"
                      ? cardDatamainState?.resolvedDate
                      : cardDatamainState?.createdOn
                  )}
                </Typography>
                {/* )} */}
              </Box>
            </Stack>
          </CardContent>
        </TimeCard>
      )}
    </Box>
  );
};

export default Sidecarriage;
