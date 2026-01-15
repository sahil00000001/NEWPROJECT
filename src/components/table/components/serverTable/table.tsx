import * as React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Checkbox,
} from "@mui/material";
import "./table.scss";
import ClientSidePagination from "../pagination/Pagination";
import SearchBar from "../searchbar/Searchbar";
import TableHandler from "./handlers/TableHandlers";

const CommonTable: React.FC<any> = ({ tableInfo }) => {
  const {
    data,
    totalPages,
    handlePageChange,
    currentPage,
    handleCheckboxToggle,
    selectedRows,
    handleSelectAll,
    handleSearch
  } = TableHandler(tableInfo.data);

  return (
    <>
  
        <>
          {tableInfo.search && <SearchBar handleSearch={handleSearch} />}
          <TableContainer component={Paper}>
            <Table aria-label="simple table">
              <TableHead>
                <TableRow>
                  {tableInfo.checkBox && (
                    <TableCell align="left" width={10}>
                      <Checkbox
                        onChange={() => handleSelectAll(tableInfo.data)}
                      />
                    </TableCell>
                  )}
                  {tableInfo.columns.map((column: any) => (
                    <TableCell
                      key={column.property}
                      align={column.align || "left"}
                      className={column.isVisible ? "" : "hidden-cell"}
                      width={column.colWidth}
                    >
                      {column.label}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              {data.length > 0 && (
                <>
              <TableBody>
                {data.map((rowData: any, rowIndex: number) => (
                  <TableRow key={rowIndex}>
                    {tableInfo.checkBox && (
                      <TableCell align="left">
                        <Checkbox
                          checked={selectedRows.some(
                            (row) => row.id === rowData.id
                          )}
                          onChange={() => handleCheckboxToggle(rowData)}
                        />
                      </TableCell>
                    )}
                    {tableInfo.columns.map((column: any) => (
                      <TableCell
                        key={column.property}
                        align={column.align || "left"}
                        className={column.isVisible ? "" : "hidden-cell"}
                      >
                        {rowData[column.property]}
                      </TableCell>
                    ))}
                    <TableCell align="left" width={10}>
                      {/* {actionsColumn.map((action, key) => (

                  ))} */}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
              </> )}
            </Table>
          </TableContainer>
          
            <ClientSidePagination
              showPagination={tableInfo.pagination}
              totalPages={totalPages}
              currentPage={currentPage}
              handlePageChange={handlePageChange}
            />
          
        </>
      
    </>
  );
};

export default CommonTable;
