import React from "react";
import { Chip, ChipProps } from "@mui/material";
import { TICKET_STATUS_CONFIG } from "../../pages/tickets/constants/TicketsConstants";

interface StatusChipProps extends Omit<ChipProps, "label"> {
  status: string;
  customLabel?: string;
  fallbackColor?:
    | "default"
    | "primary"
    | "secondary"
    | "error"
    | "info"
    | "success"
    | "warning";
  wordBreak?: boolean;
}

const StatusChip: React.FC<StatusChipProps> = ({
  status,
  customLabel,
  fallbackColor = "default",
  size = "small",
  variant = "filled",
  wordBreak = false,
  ...chipProps
}) => {
  if (!status) {
    return <span>-</span>;
  }

  const config = TICKET_STATUS_CONFIG[status];

  const label = (customLabel || status).toUpperCase();

  if (config) {
    return (
      <Chip
        label={label}
        size={size}
        className="status-chip"
        variant={variant}
        sx={{
          backgroundColor: config.backgroundColor,
          color: config.color,
          border: `1px solid ${config.borderColor}`,
          textTransform: "capitalize",
          "&:hover": {
            backgroundColor: config.hoverColor || config.backgroundColor,
          },
        }}
        {...chipProps}
      />
    );
  }

  return (
    <Chip
      label={label}
      color={fallbackColor}
      size={size}
      variant={variant}
      {...chipProps}
    />
  );
};

export default StatusChip;
