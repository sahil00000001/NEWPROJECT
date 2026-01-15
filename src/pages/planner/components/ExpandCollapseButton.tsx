import React from "react";
import { Button, CircularProgress, Backdrop } from "@mui/material";
import UnfoldLessIcon from "@mui/icons-material/UnfoldLess";
import UnfoldMoreIcon from "@mui/icons-material/UnfoldMore";
import { useTranslation } from "react-i18next";
import { gantt } from "@dhx/gantt";

import { ExpandCollapseButtonProps } from "../models/PlannerModel";
import { palette } from "../../../theme/palette";

const colors = palette();

const ExpandCollapseButton: React.FC<ExpandCollapseButtonProps> = ({
  isExpanded,
  setIsExpanded,
  disabled,
}) => {
  const [isLoading, setIsLoading] = React.useState(false);
  const { t } = useTranslation(["planner", "common"]);

  const LoaderOverlay = () => (
    <div
      style={{
        position: "absolute",
        top: "0px",
        right: "0px",
        width: "100%",
        height: "100%",
      }}
    >
      <div style={{ display: "block", position: "relative" }}>
        <Backdrop
          sx={{
            color: colors.common.white,
            zIndex: (theme: any) => theme.zIndex.drawer + 1,
          }}
          open={true}
        >
          <CircularProgress sx={{ color: colors.common.white }} />
        </Backdrop>
      </div>
    </div>
  );

  const toggleExpandCollapse = async () => {
    if (!isExpanded) {
      setTimeout(() => {
        setIsLoading(true);
        gantt.batchUpdate(function () {
          gantt.eachTask(function (task) {
            if (task.id.startsWith("type")) {
              gantt.open(task.id);
            }
          });
        });
        setIsExpanded(true);
        setIsLoading(false);
      }, 0);
    } else {
      setTimeout(() => {
        setIsLoading(true);
        gantt.batchUpdate(function () {
          gantt.eachTask(function (task) {
            if (task.id.startsWith("type")) {
              gantt.close(task.id);
            }
          });
        });
        setIsExpanded(false);
        setIsLoading(false);
      }, 0);
    }
  };
  return (
    <>
      {isLoading && <LoaderOverlay />}
      <Button
        variant="outlined"
        size="small"
        onClick={toggleExpandCollapse}
        className={`expand-collapse-button`}
        startIcon={isExpanded ? <UnfoldLessIcon /> : <UnfoldMoreIcon />}
        disabled={disabled}
        sx={{
          "&.Mui-disabled": {
            opacity: 0.5,
          },
        }}
      >
        {isExpanded
          ? t("collapseAll", { ns: "planner" })
          : t("expandAll", { ns: "planner" })}
      </Button>
    </>
  );
};

export default ExpandCollapseButton;
