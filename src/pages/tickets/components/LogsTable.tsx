import React, { useState } from "react";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import CustomTooltip from "../../../components/Tooltip/portalTooltip";
import { palette } from "../../../theme/palette";
import { useThemeContext } from "../../../theme/ThemeProvider";
import { useTranslation } from "react-i18next";

const LogsTable = ({
  data,
  columns,
  formatDate,
  onCheckboxChange,
  showTooltip,
}: any) => {
  const [order, setOrder] = useState("desc");
  const [orderBy, setOrderBy] = useState("createdOn");
  const colors = palette();
  const { mode } = useThemeContext();
  const currentTheme = colors.tableheader[mode] || colors.header.default;
  const { t } = useTranslation(["AllTickets", "common"]);

  // Pagination state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handleRequestSort = (property: React.SetStateAction<string>) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
  };

  // Sorting helpers
  function descendingComparator(a: any, b: any, orderBy: string) {
    let aValue = a[orderBy];
    let bValue = b[orderBy];

    if (typeof aValue === "string" && typeof bValue === "string") {
      aValue = aValue.toLowerCase();
      bValue = bValue.toLowerCase();
    }

    if (bValue < aValue) return -1;
    if (bValue > aValue) return 1;
    return 0;
  }

  function getComparator(order: string, orderBy: string) {
    return order === "desc"
      ? (a: any, b: any) => descendingComparator(a, b, orderBy)
      : (a: any, b: any) => -descendingComparator(a, b, orderBy);
  }

  function stableSort(array: any[], comparator: any) {
    const stabilizedThis = array.map((el, index) => [el, index]);
    stabilizedThis.sort((a, b) => {
      const order = comparator(a[0], b[0]);
      if (order !== 0) return order;
      return a[1] - b[1];
    });
    return stabilizedThis.map((el) => el[0]);
  }

  const sortedData = stableSort(data, getComparator(order, orderBy));

  // Pagination slice
  const paginatedData = sortedData.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const totalPages = Math.ceil(data.length / rowsPerPage);

  const renderCellContent = (row: any, columnId: string) => {
    switch (columnId) {
      case "createdOn":
        return formatDate(row[columnId], true);
      case "published":
        const checkbox = (
          <input
            type="checkbox"
            checked={row[columnId] ?? false}
            readOnly={showTooltip}
            disabled={showTooltip}
            onChange={(e) => {
              if (onCheckboxChange && !showTooltip) {
                onCheckboxChange(e.target.checked, row.id);
              }
            }}
            style={{
              width: "18px",
              height: "18px",
              cursor: showTooltip ? "not-allowed" : "pointer",
              accentColor: "#2563eb",
              opacity: showTooltip ? 0.5 : 1,
            }}
          />
        );
        return showTooltip ? (
          <CustomTooltip
            value={t("visitlogsSection", {
              ns: ["AllTickets"],
            })}
            alwaysShow={true}
            isText={false}
          >
            <span>{checkbox}</span>
          </CustomTooltip>
        ) : (
          checkbox
        );
      default:
        return row[columnId] || "-";
    }
  };
  // Pagination handlers
  const handleChangePage = (newPage: number) => {
    if (newPage >= 0 && newPage < totalPages) {
      setPage(newPage);
    }
  };

  const handleChangeRowsPerPage = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  };

  // Pagination component
  const renderPagination = () => {
    const startItem = data.length > 0 ? page * rowsPerPage + 1 : 0;
    const endItem = Math.min((page + 1) * rowsPerPage, data.length);

    return (
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          backgroundColor: "#f9fafb",
          borderTop: "1px solid #e5e7eb",
          padding: "0px 0px",
          fontSize: "14px",
          color: "#6b7280",
        }}
      >
        {/* Page info and navigation */}
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <span>Items per page</span>
          <select
            value={rowsPerPage}
            onChange={handleChangeRowsPerPage}
            style={{
              padding: "4px 8px",
              border: "unset",
              borderRadius: "4px",
              backgroundColor: "#fff",
              fontSize: "14px",
              color: "#374151",
            }}
          >
            {[5, 10, 50, 100].map((rowsCount) => (
              <option key={rowsCount} value={rowsCount}>
                {rowsCount}
              </option>
            ))}
          </select>
          <span>
            {startItem}–{endItem} of {data.length}
          </span>

          <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <button
              type="button"
              onClick={() => handleChangePage(page - 1)}
              disabled={page === 0}
              style={{
                padding: "6px",
                border: "unset",
                borderRadius: "4px",
                backgroundColor: "transparent",
                cursor: page === 0 ? "not-allowed" : "pointer",
                opacity: page === 0 ? 0.5 : 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ChevronLeftIcon style={{ fontSize: "25px", color: "#333" }} />
            </button>

            <button
              type="button"
              onClick={() => handleChangePage(page + 1)}
              disabled={page >= totalPages - 1 || data.length === 0}
              style={{
                padding: "6px",
                border: "transparent",
                borderRadius: "4px",
                backgroundColor: "transparent",
                cursor:
                  page >= totalPages - 1 || data.length === 0
                    ? "not-allowed"
                    : "pointer",
                opacity: page >= totalPages - 1 || data.length === 0 ? 0.5 : 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ChevronRightIcon style={{ fontSize: "25px" }} />
            </button>
          </div>
        </div>
      </div>
    );
  };
  return (
    <div
      style={{
        margin: "0 auto",
        backgroundColor: "#ffffff",
      }}
    >
      <div
        style={{
          backgroundColor: "#ffffff",
          boxShadow: "none",
          borderRadius: "8px",
          overflow: "hidden",
        }}
      >
        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
            }}
          >
            {/* Table Header */}
            <thead>
              <tr
                className="custom-row"
                style={{
                  backgroundColor: `${currentTheme.background}`,
                  color: `${currentTheme.text} !important`,
                }}
              >
                {columns?.map((column: any) => (
                  <th
                    key={column.id}
                    style={{
                      padding: "10px 10px",
                      textAlign: "left",
                      fontSize: "15px",
                      fontWeight: "500",
                      color: "#000",
                      letterSpacing: "0.05em",
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                      userSelect: "none",
                      borderBottom: "1px solid #e5e7eb",
                      transition: "background-color 0.2s",
                    }}
                    onClick={() => handleRequestSort(column.id)}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#f3f4f6";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = "";
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "flex-start",
                      }}
                    >
                      <span style={{ marginRight: "8px" }}>{column.label}</span>
                      <div style={{ display: "flex", flexDirection: "column" }}>
                        <KeyboardArrowUpIcon
                          style={{
                            fontSize: "12px",
                            color:
                              orderBy === column.id && order === "asc"
                                ? "#2563eb"
                                : "#9ca3af",
                          }}
                        />
                        <KeyboardArrowDownIcon
                          style={{
                            marginTop: "-4px",
                            fontSize: "12px",
                            color:
                              orderBy === column.id && order === "desc"
                                ? "#2563eb"
                                : "#9ca3af",
                          }}
                        />
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>

            {/* Table Body */}
            <tbody>
              {paginatedData?.length === 0 ? (
                <tr>
                  <td
                    colSpan={columns.length}
                    style={{
                      padding: "48px 24px",
                      textAlign: "center",
                      color: "#6b7280",
                      fontSize: "14px",
                      backgroundColor: "#ffffff",
                    }}
                  >
                    <div className="no-data">
                      <img src={"/image/generic/no-data.svg"} alt="No Data" />
                      <p>No Records Available</p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedData.map((row: any, index: number) => (
                  <tr
                    key={row.id || index}
                    style={{
                      backgroundColor:
                        index % 2 === 0 ? "#ffffff" : colors.grey[1200],
                      transition: "background-color 0.2s",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = "#f3f4f6";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor =
                        index % 2 === 0 ? "#ffffff" : "#f9fafb";
                    }}
                  >
                    {columns.map((column: any) => (
                      <td
                        key={column.id}
                        style={{
                          padding: "10px 10px",
                          textAlign: "left",
                          fontSize: "14px",
                          fontWeight: "400",
                          color: "#374151",
                          whiteSpace: "nowrap",
                          borderBottom: "1px solid #e5e7eb",
                        }}
                      >
                        {renderCellContent(row, column.id)}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls - Always visible */}
        {renderPagination()}
      </div>
    </div>
  );
};

export default LogsTable;
