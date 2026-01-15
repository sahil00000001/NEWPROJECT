import React, { useEffect, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  // Typography,
  Stepper,
  Step,
  StepLabel,
  StepConnector,
} from "@mui/material";
import {
  // Event as CalendarIcon,
  // AccessTime as ClockIcon,
  Check as CheckIcon,
} from "@mui/icons-material";
import { styled } from "@mui/material/styles";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../../store/Store";
import {
  setRefreshTicketTimeline,
  setTicketTimeline,
} from "../../redux/TicketsRedux";
import { GetTicketsDetails } from "../../providers/TicketsProvider";
// import dayjs from "dayjs";

// Types
interface WorkflowStep {
  label: string;
  completed: boolean;
  active?: boolean;
}

interface WorkflowProgressProps {
  steps?: WorkflowStep[];
  activeStep?: number;
  currentStepTime?: string;
  totalTime?: string;
  // title?: string;
  ticketId?: any;
  cardDatamain?: any;
}

interface Task {
  id: number;
  type: string;
  taskName: string;
  assignee: string;
  open: string;
  resolved: string | null;
  status: string;
  cardDatamain?: any;
}

// Custom styled connector
const CustomConnector = styled(StepConnector)(() => ({
  "&.MuiStepConnector-root": {
    top: 15, // Position at center of 32px icon (16px from top)
    left: "calc(-50% + 16px)", // Start from center of previous step
    right: "calc(50% + 16px)", // End at center of next step
  },
  "& .MuiStepConnector-line": {
    height: 3,
    border: 0,
    backgroundColor: "#e0e0e0",
    borderRadius: 1,
  },
  "&.Mui-completed .MuiStepConnector-line": {
    backgroundColor: "#4caf50",
  },
  "&.Mui-active .MuiStepConnector-line": {
    backgroundColor: "#e0e0e0",
  },
  "&.Mui-disabled .MuiStepConnector-line": {
    backgroundColor: "#e0e0e0",
  },
}));

// Custom step icon
const CustomStepIcon = (props: any) => {
  const { active, completed, className, icon } = props;
  return (
    <div
      className={className}
      style={{
        width: 32,
        height: 32,
        borderRadius: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "14px",
        fontWeight: 500,
        backgroundColor: completed ? "#4caf50" : active ? "#ed6c02" : "#e0e0e0",
        color: completed || active ? "white" : "#666",
      }}
    >
      {completed ? <CheckIcon sx={{ fontSize: 16 }} /> : icon}
    </div>
  );
};

