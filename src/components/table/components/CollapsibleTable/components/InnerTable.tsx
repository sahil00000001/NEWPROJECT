import { Table, TableBody, TableHead } from "@mui/material";
import { memo, useCallback, useContext, useState } from "react";
import {
  ColDef,
  INNER_TABLE_INITIAL_ROWS_PER_PAGE,
  PAGINATION_OPTIONS,
} from "../constants/CollapsibleTableConstants";
import CustomPagination from "./CustomPagination";
import CustomRow from "./CustomRow";
import TableHeaderRow from "./TableHeaderRow";
import { ColumnWidthsContext } from "../CollapsibleTable";

const InnerTable = memo(
  ({
    columns,
    childData,
    showColumns,
  }: {
    columns: ColDef[];
    childData: any;
    showColumns: any;
  }) => {
    const [paginationProps, setPaginationProps] = useState({
      totalCount: childData.length,
      page: 0,
      rowsPerPage: INNER_TABLE_INITIAL_ROWS_PER_PAGE,
      paginationOptions: PAGINATION_OPTIONS,
    });

    const data = childData.slice(
      paginationProps.page * paginationProps.rowsPerPage,
      (paginationProps.page + 1) * paginationProps.rowsPerPage
    );
    const columnWidths: Map<string, number> = useContext(ColumnWidthsContext);

    const handlePageChange = useCallback((_e: any, v: any) => {
      setPaginationProps((prev) => {
        return { ...prev, page: v };
      });
    }, []);
    const handleRowsPerPageChange = useCallback((e: any) => {
      setPaginationProps((prev) => {
        return {
          ...prev,
          page:0,
          rowsPerPage: parseInt(e.target.value, 10),
        };
      });
    }, []);

    return (
      <>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ overflowY: "auto", overflowX: "auto" }}>
            <Table
              stickyHeader
              aria-label="collapsible table"
              className="collapsibleTable"
            >
              <TableHead
                className="tableHeader"
                style={{ tableLayout: "fixed" }}
                sx={{ visibility: "collapse" }}
              >
                <TableHeaderRow
                  columns={columns}
                  columnWidths={columnWidths}
                  showColumns={showColumns}
                />
              </TableHead>
              <TableBody>
                {data.map((childRow: any) => {
                  return (
                    <CustomRow
                      key={childRow?.id}
                      columns={columns}
                      showColumns={showColumns}
                      row={childRow}
                      isParent={false}
                    />
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {paginationProps.totalCount > 10 && (
            <div
              style={{
                position: "sticky",
                bottom: 0,
                left: 0,
                background: "#f6f6f6",
              }}
            >
              <CustomPagination
                totalCount={paginationProps.totalCount}
                page={paginationProps.page}
                paginationOptions={paginationProps.paginationOptions}
                rowsPerPage={paginationProps.rowsPerPage}
                onPageChange={handlePageChange}
                onRowsPerPageChange={handleRowsPerPageChange}
                styles={{ justifyContent: "start" }}
              />
            </div>
          )}
        </div>
      </>
    );
  }
);

export default InnerTable;
