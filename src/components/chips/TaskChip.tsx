import React from "react";
import { Chip } from "@mui/material";
import { palette } from "../../theme/palette";
import CustomTooltip from "../Tooltip/portalTooltip";

interface TaskChipProps {
  value: string | boolean;
}
const color = palette();
const TaskChip: React.FC<TaskChipProps> = ({ value }) => {
  const isVendor =
    typeof value === "string" ? value.toUpperCase() === "VENDOR" : value;

  return (
    <CustomTooltip value={isVendor ? "VENDOR" : "IN-HOUSE"} isText={false}>
      <Chip
        label={isVendor ? "VENDOR" : "IN-HOUSE"}
        color={isVendor ? "primary" : "info"}
        sx={{
          color: isVendor
            ? color.taskColor.vendor_text
            : color.taskColor.inhouse_text,
          borderColor: isVendor
            ? color.taskColor.vendor_text
            : color.taskColor.inhouse_text,
          backgroundColor: isVendor
            ? color.taskColor.vendor_background
            : color.taskColor.inhouse_background,
        }}
      />
    </CustomTooltip>
  );
};

export { TaskChip };
