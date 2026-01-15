import { TableRow, TableCell, IconButton } from "@mui/material";
import { memo, useRef } from "react";
import {
  ColDef,
  // LAST_COL_WIDTH,
  SORT_OPTIONS,
  TABLE_HEADER_COLUMN_DONT_RESIZE,
  TOOGLE,
} from "../constants/CollapsibleTableConstants";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import CustomTooltip from "../../../../Tooltip/portalTooltip";

const TableHeaderRow = memo(
  ({
    columns,
    columnWidths,
    showColumns,
    handleMouseDown,
    handleSortChange,
  }: {
    columns: ColDef[];
    showColumns: any;
    columnWidths: Map<string, number>;
    handleMouseDown?: any;
    handleSortChange?: any;
  }) => {
    const sortOptions = SORT_OPTIONS;
    const sortData = useRef<[number, string]>([-1, ""]);

    // const [sort, setSort] = useState<[number, string] | null>(null);
    const handleSortClick = ([sortNum, sortField]: [number, string]) => {
      sortNum = sortField === sortData.current[1] ? Math.max(sortNum, 0) : 0;
      let sortType = sortOptions[sortNum];
      sortData.current = [sortNum, sortField];
      handleSortChange({ sortOrder: sortType, sortColumn: sortField });
    };

    // let lastColumn = null;
    // for (let key in showColumns) {
    //   if (showColumns[key] === true) {
    //     lastColumn = key;
    //   }
    // }
    return (
      <TableRow className="tableHeaderRow">
        <TableCell
          className="tableHeaderCell"
          sx={{
            width: columnWidths.get(TOOGLE),
            minWidth: columnWidths.get(TOOGLE),
            maxWidth: columnWidths.get(TOOGLE),
          }}
        />
        {columns.map((column: ColDef) => {
          if (showColumns?.[column?.field]) {
            return (
              <TableCell
                key={column?.field}
                className="tableHeaderCell"
                sx={{
                  ...(columnWidths.get(column.field) && {
                    width: columnWidths.get(column.field),
                    minWidth: columnWidths.get(column.field),
                    maxWidth: columnWidths.get(column.field),
                  }),
                }}
              >
                {handleMouseDown && (
                  <div className="columnCell">
                    <div
                      className="iconcontainer"
                      onClick={() => {
                        handleSortClick([
                          (sortData.current[0] + 1) % sortOptions.length,
                          column?.field,
                        ]);
                      }}
                    >
                      <CustomTooltip value={column?.headerName ?? ""}>
                        <span className="text-ellipsis">
                          {column?.headerName ?? ""}
                        </span>
                      </CustomTooltip>
                      <IconButton sx={{ padding: 0 }}>
                        {sortData.current[1] !== column.field ||
                        sortData.current[0] === -1 ||
                        sortOptions[sortData.current[0]] === "none" ? (
                          <ArrowUpwardIcon
                            fontSize="small"
                            className="sort-icon"
                            sx={{
                              display: "none",
                              opacity: 0,
                            }}
                          />
                        ) : sortOptions[sortData.current[0]] === "asc" ? (
                          <ArrowUpwardIcon
                            fontSize="small"
                            className="sort-icon"
                            sx={{ opacity: "1 !important" }}
                          />
                        ) : (
                          <ArrowDownwardIcon
                            fontSize="small"
                            className="sort-icon"
                            sx={{ opacity: "1 !important" }}
                          />
                        )}
                      </IconButton>
                    </div>

                    {!TABLE_HEADER_COLUMN_DONT_RESIZE.includes(
                      column.field
                    ) && (
                      // <div
                      //   className="columnSeparator"
                      //   onMouseDown={(e) => handleMouseDown(e, column.field)}
                      // >
                      //   |
                      // </div>
                      <div
                        className="column-separator-container"
                        onMouseDown={(e) => handleMouseDown(e, column.field)}
                      >
                        <div className="column-separator"></div>
                      </div>
                    )}
                  </div>
                )}
              </TableCell>
            );
          }
        })}
      </TableRow>
    );
  }
);

export default TableHeaderRow;
