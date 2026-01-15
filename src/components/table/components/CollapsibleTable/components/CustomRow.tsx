import {
  TableRow,
  TableCell,
  IconButton,
  Typography,
  Chip,
} from "@mui/material";
import { chips } from "../../../../../theme/palette";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import { memo, useCallback, useState } from "react";
import CustomCell from "./CustomCell";
import {
  INNER_TABLE_HEIGHT,
  TOOGLE,
} from "../constants/CollapsibleTableConstants";
import InnerTable from "./InnerTable";
import { BusinessCriticalChip } from "../../../../chips/businessCriticalChip";
import { ACTIVE } from "../../../../../products/yondrOne/assets/constants/AssetsConstants";
import CustomTooltip from "../../../../Tooltip/portalTooltip";

const CustomRow = memo(
  ({
    row,
    isParent,
    columns,
    showColumns,
    handleRowExpand,
  }: {
    row: any;
    isParent: boolean;
    showColumns: any;
    columns?: any;
    handleRowExpand?: any;
  }) => {
    const [open, setOpen] = useState(false);
    const [childData, setChildData] = useState<any[]>([]);

    const hasChildren = row?.childCount > 0;
    const onExpandBtnClick = useCallback(async () => {
      if (!hasChildren) return;
      if (!open) {
        let childrowsare = (await handleRowExpand(row.id)) ?? [];
        setChildData(childrowsare);
      }
      setOpen(!open);
    }, [open, row.id, hasChildren]);

    let lastColumn = null;
    for (let key in showColumns) {
      if (showColumns[key] === true) {
        lastColumn = key;
      }
    }

    return (
      <>
        <TableRow
          className={isParent ? "outerTableRow" : "innerTableRow"}
          sx={{
            backgroundColor: open ? " #edf3fb" : "#fafdff",
          }}
        >
          {isParent ? (
            <TableCell className="tableCell" component="td" scope="row">
              {hasChildren && (
                <IconButton
                  aria-label="expand row"
                  size="small"
                  onClick={onExpandBtnClick}
                >
                  {open ? (
                    <KeyboardArrowDownIcon />
                  ) : (
                    <KeyboardArrowRightIcon />
                  )}
                </IconButton>
              )}
            </TableCell>
          ) : (
            <CustomCell key={TOOGLE} />
          )}

          {columns?.map((column: any) => {
            const cellAttribute = column?.field;
            const cellValue = row?.[cellAttribute];

            if (
              isParent &&
              cellAttribute === "assetName" &&
              showColumns?.[cellAttribute]
            ) {
              return (
                <TableCell
                  className="tableCell"
                  component="td"
                  scope="row"
                  sx={{
                    ...(!(lastColumn === cellAttribute) && {
                      width: 0,
                      minWidth: 0,
                      maxWidth: 0,
                    }),
                  }}
                  key={cellAttribute}
                >
                  {
                    <div style={{ display: "flex", flexDirection: "row" }}>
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
                      {hasChildren && (
                        <>
                          &nbsp;&nbsp;
                          {"(" + row?.childCount + ")"}
                        </>
                      )}
                    </div>
                  }
                </TableCell>
              );
            }

            if (
              cellAttribute === "businessCritical" &&
              showColumns?.[cellAttribute]
            ) {
              return (
                <TableCell
                  className="tableCell"
                  component="td"
                  scope="row"
                  sx={{
                    ...(!(lastColumn === cellAttribute) && {
                      width: 0,
                      minWidth: 0,
                      maxWidth: 0,
                    }),
                  }}
                  key={cellAttribute}
                >
                  {cellValue !== undefined && cellValue !== null && (
                    <BusinessCriticalChip value={cellValue} />
                  )}
                </TableCell>
              );
            }

            if (cellAttribute === "status" && showColumns?.[cellAttribute]) {
              return (
                <TableCell
                  className="tableCell"
                  component="td"
                  scope="row"
                  sx={{
                    ...(!(lastColumn === cellAttribute) && {
                      width: 0,
                      minWidth: 0,
                      maxWidth: 0,
                    }),
                  }}
                  key={cellAttribute}
                >
                  {cellValue !== undefined && cellValue !== null && (
                    <CustomTooltip
                      value={cellValue === ACTIVE ? "Active" : "Inactive"}
                      isText={false}
                    >
                      <Chip
                        label={cellValue === ACTIVE ? "Active" : "Inactive"}
                        sx={{
                          backgroundColor:
                            cellValue === ACTIVE
                              ? chips.successBg
                              : chips.errorBg,
                          color:
                            cellValue === ACTIVE
                              ? chips.successText
                              : chips.errorText,
                          "& .MuiChip-label": {
                            color:
                              cellValue === ACTIVE
                                ? chips.successText
                                : chips.errorText,
                          },
                        }}
                      />
                    </CustomTooltip>
                  )}
                </TableCell>
              );
            }

            if (
              cellAttribute !== "id" &&
              cellAttribute !== TOOGLE &&
              showColumns?.[cellAttribute]
            ) {
              return (
                <CustomCell
                  key={cellAttribute}
                  cellValue={cellValue}
                  last={lastColumn === cellAttribute}
                  date={column?.date}
                />
              );
            }
          })}
        </TableRow>

        {isParent && hasChildren && open && (
          <TableRow>
            <TableCell
              colSpan={999}
              sx={{
                padding: 0,
                position: "relative",
                zIndex: 1,
              }}
            >
              <div
                style={{
                  maxHeight: INNER_TABLE_HEIGHT,
                  overflowY: "auto",
                  overflowX: "auto",
                }}
              >
                <InnerTable
                  columns={columns}
                  childData={childData}
                  showColumns={showColumns}
                />
              </div>
            </TableCell>
          </TableRow>
        )}
      </>
    );
  }
);

export default CustomRow;
