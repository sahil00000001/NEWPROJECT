import { useState } from "react";
import Button from "@mui/material/Button";
import Tooltip from "@mui/material/Tooltip";
import InfoIcon from "@mui/icons-material/Info";
import UpdateIcon from "@mui/icons-material/Update";
import CleaningServicesOutlinedIcon from "@mui/icons-material/CleaningServicesOutlined";
import SettingsSuggestIcon from "@mui/icons-material/SettingsSuggest";
import EventNoteIcon from "@mui/icons-material/EventNote";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import Badge from "@mui/material/Badge";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import {
  Box,
  Divider,
  Drawer,
  IconButton,
  styled,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

import PlannerHistoryModal from "./PlannerHistoryDrawer";
import {
  cleanPlannerService,
  downloadServiceList,
  generatePlanService,
  planAheadService,
  resetPlanService,
} from "../providers/MaintenanceProviders";
import { RootState } from "../../../store/Store";
import { palette } from "../../../theme/palette";
import { langDefaultValues } from "../constants/PlannerConstants";

const colors = palette();

export const PlannerControls: React.FC<any> = ({
  onUpdateAll,
  pendingUpdateCount = 0,
  setRecallData,
  setPossibleUpdates,
  setTaskUpdateList,
  onRevertAll,
  onIndividualRevert,
}) => {
  const CustomDrawer = styled(Drawer)(() => ({
    width: "40%",
    flexShrink: 0,
    zIndex: 1300,
    "& .MuiDrawer-paper": {
      padding: "0px 0px 0px 0px",
      width: "40%",
      borderRadius: "8px",
    },
  }));

  const AdditionalInfoDrawer = styled(Drawer)(() => ({
    // flexShrink: 0,
    zIndex: 1300,
    "& .MuiDrawer-paper": {
      padding: "0px 0px 0px 0px",
      width: "25%",
      minWidth: "450px",
      borderRadius: "8px",
      "@media (max-width: 600px)": {
        borderRadius: "0px",
      },
    },
  }));

  const [open, setOpen] = useState<boolean>(false);
  const [showAdditionalInfo, setShowAdditionalInfo] = useState<boolean>(false);
  const { t } = useTranslation(["planner", "common"]);
  const siteName =
    useSelector((store: any) => store.appState)?.defaultSite ?? "";
  const defaultSiteID = useSelector(
    (store: RootState) => store.appState.defaultSiteID
  );
  const siteId = useSelector((store: any) => store.appState)?.currentSiteId;
  const historyData = useSelector((store: any) => store.PlannerState)?.history;

  const onShowAdditionalInfo = () => {
    setShowAdditionalInfo(true);
  };

  const onExport = () => {
    //TODO: add loader
    downloadServiceList(siteName);
  };
  const onClean = () => {
    cleanPlannerService(defaultSiteID);
  };
  const onPlanAhead = async () => {
    await planAheadService(siteId);
    setRecallData((prev: boolean) => !prev);
  };
  const onReset = () => {
    resetPlanService(siteName);
  };
  const onGenerate = () => {
    generatePlanService(siteId);
  };

  return (
    <>
      <div className="space-y-4 planner-controls">
        <div className="button-controls">
          <Tooltip title={t("plannerInfoTooltip", { ns: "planner" })}>
            <InfoIcon className="info-icon" onClick={onShowAdditionalInfo} />
          </Tooltip>
          {showAdditionalInfo && (
            <AdditionalInfoDrawer
              anchor={"right"}
              open={showAdditionalInfo}
              onClose={(_, reason) => {
                if (reason !== "backdropClick") {
                  setShowAdditionalInfo(false);
                }
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  height: "100%",
                  overflow: "hidden",
                  backgroundColor: colors.common.white,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    backgroundColor: colors.common.white,
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "16px 13px 13px 13px",
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    {" "}
                    <InfoIcon
                      fontSize="small"
                      className="info-icon"
                      sx={{ cursor: "unset" }}
                    />
                    <Typography sx={{ fontWeight: "bold" }}>
                      {t("plannerOverview", { ns: "planner" })}
                    </Typography>
                  </Box>
                  <IconButton onClick={() => setShowAdditionalInfo(false)}>
                    <CloseIcon />
                  </IconButton>
                </Box>
                <Divider />
                <Box sx={{ p: 3, maxWidth: 600, backgroundColor: "#fff" }}>
                  <Typography
                    variant="subtitle2"
                    sx={{
                      color: '#f59e0b', fontSize: '1rem', fontWeight: 600, mb: 1 }}
                  >
                    {t("planAhead", { ns: "planner" }) + ":"}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 3, color: "#333" }}>
                    {t("planAheadInfo", { ns: "planner" })}
                  </Typography>

                  <Typography
                    variant="subtitle2"
                    sx={{ color: "#317e5a", fontSize: '1rem', fontWeight: 600, mb: 1 }}
                  >
                    {t("generate", { ns: "planner" })+":"}
                  </Typography>
                  <Typography variant="body2" sx={{ color: "#333" }}>
                    {t("generateInfo", { ns: "planner" })}
                  </Typography>
                </Box>
              </Box>
            </AdditionalInfoDrawer>
          )}
          {false && (
            <Button
              variant="contained"
              size="small"
              className="excel-button"
              onClick={onExport}
            >
              {t("exportToExcel", { ns: "planner" })}
            </Button>
          )}
          <Button
            //icon
            startIcon={<CleaningServicesOutlinedIcon />}
            size="small"
            className="clean-button"
            onClick={onClean}
            variant="contained"
          >
            {t("cleanPlanner", { ns: "planner" })}
          </Button>
          <Button
            startIcon={<EventNoteIcon />}
            size="small"
            className="plan-ahead-button"
            onClick={onPlanAhead}
            variant="contained"
          >
            {t("planAhead", { ns: "planner" })}
          </Button>
          {false && (
            <Button
              startIcon={<RestartAltIcon />}
              size="small"
              className="reset-button"
              onClick={onReset}
              variant="contained"
            >
              {t("resetPlan", { ns: "planner" })}
            </Button>
          )}
          <Button
            startIcon={<SettingsSuggestIcon />}
            size="small"
            className="generate-button"
            onClick={onGenerate}
            variant="contained"
          >
            {t("generate", { ns: "planner" })}
          </Button>
          {false && (
            <Button
              size="small"
              className="update-button"
              onClick={onUpdateAll}
              variant="contained"
              disabled={pendingUpdateCount === 0}
              style={{
                backgroundColor: pendingUpdateCount === 0 ? "" : "#FA4616",
                color: "white",
              }}
            >
              {t("updatePlanner", {
                ns: "planner",
                defaultValue: langDefaultValues.UPDATE_PLANNER,
              })}
            </Button>
          )}
          <Button
            size="small"
            className="update-button"
            onClick={() => setOpen(true)}
            variant="contained"
            disabled={pendingUpdateCount === 0}
            startIcon={
              pendingUpdateCount > 0 ? (
                <Badge badgeContent={pendingUpdateCount} color="error">
                  <UpdateIcon />
                </Badge>
              ) : (
                <UpdateIcon />
              )
            }
            style={{
              backgroundColor: pendingUpdateCount === 0 ? "" : "#FA4616",
              color: "white",
              minWidth: "auto",
            }}
          ></Button>
        </div>
        {/*// !NOTE: we are hiding this for now. */}
        {false && (
          <div className="legend">
            <div className="legend-item">
              <div className="legend-color legend-color-generated"></div>
              <span>{t("generated", { ns: "planner" })}</span>
            </div>
            <div className="legend-item">
              <div className="legend-color legend-color-planned"></div>
              <span>{t("planned", { ns: "planner" })}</span>
            </div>
            <div className="legend-item">
              <div className="legend-color legend-color-approved"></div>
              <span>{t("approved", { ns: "planner" })}</span>
            </div>
            <div className="legend-item">
              <div className="legend-color legend-color-forecast"></div>
              <span>{t("forecast", { ns: "planner" })}</span>
            </div>
            <div className="legend-item">
              <div className="legend-color legend-color-conflict"></div>
              <span>{t("conflict", { ns: "planner" })}</span>
            </div>
          </div>
        )}
      </div>
      <CustomDrawer
        anchor="right"
        open={open}
        onClose={() => setOpen(false)}
        sx={{
          "& .MuiDrawer-paper": {
            width: "40%",
            backgroundColor: "#fafafa",
            padding: 0,
          },
        }}
      >
        <PlannerHistoryModal
          open={open}
          onClose={() => setOpen(false)}
          historyData={historyData}
          setRecallData={setRecallData}
          onUpdateAll={onUpdateAll}
          setPossibleUpdates={setPossibleUpdates}
          setTaskUpdateList={setTaskUpdateList}
          onRevertAll={onRevertAll}
          onIndividualRevert={onIndividualRevert}
        />
      </CustomDrawer>
    </>
  );
};
export default PlannerControls;
