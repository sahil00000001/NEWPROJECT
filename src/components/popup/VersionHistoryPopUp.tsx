import React, { useEffect, useState } from "react";
import { Autocomplete, IconButton, TextField, Typography } from "@mui/material";
import { palette } from "../../theme/palette";
import {
  GetWorkflowHistory,
  formatFilePathsInResponse,
} from "../../pages/workflow/providers/WorkflowProviders";
import DownloadIcon from "@mui/icons-material/Download";
import { Box } from "@mui/material";
import { showToast } from "../toast/Toast";
import { useTranslation } from "react-i18next";
import BpmnFileView from "../../pages/workflow/components/BpmnFileView";
import CloseIcon from "@mui/icons-material/Close";
import { FormattedDateTimeGrid } from "../DateDropDown/DateDropDown";
import { useThemeContext } from "../../theme/ThemeProvider";

interface WorkflowVersion {
  id: number;
  workflowName: string;
  versionNumber: string;
  createdBy: string;
  createdOn: string;
  filePath: string;
  createdOnFormatted: any;
}

const VersionHistoryPopUp: React.FC<any> = ({
  open,
  data,
  handleCancel,
  // isDraggable,
  newData,
}) => {
  const { t } = useTranslation(["workflow"]);
  const colors = palette();
  const { mode } = useThemeContext();
  const buttonTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;
  const [versions, setVersions] = useState<WorkflowVersion[]>([]);
  const [selectedVersion, setSelectedVersion] =
    useState<WorkflowVersion | null>(null);
  const [bpmnContent, setBpmnContent] = useState<string>("");

  useEffect(() => {
    if (open && data) {
      fetchVersionHistory(data);
    }
  }, [open, data]);

  const fetchVersionHistory = async (workflowId: number) => {
    try {
      const history = await GetWorkflowHistory(workflowId);
      const formattedHistory = formatFilePathsInResponse(history);
      const historyArray = Array.isArray(formattedHistory)
        ? formattedHistory
        : [];

      const formattedVersions = historyArray.map((version) => ({
        ...version,
        createdOnFormatted: (
          <FormattedDateTimeGrid
            date={new Date(version.createdOn)}
            showTime={true}
          />
        ),
      }));

      setVersions(formattedVersions);

      if (formattedVersions.length > 0) {
        setSelectedVersion(formattedVersions[0]);
        await fetchBpmnContent(formattedVersions[0]);
      }
    } catch (error) {
      console.error("Error fetching workflow history:", error);
    }
  };

  const handleDownload = async (
    version: WorkflowVersion,
    normalisedName: string
  ) => {
    try {
      const response = await fetch(version.filePath);
      const blobData = await response.blob();

      const url = window.URL.createObjectURL(blobData);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${normalisedName}_${version.versionNumber}.bpmn`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      showToast(t("downloadSucess", { ns: ["workflow"] }), "success");
    } catch (error) {
      console.error("Error downloading workflow:", error);
      showToast(t("downloadFailed", { ns: ["workflow"] }), "error");
    }
  };

  const fetchBpmnContent = async (version: WorkflowVersion) => {
    try {
      const response = await fetch(version.filePath);
      const content = await response.text();
      setBpmnContent(content);
    } catch (error) {
      console.error("Error fetching BPMN content:", error);
      showToast(t("bpmnLoadFailed", { ns: ["workflow"] }), "error");
      setBpmnContent("");
    }
  };

  const handleVersionSelect = async (newValue: WorkflowVersion | null) => {
    setSelectedVersion(newValue);
    if (newValue) {
      await fetchBpmnContent(newValue);
    } else {
      setBpmnContent("");
    }
  };

  return (
    <Box
    
      sx={{
          minHeight: "90vh",
          width: "100%",
          backgroundColor: colors.common.white,
          borderRadius: "8px",
          boxSizing: "border-box",
          display: open ? "block" : "none",
      }}
    >
      <Box
        sx={{
          color: colors.grey[800],
          fontSize: "0.9rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "22px 22px 0px 22px",
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: "bold" }}>
          {t("workflowDiagram", { ns: ["workflow"] })}
        </Typography>
        <IconButton
          aria-label="close"
          onClick={() => {
            handleCancel();
            setBpmnContent("");
            setSelectedVersion(null);
          }}
          sx={{
            color: colors.grey[800],
          }}
        >
          <CloseIcon sx={{ fontSize: "22px" }} />
        </IconButton>
      </Box>

      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "5px 24px",
          backgroundColor: colors.grey[1100],
          borderBottom: `1px solid ${colors.grey[300]}`,
          margin: "0px 26px",
          borderRadius: "7px",
        }}
      >
        <Box sx={{ display: "flex", gap: 4 }}>
          <Typography
            sx={{
              fontSize: "0.8rem",
              color: colors.grey[800],
              fontWeight: "900",
              borderRadius: "15px",
            }}
          >
            <span style={{ fontWeight: "400" }}>
              {t("name", { ns: ["workflow"] })}:
            </span>{" "}
            {selectedVersion?.workflowName || "N/A"}
          </Typography>
          <Typography
            sx={{
              fontSize: "0.8rem",
              color: colors.grey[800],
              fontWeight: "900",
              borderRadius: "15px",
            }}
          >
            <span style={{ fontWeight: "400" }}>
              {t("createdBy", { ns: ["workflow"] })}:
            </span>{" "}
            {selectedVersion?.createdBy || "N/A"}
          </Typography>
          <Typography
            sx={{
              fontSize: "0.8rem",
              color: colors.grey[800],
              fontWeight: "900",
              borderRadius: "15px",
            }}
          >
            <span style={{ fontWeight: "400" }}>
              {t("createdOn", { ns: ["workflow"] })}:
            </span>{" "}
            {selectedVersion?.createdOnFormatted || "N/A"}
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Autocomplete
            size="medium"
            options={versions}
            getOptionLabel={(option) => `Version ${option.versionNumber}`}
            value={selectedVersion || versions[0] || null}
            disableClearable={true}
            onChange={(_, newValue) =>
              handleVersionSelect(newValue || versions[0])
            }
            sx={{
              "& .MuiFormControl-root": {
                height: "fit-content",
              },
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                placeholder="Select Version"
                variant="outlined"
                onKeyDown={(event) => {
                  if (event.key === "Backspace" || event.key === "Delete") {
                    event.preventDefault();
                  }
                }}
                sx={{
                  width: "190px",
                  backgroundColor: colors.common.white,
                  borderRadius: "4px",
                  "& .MuiOutlinedInput-root": {
                    height: "32px",
                  },
                  "& input": {
                    fontSize: "0.85rem",
                    fontWeight: 400,
                    color: colors.grey[800],
                    pointerEvents: "none",
                  },
                }}
              />
            )}
          />
          <IconButton
            onClick={() =>
              selectedVersion && handleDownload(selectedVersion, newData)
            }
            disabled={!selectedVersion}
            size="small"
            sx={{
              color: buttonTheme.background,
              paddingTop: "8px",
              "&:hover": {
                backgroundColor: colors.grey[200],
              },
              "&.Mui-disabled": {
                backgroundColor: colors.orange.light,
                color: colors.grey[500],
              },
            }}
          >
            <DownloadIcon fontSize="small" />
          </IconButton>
        </Box>
      </Box>

      <Box sx={{ padding: "27px" }}>
        {bpmnContent && (
          <Box sx={{ marginTop: -3 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              {" "}
              {t("vHistory", { ns: ["workflow"] })}{" "}
            </Typography>
            <BpmnFileView bpmnXML={bpmnContent} height="450px" />
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default VersionHistoryPopUp;
