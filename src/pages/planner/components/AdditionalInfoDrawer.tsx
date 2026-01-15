import React from "react";
import {
  Box,
  Divider,
  Drawer,
  IconButton,
  styled,
  Typography,
} from "@mui/material";
import InfoIcon from "@mui/icons-material/Info";
import CloseIcon from "@mui/icons-material/Close";
import EventNoteIcon from "@mui/icons-material/EventNote";
import SettingsSuggestIcon from "@mui/icons-material/SettingsSuggest";
import { useTranslation } from "react-i18next";

const AdditionalInfoDrawer = styled(Drawer)(() => ({
  zIndex: 1300,
  "& .MuiDrawer-paper": {
    padding: "0px 0px 0px 0px",
    width: "25%",
    minWidth: "450px",
    borderRadius: "8px",
    height: "calc(100vh - 92px)", 
    maxHeight: "calc(100vh - 92px)",
    marginTop: "64px", 
    marginBottom: "28px",
    "@media (max-width: 600px)": {
      borderRadius: "0px",
    },
  },
}));

interface PlannerInfoDrawerProps {
  open: boolean;
  onClose: () => void;
}

const PlannerInfoDrawer: React.FC<PlannerInfoDrawerProps> = ({
  open,
  onClose,
}) => {
  const { t } = useTranslation(["planner"]);

  return (
    <AdditionalInfoDrawer
      anchor={"right"}
      open={open}
      onClose={(_, reason) => {
        if (reason !== "backdropClick") {
          onClose();
        }
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          overflow: "hidden",
          backgroundColor: "#fff",
        }}
      >
        <Box
          sx={{
            display: "flex",
            backgroundColor: "#fff",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "16px 13px 13px 13px",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <InfoIcon
              fontSize="small"
              className="info-icon"
              sx={{ cursor: "unset" }}
            />
            <Typography sx={{ fontWeight: "bold" }}>
              {t("plannerOverview", { ns: "planner" })}
            </Typography>
          </Box>
          <IconButton onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </Box>
        <Divider />
        
        <Box 
          sx={{ 
            p: 3, 
            maxWidth: 600, 
            backgroundColor: "#fff",
            overflowY: "auto",
            flex: 1
          }}
        >
          {/* COLOR CODE LEGEND SECTION */}
          <Typography
            variant="subtitle2"
            sx={{
              color: "#333",
              fontSize: "1rem",
              fontWeight: 600,
              mb: 2,
            }}
          >
            {t("colorCodeLegend", { ns: "planner" })}
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mb: 3 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Box
                sx={{
                  width: 16,
                  height: 16,
                  backgroundColor: "#FF4040",
                  borderRadius: "4px",
                  flexShrink: 0,
                }}
              />
              <Typography variant="body2" sx={{ color: "#333", fontSize: "0.875rem" }}>
                {t("conflictTasks", { ns: "planner" })}
              </Typography>
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Box
                sx={{
                  width: 16,
                  height: 16,
                  backgroundColor: "#4EB267",
                  borderRadius: "4px",
                  flexShrink: 0,
                }}
              />
              <Typography variant="body2" sx={{ color: "#333", fontSize: "0.875rem" }}>
                {t("plannedTasks", { ns: "planner" })}
              </Typography>
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Box
                sx={{
                  width: 16,
                  height: 16,
                  backgroundColor: "#71A4F7",
                  borderRadius: "4px",
                  flexShrink: 0,
                }}
              />
              <Typography variant="body2" sx={{ color: "#333", fontSize: "0.875rem" }}>
                {t("generatedTasks", { ns: "planner" })}
              </Typography>
            </Box>

            {/* NEW: Cancelled Tasks */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Box
                sx={{
                  width: 16,
                  height: 16,
                  backgroundColor: "#FF9800",
                  borderRadius: "4px",
                  flexShrink: 0,
                }}
              />
              <Typography variant="body2" sx={{ color: "#333", fontSize: "0.875rem" }}>
                {t("cancelledTasks", { ns: "planner" })}
              </Typography>
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Box
                sx={{
                  width: 16,
                  height: 16,
                  backgroundColor: "#FECFC3",
                  borderRadius: "4px",
                  flexShrink: 0,
                }}
              />
              <Typography variant="body2" sx={{ color: "#333", fontSize: "0.875rem" }}>
                {t("freezeDates", { ns: "planner" })}
              </Typography>
            </Box>
          </Box>

          <Divider sx={{ my: 3 }} />

          <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mb: 3 }}>
            <Box
              sx={{
                px: 1.5,
                py: 0.5,
                backgroundColor: "#b3e9e3",
                color: "#006459",
                borderRadius: "20px",
                fontSize: "0.75rem",
                lineHeight: "1.125rem",
                fontWeight: 400,
                alignSelf: "flex-start",
              }}
            >
              {t("vendor", { ns: "planner" })}
            </Box>
            <Typography variant="body2" sx={{ color: "#333", fontSize: "0.875rem" }}>
              {t("vendorInfo", { ns: "planner" })}
            </Typography>
          </Box>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mb: 3 }}>
            <Box
              sx={{
                px: 1.5,
                py: 0.5,
                backgroundColor: "#ffd4c6",
                color: "#B83E16",
                borderRadius: "20px",
                fontSize: "0.75rem",
                lineHeight: "1.125rem",
                fontWeight: 400,
                alignSelf: "flex-start",
              }}
            >
              {t("inhouse", { ns: "planner" })}
            </Box>
            <Typography variant="body2" sx={{ color: "#333", fontSize: "0.875rem" }}>
              {t("inhouseInfo", { ns: "planner" })}
            </Typography>
          </Box>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mb: 3 }}>
            <Box
              sx={{
                px: 1.2,
                py: 0.4,
                backgroundColor: "#e8f5e9",
                color: "#2e7d32",
                borderRadius: "5px",
                fontSize: "0.75rem",
                lineHeight: "1.125rem",
                fontWeight: 400,
                borderLeft: "3px solid #4caf50",
                alignSelf: "flex-start",
              }}
            >
              {t("individualAsset", { ns: "planner" })}
            </Box>
            <Typography variant="body2" sx={{ color: "#333", fontSize: "0.875rem" }}>
              {t("individualAssetInfo", { ns: "planner" })}
            </Typography>
          </Box>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mb: 3 }}>
            <Box
              sx={{
                px: 1.2,
                py: 0.4,
                backgroundColor: "#e3f2fd",
                color: "#1565c0",
                borderRadius: "5px",
                fontSize: "0.75rem",
                lineHeight: "1.125rem",
                fontWeight: 400,
                borderLeft: "3px solid #2196f3",
                alignSelf: "flex-start",
              }}
            >
              {t("assetGroup", { ns: "planner" })}
            </Box>
            <Typography variant="body2" sx={{ color: "#333", fontSize: "0.875rem" }}>
              {t("assetGroupInfo", { ns: "planner" })}
            </Typography>
          </Box>

          <Divider sx={{ my: 3 }} />

          {/* Plan Ahead Button Visual Example */}
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mb: 3 }}>
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                backgroundColor: "#4EB267",
                color: "#fff",
                padding: "6px 16px",
                borderRadius: "5px",
                fontSize: "0.75rem",
                fontWeight: 500,
                lineHeight: "1.125rem",
                boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
                alignSelf: "flex-start",
                cursor: "default",
                userSelect: "none",
              }}
            >
              <EventNoteIcon sx={{ fontSize: "16px" }} />
              <span>{t("planAhead", { ns: "planner" })}</span>
            </Box>
            <Typography variant="body2" sx={{ color: "#333", fontSize: "0.875rem" }}>
              {t("planAheadInfo", { ns: "planner" })}
            </Typography>
          </Box>

          {/* Generate Button Visual Example */}
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                backgroundColor: "#71A4F7",
                color: "#fff",
                padding: "6px 16px",
                borderRadius: "5px",
                fontSize: "0.75rem",
                fontWeight: 500,
                lineHeight: "1.125rem",
                boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
                alignSelf: "flex-start",
                cursor: "default",
                userSelect: "none",
              }}
            >
              <SettingsSuggestIcon sx={{ fontSize: "16px" }} />
              <span>{t("generate", { ns: "planner" })}</span>
            </Box>
            <Typography variant="body2" sx={{ color: "#333", fontSize: "0.875rem" }}>
              {t("generateInfo", { ns: "planner" })}
            </Typography>
          </Box>
        </Box>
      </Box>
    </AdditionalInfoDrawer>
  );
};

export default PlannerInfoDrawer;