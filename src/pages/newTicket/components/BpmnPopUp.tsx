import React, { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import BpmnFileView from "../../workflow/components/BpmnFileView";

interface TaskStatus {
  id: number;
  type: string;
  taskName: string;
  assignee: string;
  open: string;
  resolved: string | null;
  status: "Pending" | "Resolved";
}

interface BpmnPopUpProps {
  workflowFilePath: string;
  isOpen: boolean;
  handleClose: () => void;
  taskStatusData?: TaskStatus[] | null; // Optional task status data
  showTaskStatus?: boolean; // Optional flag to control display
}

const BpmnPopUp: React.FC<BpmnPopUpProps> = ({
  workflowFilePath,
  isOpen,
  handleClose,
  taskStatusData = null, // Default to null
  showTaskStatus = true, // Default to show if data exists
}) => {
  const [bpmnContent, setBpmnContent] = useState<string | null>(null);

  useEffect(() => {
    const fetchBpmnContent = async () => {
      if (workflowFilePath && isOpen) {
        const modifyRoute = import.meta.env.VITE_API_URL;
        try {
          const response = await fetch(
            modifyRoute.split("/api")[0] + workflowFilePath
          );
          const content = await response.text();
          setBpmnContent(content);
        } catch (error) {
          console.error("Error fetching BPMN content:", error);
        }
      }
    };

    fetchBpmnContent();
  }, [workflowFilePath, isOpen]);

  if (!bpmnContent) return null;

  return (
    <Box sx={{ height: "100%", mt: 7, mb: 30 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
          pb: 1,
          borderBottom: "1px solid #e0e0e0",
        }}
      >
        <Typography variant="h6">Workflow Diagram</Typography>
        <IconButton onClick={handleClose}>
          <CloseIcon />
        </IconButton>
      </Box>
      <BpmnFileView
        bpmnXML={bpmnContent}
        taskStatusData={taskStatusData}
        showTaskStatus={showTaskStatus}
      />
    </Box>
  );
};

export default BpmnPopUp;
