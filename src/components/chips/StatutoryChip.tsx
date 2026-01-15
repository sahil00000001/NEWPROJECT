import React from "react";
import { Chip } from "@mui/material";
import {
  NON_STATUARY,
  STATUARY,
} from "../../products/yondrOne/assets/constants/AssetsConstants";
import { palette } from "../../theme/palette";
import CustomTooltip from "../Tooltip/portalTooltip";

interface StatutoryChipProps {
  value: boolean;
}

const StatutoryChip: React.FC<StatutoryChipProps> = ({ value }) => {
  const colors = palette();
  if (value == null) {
    return <div>-</div>;
  }
  return (
    <CustomTooltip value={value ? STATUARY : NON_STATUARY} isText={false}>
      <Chip
        label={value ? STATUARY : NON_STATUARY}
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

export { StatutoryChip };
