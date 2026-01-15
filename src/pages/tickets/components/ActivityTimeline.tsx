import { useEffect, useState } from "react";
import { Box, Card, Stack } from "@mui/material";
import { GetTicketsDetails } from "../providers/TicketsProvider";
import {
  CheckCircle as CheckCircleIcon,
  PlayCircle as PlayCircleIcon,
  AccessTime as ClockIcon,
  Close as CloseIcon,
} from "@mui/icons-material";
import { useDispatch, useSelector } from "react-redux";
import {
  setRefreshTicketTimeline,
  setTicketTimeline,
} from "../redux/TicketsRedux";
import { RootState } from "../../../store/Store";

interface Task {
  id: number;
  type: string;
  taskName: string;
  assignee: string;
  open: string;
  resolved: string | null;
  status: string;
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
        <PlayCircleIcon sx={{ fontSize: 20, color: "black" }} color="primary" />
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
        <ClockIcon sx={{ fontSize: 20, color: "#f57c00" }} color="disabled" />
      );
  }
};

const SteperTag = ({ text, status }: any) => {
  return (
    <Box
      sx={{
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
      <Box
        sx={{
          marginLeft: "8px",
          overflow: "hidden",
          textOverflow: "ellipsis",
          color: status === "Cancelled" ? "white" : "inherit",
        }}
      >
        {text}
      </Box>
    </Box>
  );
};

const ActivityTimeline = ({ ticketId }: { ticketId: number }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const dispatch = useDispatch();
  const allSites = useSelector((store: RootState) => store.appState.allSitesId);
  const refreshAttachment = useSelector(
    (store: RootState) => store.TicketsState?.RefreshTicketTimeline
  );

  const fetchTasks = async () => {
    try {
      const response = await GetTicketsDetails(ticketId);
      setTasks(response.data.reverse());
      dispatch(setTicketTimeline(response?.data));
      dispatch(setRefreshTicketTimeline(false));
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  };

  useEffect(() => {
    const pathParts = location.pathname.split("/");
    const pathSiteName = pathParts[1];
    if (pathSiteName && allSites?.length > 0) {
      const isInList = allSites?.some(
        (site: { name: string }) => site.name === pathSiteName
      );
      if (isInList) {
        fetchTasks();
      }
    }
  }, [ticketId, window.location.href, refreshAttachment, allSites]);

  return (
    <Stack spacing={2} sx={{ my: 4 }}>
      <Card sx={{ borderRadius: 1, overflow: "visible" }}>
        <Box sx={{ ml: -5, p: 2 }}>
          <Box sx={{ display: "flex", overflowX: "auto", py: 2, ml: 8 }}>
            {tasks.map((task) => (
              <SteperTag
                key={task.id}
                text={task.taskName}
                status={task.status}
              />
            ))}
          </Box>
        </Box>
      </Card>
    </Stack>
  );
};

export default ActivityTimeline;
