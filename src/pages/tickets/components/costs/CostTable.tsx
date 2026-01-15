import React, { useState } from "react";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import "./../../../../components/table/components/clientTable/ClientTable.scss";
import { palette } from "../../../../theme/palette";
import { useSelector } from "react-redux";
import { RootState } from "../../../../store/Store";
import StatusChip from "../../../../components/chips/TicketChip";
import { useThemeContext } from "../../../../theme/ThemeProvider";
import "./../Tickets.scss";
import { useConfig } from "../../../../config/ConfigProvider";
import { NewFormattedDateTimeGrid } from "../../../../components/DateDropDown/DateDropDown";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import { Tooltip } from "@mui/material";
const CostStaticTable = ({
  data,
  columns,
  currencySymbol,
  actions,
  showFooter = true,
  formatDate,
}: any) => {
  const [order, setOrder] = useState("asc");
  const [orderBy, setOrderBy] = useState("purchaseOrder");
  const colors = palette();
  const { mode } = useThemeContext();
  const currentTheme = colors.tableheader[mode] || colors.header.default;
  const defaultSite = useSelector((state: RootState) => state.appState);
  // Pagination state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const handleRequestSort = (property: React.SetStateAction<string>) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
  };

  const cardDatamainState = useSelector(
    (store: any) => store.TicketsState.cardDatamainState
  );

  // Sorting helpers (unchanged)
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

  // Pagination slice:
  const paginatedData = sortedData.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const totalPages = Math.ceil(data.length / rowsPerPage);

  // Footer calculations
  const totalCost = data.reduce(
    (sum: any, row: { additionalCost: any }) => sum + (row.additionalCost || 0),
    0
  );
  const avgCost = totalCost / data.length;
  const footerData = {
    totalCost,
    avgCost: Math.round(avgCost * 100) / 100,
    totalCount: data.length,
  };

  const formatCurrency = (value: number | bigint, symbol: string) => {
    const numValue = typeof value === "bigint" ? Number(value) : value;
    return symbol + numValue.toFixed(2);
  };

  const formattedDate = (dateString: string | number | Date) => {
    if (!dateString) return "-";

    return (
      <NewFormattedDateTimeGrid
        date={dateString}
        showTime={true}
        formatDate={formatDate}
      />
    ); // ← USE SITE TIMEZONE
  };

  const link = (id: string) => {
    if (!id) return "-";
    const { config } = useConfig();
    const ticketDetailsURL = config?.ticketURL?.replace(
      "{defaultsite}",
      defaultSite?.defaultSite
    );
    const url = `${ticketDetailsURL}/${id}?siteName=${defaultSite?.defaultSite}`;

    return (
      <>
        <a href={url} target="_blank" style={{ color: colors.common.orange }}>
          {id}
        </a>
      </>
    );
  };

  // New function to handle external links (for link tables)
  const externalLink = (linkUrl: string) => {
    if (!linkUrl || linkUrl === "No link") return "-";

    const handleLinkClick = () => {
      if (linkUrl && linkUrl.startsWith("http")) {
        window.open(linkUrl, "_blank", "noopener,noreferrer");
      }
    };

    return (
      <>
        <span
          onClick={handleLinkClick}
          style={{
            color: colors.common.orange,
            cursor: "pointer",
            textDecoration: "none",
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.textDecoration = "none";
          }}
        >
          {linkUrl}
        </span>
        <span
          style={{ marginLeft: "0.2rem", top: "3px", position: "relative" }}
        >
          <Tooltip title="Copy Link">
            <ContentCopyIcon
              onClick={() => {
                navigator.clipboard.writeText(linkUrl);
              }}
              sx={{ fontSize: "1rem" }}
            />
          </Tooltip>
        </span>
      </>
    );
  };

  const chip = (status: string) => {
    if (!status) return "";

    return <StatusChip status={status} />;
  };

  const renderCellContent = (row: any, columnId: string) => {
    switch (columnId) {
      case "additionalCost":
        return formatCurrency(row[columnId], currencySymbol);
      case "createdOn":
      case "modifiedOn":
        return formattedDate(row[columnId]);
      case "ticketIdRelation":
        return link(row[columnId]);
      case "link":
      case "linkDisplay":
      case "linkRaw":
        // Handle link columns - check for raw link data first, then regular link
        const linkUrl = row.linkRaw || row.link || row[columnId];
        return externalLink(linkUrl);
      case "status":
        return chip(row[columnId]);
      case "actions":
        return (
          <div
            style={{ display: "flex", gap: "8px", justifyContent: "center" }}
          >
            <button
              type="button"
              disabled={
                cardDatamainState?.status === "Resolved" ||
                cardDatamainState?.status === "Deferred" ||
                cardDatamainState?.status === "Cancelled"
              }
              onClick={() => actions.edit(row)}
              style={{
                padding: "0px 0px",
                backgroundColor: "transparent",
                color: "#6b7280",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "10px",
                display: actions?.edit ? "block" : "none",
              }}
            >
              <EditIcon fontSize="small" />
            </button>
            <button
              type="button"
              onClick={() => actions.delete(row)}
              style={{
                padding: "0px 0px",
                backgroundColor: "transparent",
                color: "#6b7280",
                borderRadius: "4px",
                cursor: "pointer",
                outline: "none",
                fontSize: "10px",
                display: actions.delete ? "block" : "none",
              }}
            >
              <DeleteIcon fontSize="small" />
            </button>
          </div>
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
    setPage(0); // Reset to first page
  };

  // Enhanced pagination component
  const renderPagination = () => {
    const startItem = page * rowsPerPage + 1;
    const endItem = Math.min((page + 1) * rowsPerPage, data.length);

    return (
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          backgroundColor: "#f9fafb",
          borderTop: "1px solid #e5e7eb",
          fontSize: "14px",
          color: "#6b7280",
        }}
      >
        {/* Items per page dropdown */}
        <div
          style={{ display: "flex", alignItems: "center", gap: "8px" }}
        ></div>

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
              <ChevronLeftIcon style={{ fontSize: "25px" }} />
            </button>

            <button
              type="button"
              onClick={() => handleChangePage(page + 1)}
              disabled={page >= totalPages - 1}
              style={{
                padding: "6px",
                border: "transparent",
                borderRadius: "4px",
                backgroundColor: "transparent",
                cursor: page >= totalPages - 1 ? "not-allowed" : "pointer",
                opacity: page >= totalPages - 1 ? 0.5 : 1,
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
        //   maxWidth: "1200px",
        margin: "0 auto",
        //  padding: "24px",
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
              minWidth: "100%",
              borderCollapse: "collapse",
              tableLayout: "fixed",
            }}
          >
            {/* Table Header */}
            <thead>
              <tr
                className="custom-row"
                style={{
                  backgroundColor: `${currentTheme.background} `,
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
                      cursor: column.id === "actions" ? "default" : "pointer",
                      whiteSpace: "nowrap",
                      userSelect: "none",
                      borderBottom: "1px solid #e5e7eb",
                      transition: "background-color 0.2s",
                    }}
                    onClick={
                      column.id === "actions"
                        ? undefined
                        : () => handleRequestSort(column.id)
                    }
                    onMouseEnter={(e) => {
                      if (column.id !== "actions") {
                        e.currentTarget.style.backgroundColor = "#f3f4f6";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (column.id !== "actions") {
                        e.currentTarget.style.backgroundColor = "";
                      }
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent:
                          column.align === "right"
                            ? "flex-end"
                            : column.align === "center"
                            ? "center"
                            : "flex-start",
                      }}
                    >
                      <span style={{ marginRight: "8px" }}>{column.label}</span>
                      <div style={{ display: "flex", flexDirection: "column" }}>
                        <KeyboardArrowUpIcon
                          style={{
                            display: column.id === "actions" ? "none" : "block",
                            fontSize: "12px",
                            color:
                              orderBy === column.id && order === "asc"
                                ? "#2563eb"
                                : "#9ca3af",
                          }}
                        />
                        <KeyboardArrowDownIcon
                          style={{
                            display: column.id === "actions" ? "none" : "block",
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
                      padding: "16px 24px",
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
                    key={row.id}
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
                          textAlign:
                            column.align === "right"
                              ? "right"
                              : column.align === "center"
                              ? "center"
                              : "left",
                          fontSize: "14px",
                          fontWeight: "400",
                          color: "#374151",
                          whiteSpace:
                            column.id === "linkDisplay" ||
                            column.id === "descriptionDisplay"
                              ? "normal"
                              : "nowrap",
                          wordBreak:
                            column.id === "linkDisplay" ||
                            column.id === "descriptionDisplay"
                              ? "break-all"
                              : "normal",
                          maxWidth:
                            column.id === "linkDisplay" ||
                            column.id === "descriptionDisplay"
                              ? "400px"
                              : "auto",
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

            {/* Table Footer */}
            {data?.length !== 0 && (
              <tfoot>
                <tr
                  style={{
                    backgroundColor: "#f3f4f6",
                    fontWeight: "600",
                    color: "#374151",
                    display: showFooter ? "" : "none",
                  }}
                >
                  <td style={{ padding: "10px", borderBottom: "none" }}>
                    {" "}
                    Total{" "}
                  </td>
                  <td style={{ padding: "0px", borderBottom: "none" }}></td>
                  <td style={{ padding: "0px", borderBottom: "none" }}></td>
                  <td style={{ padding: "0px", borderBottom: "none" }}></td>
                  <td
                    style={{
                      padding: "10px",
                      borderBottom: "none",
                      fontSize: "15px",
                      whiteSpace: "nowrap",
                      textAlign: "right",
                    }}
                  >
                    {formatCurrency(footerData.totalCost, currencySymbol)}
                  </td>
                  <td
                    colSpan={columns.length - 3}
                    style={{ borderBottom: "none" }}
                  ></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        {/* Enhanced Pagination Controls */}
        {renderPagination()}
      </div>
    </div>
  );
};

export default CostStaticTable;