const WorkflowProgress: React.FC<WorkflowProgressProps> = ({
  // cardDatamain,
  // title = "Workflow Progress",
  ticketId,
}) => {
  const [_tasks, setTasks] = useState<Task[]>([]);
  const [workflowSteps, setWorkflowSteps] = useState<WorkflowStep[]>([]);
  const [activeStep, setActiveStep] = useState(0);
  const dispatch = useDispatch();
  const allSites = useSelector((store: RootState) => store.appState.allSitesId);
  const refreshAttachment = useSelector(
    (store: RootState) => store.TicketsState?.RefreshTicketTimeline
  );

  const fetchTasks = async (ticketId: number) => {
    try {
      const response = await GetTicketsDetails(ticketId);
      const tasksData = response.data.reverse();
      setTasks(tasksData);
      dispatch(setTicketTimeline(response?.data.reverse()));
      dispatch(setRefreshTicketTimeline(false));

      // Convert tasks to workflow steps
      const steps: WorkflowStep[] = tasksData.map(
        (task: Task, index: number) => ({
          label: task.taskName,
          completed: task.status === "Resolved",
          active:
            (task.status === "Pending" || task.status === "Draft") &&
            index === findFirstPendingIndex(tasksData),
        })
      );

      setWorkflowSteps(steps);
      setActiveStep(findFirstPendingIndex(tasksData));
    } catch (error) {
      console.error("Error fetching tasks:", error);
    }
  };

  const findFirstPendingIndex = (tasks: Task[]): number => {
    const pendingIndex = tasks.findIndex(
      (task: Task) => task.status === "Pending" || task.status === "Draft"
    );
    return pendingIndex !== -1 ? pendingIndex : tasks.length - 1;
  };

  useEffect(() => {
    const pathParts = location.pathname.split("/");
    const pathSiteName = pathParts[1];
    if (pathSiteName && allSites?.length > 0) {
      const isInList = allSites?.some(
        (site: { name: string }) => site.name === pathSiteName
      );
      if (isInList) {
        if (ticketId) {
          fetchTasks(ticketId);
        }
      }
    }
  }, [ticketId, window.location.href, refreshAttachment, allSites]);

  return (
    <Card
      sx={{
        mt: 1,
        background: "linear-gradient(135deg, #f0f9ff 0%, #faf5ff 100%)",
        borderRadius: "0.75rem",
        padding: "0px",
        border: "1px solid #e0e7ff",
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
        maxWidth: "100%",
        overflow: "hidden",
      }}
    >
      <CardContent sx={{ padding: "7px !important" }}>
        <Box
          display="flex"
          alignItems="center"
          justifyContent="space-between"
          pb={0.5}
        ></Box>

        <Box
          sx={{
            width: "100%",
            overflowX: "auto",
            overflowY: "hidden",
            "&::-webkit-scrollbar": {
              height: "4px",
            },
            "&::-webkit-scrollbar-track": {
              backgroundColor: "#f1f5f9",
              borderRadius: "2px",
            },
            "&::-webkit-scrollbar-thumb": {
              backgroundColor: "#cbd5e1",
              borderRadius: "2px",
              "&:hover": {
                backgroundColor: "#94a3b8",
              },
            },
            // For Firefox
            scrollbarWidth: "thin",
            scrollbarColor: "#cbd5e1 #f1f5f9",
          }}
        >
          <Stepper
            alternativeLabel
            activeStep={activeStep}
            connector={<CustomConnector />}
            sx={{
              padding: "2px 0",
              // Responsive behavior: scrollable on mobile/tablet, full width on desktop
              width: { xs: "auto", md: "100%" },
              minWidth: { xs: `${workflowSteps.length * 150}px`, md: "100%" },
              display: "flex",
              "& .MuiStep-root": {
                // Fixed width on mobile/tablet for scrolling, flexible on desktop
                flex: { xs: "0 0 150px", md: "1 1 0" },
                minWidth: { xs: "150px", md: 0 },
                padding: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              },
              "& .MuiStepConnector-root": {
                flex: { xs: "0 0 auto", md: "1 1 auto" },
                margin: 0,
                padding: 0,
                "& .MuiStepConnector-line": {
                  borderTopWidth: 2,
                  marginLeft: "12px",
                  marginRight: "12px",
                },
              },
              "& .MuiStepLabel-root": {
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                padding: 0,
                width: { xs: "150px", md: "100%" },
                margin: 0,
              },
              "& .MuiStepLabel-iconContainer": {
                paddingRight: 0,
                marginRight: 0,
                marginBottom: "-6px",
                padding: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              },
              "& .MuiStepLabel-labelContainer": {
                marginTop: 0,
                width: "100%",
                textAlign: "center",
                display: "flex",
                justifyContent: "center",
                "& .MuiStepLabel-label": {
                  fontSize: { xs: "12px", md: "13px" },
                  fontWeight: 400,
                  whiteSpace: { xs: "nowrap", md: "normal" },
                  textAlign: "center",
                  lineHeight: 1.1,
                  width: "100%",
                  wordBreak: "break-word",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  "&.Mui-completed": {
                    color: "#16a34a",
                    fontWeight: 500,
                  },
                  "&.Mui-active": {
                    color: "#ed6c02",
                    fontWeight: 500,
                  },
                  "&:not(.Mui-active):not(.Mui-completed)": {
                    color: "#6b7280",
                  },
                },
              },
            }}
          >
            {workflowSteps.map((step, index) => {
              const isCompleted = step.completed;
              const isActive = step.active;

              return (
                <Step
                  key={`${step.label}-${index}`}
                  completed={isCompleted}
                  active={isActive}
                >
                  <StepLabel StepIconComponent={CustomStepIcon}>
                    {step.label}
                  </StepLabel>
                </Step>
              );
            })}
          </Stepper>
        </Box>
      </CardContent>
    </Card>
  );
};

export default WorkflowProgress;
