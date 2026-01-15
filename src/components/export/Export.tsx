import React from "react";
import CloudDownloadIcon from "@mui/icons-material/CloudDownload";
import { Button } from "@mui/material";
import { ExportFile } from "./handler/ExportHandler";
import { useTranslation } from "react-i18next";
import { palette } from "../../theme/palette";
import { useSelector } from "react-redux";
import { RootState } from "../../store/Store";
import { ISiteExportPayload } from "../export/model/ExportInterfaces"; 

const colors = palette();

interface DownloadProps {
  filename: string;
  exportPayload?: Partial<ISiteExportPayload & { searchQuery?: string; reportType?: string; siteName?: string }>;
  exportEndpoint: string;
  searchQuery?: string;
  DisableExport?: number;
  onExportClick?: () => void; 
  viewType?: "Rolling52Weeks" | "CalendarYear";
}

const ExportToExcel: React.FC<DownloadProps> = ({
  filename,
  exportPayload,
  exportEndpoint,
  DisableExport,
  onExportClick, 
  viewType,
}) => {
  const { t } = useTranslation(["common"]);
  const siteName = useSelector(
    (store: RootState) => store.appState.defaultSite
  );
  
  const handleDownload = () => {
    if (onExportClick) {
      onExportClick();
      return;
    }

    let payload = exportPayload ? { ...exportPayload } : {};
    if (viewType) {
      payload.viewType = viewType;
    }
    if (siteName) {
      payload.siteName = siteName;
    }

    ExportFile(exportEndpoint, filename, payload);
  };

  return (
    <Button
      className="custom-export-button"
      disabled={DisableExport === 0}
      variant="outlined"
      onClick={handleDownload}
      data-testid="export-btn"
      startIcon={<CloudDownloadIcon sx={{ color: colors.grey[800] }} />}
      sx={{
        minHeight: 40,
        fontSize: 13,
        marginRight: 1,
        color: colors.grey[800],
        border: `1px solid ${colors.grey[400]}`,
        boxShadow: "none",
        textTransform: "none",
        "&:hover": {
          border: `1px solid ${colors.grey[600]}`,
          backgroundColor: "transparent",
        },
        "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
          border: "none",
          "& .MuiOutlinedInput-notchedOutline": {
            border: "none",
          },
          ".MuiOutlinedInput-notchedOutline": {
            border: "none",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            border: "none",
          },
        },
      }}
    >
      {t("export", { ns: ["common"] })}
    </Button>
  );
};

export default ExportToExcel;
