import {
  Box,
  Typography,
  Stack,
  Card,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";
import {
  CheckCircle as CheckCircleIcon,
  Description as DescriptionIcon,
  Edit as EditIcon,
  Visibility as _VisibilityIcon,
} from "@mui/icons-material";
import { useSelector } from "react-redux";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import duration from "dayjs/plugin/duration";

dayjs.extend(utc);
dayjs.extend(duration);

interface Task {
  status: string;
  isCurrent: boolean;
  workflowTaskStatus?: string;
  [key: string]: any;
}

const createFormattedTaskArray = (data: any): Task[] => {
  const formattedTasks: Task[] = [];

  // Add resolved tasks first (they will be at the end after reverse)
  if (data?.resolvedTask?.workFlowTasks) {
    data.resolvedTask.workFlowTasks.forEach((task: any) => {
      formattedTasks.push({
        ...task,
        status: "Resolved",
        isCurrent: false,
      });
    });
  }

  // Add pending task (it will be at the beginning after reverse)
  if (data?.pendingTask) {
    formattedTasks.push({
      ...data.pendingTask,
      status: "Pending",
      isCurrent: true,
    });
  }

  // Return the array in reverse order
  return formattedTasks;
};

const ActivityStats = () => {
  const initialValue = useSelector((store: any) => store.TicketsState);
  const data = createFormattedTaskArray(initialValue.FormData);

  const calculateTimeDifference = (date: string) => {
    if (!date) return "";

    // Use local time for both dates
    const nowLocal = dayjs.utc();
    const taskDateLocal = dayjs.utc(date);
    const diffDuration = dayjs.duration(nowLocal.diff(taskDateLocal));
    // Extract hours and minutes
    const hours = Math.floor(diffDuration.asHours());
    const minutes = diffDuration.minutes();

    return `${hours} Hrs ${minutes} Mins`;
  };

  const getStepIcon = (status: string) => {
    switch (status) {
      case "Resolved":
        return <CheckCircleIcon sx={{ color: "#4caf50", fontSize: 24 }} />;
      case "Pending":
        return <DescriptionIcon sx={{ color: "#ed6c02", fontSize: 24 }} />;
      default:
        return <EditIcon sx={{ color: "#9e9e9e", fontSize: 24 }} />;
    }
  };

  const getStepStyle = (status: string) => {
    switch (status) {
      case "Resolved":
        return {
          backgroundColor: "#e8f5e9",
          textColor: "#2e7d32",
        };
      case "Pending":
        return {
          backgroundColor: "#fff3e0",
          textColor: "#ed6c02",
        };
      default:
        return {
          backgroundColor: "#ffffff",
          textColor: "#757575",
        };
    }
  };

  const steps = data.map((task) => {
    const style = getStepStyle(task.status);
    const taskDate =
      task.status === "Resolved" ? task.resolvedDate : task.createdDate;

    return {
      label: task.taskName,
      date: taskDate,
      timeDifference: taskDate && calculateTimeDifference(taskDate),
      description: task.assignee && `Ticket Create By ${task.assignee}`,
      status: task.status,
      icon: getStepIcon(task.status),
      backgroundColor: style.backgroundColor,
      textColor: style.textColor,
    };
  });

  return (
    <Accordion
      defaultExpanded
      sx={{
        borderRadius: 1,
        width: "100%",
        boxShadow: "none",
        background: "transparent",
      }}
    >
      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        sx={{ background: "#FFF7E0", borderRadius: 1 }}
      >
        <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
          Activity Stats
        </Typography>
      </AccordionSummary>
      <AccordionDetails sx={{ p: 0 }}>
        <Card sx={{ borderRadius: 1, width: "100%", boxShadow: "none" }}>
          <Box>
            <Stack spacing={2} sx={{ background: "white", p: 2 }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  Time in current step:
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {steps[steps.length - 1]?.date &&
                    calculateTimeDifference(steps[steps.length - 1]?.date)}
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
                  Total ticket age:
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {steps[1]?.date && calculateTimeDifference(steps[1]?.date)}
                </Typography>
              </Box>
              <Box
                sx={{
                  display: "none",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  SLA status:
                </Typography>
                <Box
                  sx={{
                    backgroundColor: "#e8f5e9",
                    color: "#2e7d32",
                    px: 1,
                    py: 0.5,
                    borderRadius: 1,
                    fontSize: "0.75rem",
                    fontWeight: 500,
                  }}
                >
                  Within SLA
                </Box>
              </Box>
              <Box>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 1,
                  }}
                >
                  {/* Commented out progress section */}
                </Box>
                {/* Commented out progress bar */}
              </Box>
            </Stack>
          </Box>
        </Card>
      </AccordionDetails>
    </Accordion>
  );
};

export default ActivityStats;
