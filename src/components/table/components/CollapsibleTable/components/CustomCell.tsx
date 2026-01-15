import { TableCell, Typography } from "@mui/material";
import { memo } from "react";
import { FormattedDateTimeGrid } from "../../../../DateDropDown/DateDropDown";
import CustomTooltip from "../../../../Tooltip/portalTooltip";
import { LAST_COL_WIDTH } from "../constants/CollapsibleTableConstants";

const CustomCell = memo(
  ({ cellValue, last , date = false}: { cellValue?: any; last?: boolean ; date?:boolean}) => {
    return (
      <TableCell
        className="tableCell"
        component="td"
        scope="row"
        sx={{
          width: last ? LAST_COL_WIDTH : 0,
          minWidth: last ? LAST_COL_WIDTH : 0,
          maxWidth: last ? LAST_COL_WIDTH : 0,
          // ...(!last && { width: 0, minWidth: 0, maxWidth: 0 }),
        }}
      >
        {cellValue !== undefined && cellValue !== null ? (
          !date ? (
            <CustomTooltip value={cellValue}>
              <Typography
                sx={{
                  textWrap: "nowrap",
                  whiteSpace: "nowrap",
                  textOverflow: "ellipsis",
                  overflow: "hidden",
                }}
              >
                {cellValue}
              </Typography>
            </CustomTooltip>
          ) : (

              <FormattedDateTimeGrid date={new Date(cellValue)} />

          )
        ) : (
          <span className="innerTableLeftBorder"></span>
        )}
      </TableCell>
    );
  }
);

export default CustomCell;
