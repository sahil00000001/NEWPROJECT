import {
  Table,
  TableBody,
  TableContainer,
  TableHead,
  Paper,
  Box,
  TableRow,
  TableCell,
} from "@mui/material";
import "./CollapsibleTableStyles.css";
import { createContext, memo, useCallback, useMemo } from "react";
import { ColDef, TOOGLE_COLUMN } from "./constants/CollapsibleTableConstants";
import CustomPagination from "./components/CustomPagination";
import CustomRow from "./components/CustomRow";
import TableHeaderRow from "./components/TableHeaderRow";
import useColumnResizing from "./handler/ColumnResizingHandler";

export const ColumnWidthsContext = createContext<Map<string, number>>(
  new Map<string, number>()
);

const CollapsibleTable = memo(
  ({
    tableInfo,
    handleRowExpand,
  }: {
    tableInfo?: any;
    handleRowExpand?: any;
  }) => {
    const initialColumns = tableInfo?.columns ?? [];
    const initialRows = tableInfo?.data ?? [];
    const { paginationData, setPagination } = tableInfo?.paginationProps;
    const showColumns = tableInfo?.columnVisibilityModel;

    const columns: ColDef[] = [TOOGLE_COLUMN, ...initialColumns];

    const { columnWidths, handleMouseDown } = useColumnResizing(
      columns,
      showColumns
    );

    const paginationProps = useMemo(
      () => ({ ...paginationData }),
      [paginationData]
    );

    const data = initialRows;

    const handlePageChange = useCallback((_e: any, v: any) => {
      setPagination((prev: any) => {
        return { ...prev, page: v };
      });
    }, []);  
    const handleRowsPerPageChange = useCallback((e: any) => {
      setPagination((prev: any) => {
        return {
          ...prev,
          page:0,
          rowsPerPage: parseInt(e.target.value, 10),
        };
      });
    }, []);

    const handleSortChange = useCallback(({ sortOrder, sortColumn }: any) => {
      setPagination((prev: any) => {
        return {
          ...prev,
          sortColumn: sortColumn,
          sortOrder: sortOrder,
        };
      });
    }, []);

    function CustomNoRowsOverlay() {
      return (
        <div
          style={{ display: "relative" }}
        >
          <img src={"/image/generic/no-data.svg"} alt="No Data" />
          {!tableInfo?.showLoader && (
            <p style={{ marginRight: "36px", marginTop: "-30px" }}>
        {tableInfo?.noDataMessage || "No Records Available"}
            </p>
          )}
        </div>
      );
    }

    return (
      <ColumnWidthsContext.Provider value={columnWidths}>
        <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
          <TableContainer className="tableContainer" component={Paper}>
            <Table
              stickyHeader
              aria-label="collapsible table"
              className="collapsibleTable"
            >
              <TableHead
                className="tableHeader"
                style={{ tableLayout: "fixed" }}
              >
                <TableHeaderRow
                  columns={columns}
                  columnWidths={columnWidths}
                  showColumns={showColumns}
                  handleMouseDown={handleMouseDown}
                  handleSortChange={handleSortChange}
                />
              </TableHead>
              {(!data || data?.length === 0) ? (
                <TableRow
                  sx={{ position: "absolute", top: "50%", left: "43%" }}
                >
                  <TableCell
                    colSpan={tableInfo.columns.length + 2}
                    align="center"
                  >
                    {CustomNoRowsOverlay()}
                  </TableCell>
                </TableRow>
              ) : (
                <TableBody>
                  {data.map((row: any) => (
                    <CustomRow
                      key={row.id}
                      row={row}
                      columns={columns}
                      showColumns={showColumns}
                      isParent={true}
                      handleRowExpand={handleRowExpand}
                    />
                  ))}
                </TableBody>
              )}
            </Table>
          </TableContainer>
          <CustomPagination
            totalCount={paginationProps.totalCount}
            page={paginationProps.page}
            paginationOptions={paginationProps.paginationOptions}
            rowsPerPage={paginationProps.rowsPerPage}
            onPageChange={handlePageChange}
            onRowsPerPageChange={handleRowsPerPageChange}
          />
        </Box>
      </ColumnWidthsContext.Provider>
    );
  }
);

export default CollapsibleTable;
