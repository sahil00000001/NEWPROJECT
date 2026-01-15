import React from "react";
import { Chip } from "@mui/material";
import { palette } from "../../theme/palette";
import CustomTooltip from "../Tooltip/portalTooltip";

interface StatusChipProps {
  value: "PLANNED" | "CONFLICT" | "CANCELLED";
}
const color = palette();
const StatusChip: React.FC<StatusChipProps> = ({ value }) => {
  const getChipProps = (status: string) => {
    switch (status) {
      case "Planned":
        return {
          label: "PLANNED",
          color: "success" as const,
          style: { backgroundColor: color.chips.planned },
        };
      case "Conflict":
        return {
          label: "CONFLICT",
          color: "error" as const,
          style: { backgroundColor: color.chips.conflict },
        };
      case "Generated":
        return {
          label: "GENERATED",
          color: "warning" as const,
          style: { backgroundColor: color.chips.generated },
        };
      case "Cancelled":
        return {
          label: "CANCELLED",
          color: "error" as const,
          style: { backgroundColor: color.chips.cancelled },
        };
      default:
        return {
          label: "",
          color: "error" as const,
          style: { backgroundColor: color.plannerStatus.default },
        };
    }
  };

  const chipProps = getChipProps(value);

  return (
    <CustomTooltip value={chipProps.label} isText={false}>
      <Chip
        label={chipProps.label}
        color={chipProps.color}
        sx={chipProps.style}
      />
    </CustomTooltip>
  );
};

export { StatusChip };
