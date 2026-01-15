import React from "react";
import { Chip } from "@mui/material";
import {
  CRITICAL,
  NON_CRITICAL,
} from "../../pages/tickets/constants/TicketsConstants";
import { palette } from "../../theme/palette";
import CustomTooltip from "../Tooltip/portalTooltip";

interface BusinessCriticalChipProps {
  value: boolean;
}

const BusinessCriticalChip: React.FC<BusinessCriticalChipProps> = ({
  value,
}) => {
  const colors = palette();
  if (value == null) {
    return <div>-</div>;
  }
  return (
    <CustomTooltip value={value ? CRITICAL : NON_CRITICAL} isText={false}>
      <Chip
        label={value ? CRITICAL : NON_CRITICAL}
        sx={{
          backgroundColor: value
            ? colors.chips.errorBg
            : colors.chips.successBg,
          color: value ? colors.chips.errorText : colors.chips.successText,
          "& .MuiChip-label": {
            lineHeight: "1.2",
          },
        }}
      />
    </CustomTooltip>
  );
};
export { BusinessCriticalChip };
