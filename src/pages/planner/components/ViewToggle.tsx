import React from "react";
import { ButtonGroup, Button } from "@mui/material";
import { useTranslation } from "react-i18next";

export type ViewType = "day" | "week" | "month";

interface ViewToggleProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  className?: string;
}

const ViewToggle: React.FC<ViewToggleProps> = ({
  currentView,
  onViewChange,
  className,
}) => {
  const { t } = useTranslation(["planner", "common"]);

  return (
    <div
      style={{ display: "none" }}
      className={`view-toggle-container ${className || ""}`}
    >
      <ButtonGroup variant="outlined" size="small">
        <Button
          onClick={() => onViewChange("day")}
          variant={currentView === "day" ? "contained" : "outlined"}
          className={currentView === "day" ? "active-view" : ""}
        >
          {t("Day", { ns: "common", defaultValue: "Day" })}
        </Button>
        <Button
          onClick={() => onViewChange("week")}
          variant={currentView === "week" ? "contained" : "outlined"}
          className={currentView === "week" ? "active-view" : ""}
        >
          {t("Week", { ns: "common", defaultValue: "Week" })}
        </Button>
        <Button
          onClick={() => onViewChange("month")}
          variant={currentView === "month" ? "contained" : "outlined"}
          className={currentView === "month" ? "active-view" : ""}
        >
          {t("Month", { ns: "common", defaultValue: "Month" })}
        </Button>
      </ButtonGroup>
    </div>
  );
};

export default ViewToggle;
