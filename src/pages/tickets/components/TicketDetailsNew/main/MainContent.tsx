import React from "react";
import { Box, SelectChangeEvent } from "@mui/material";

import { styled } from "@mui/material/styles";
import Tabsection from "./Tabsection";

// Types
interface FormData {
  reportedBy: string;
  onBehalfOf: string;
  reportedDate: string;
  reportedTime: string;
  actualDate: string;
  actualTime: string;
  areaImpacted: string;
  other: string;
  loadImpact: string;
  hseIncident: string;
  details: string;
  priority: "Critical" | "High" | "Medium" | "Low";
}

interface MainContentProps {
  activeTab: string;
  onTabChange: (event: React.SyntheticEvent, newValue: string) => void;
  formData: FormData;
  onFormChange: (
    field: keyof FormData
  ) => (
    event:
      | React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
      | SelectChangeEvent
  ) => void;
  onSaveDraft?: () => void;
  onSubmit?: () => void;
  onCancel?: () => void;
  cardDatamain?: any; // Add cardDatamain prop
  localFormValues: any;
  ticketId: string;
  initialFormData: any;
  formatDate?: any;
  resolvedTask?: any;
}

// Styled components
const StyledPaper = styled(Box)(({}) => ({
  borderRadius: "50%",
  boxShadow: "unset",
  backgroundColor: "white",
}));

const MainContent: React.FC<MainContentProps> = ({
  localFormValues,
  ticketId,
  initialFormData,
  formatDate,
  resolvedTask,
}) => {
  return (
    <Box
      component="main"
      sx={{
        width: "100%",
        transition: "all 0.3s ease",
        background: "transparent",
        flex: 1,
        // padding: "20px",
        // minHeight: "100vh",
        "@media (max-width: 768px)": {
          width: "100%",
          padding: "15px",
        },
      }}
    >
      <StyledPaper>
        {/* Tabs */}
        <Box
          sx={{
            borderColor: "divider",
          }}
        >
          <Tabsection
            localFormValues={localFormValues}
            ticketId={ticketId}
            initialFormData={initialFormData}
            formatDate={formatDate}
            resolvedTask={resolvedTask}
          />
        </Box>
      </StyledPaper>
    </Box>
  );
};

export default MainContent;
