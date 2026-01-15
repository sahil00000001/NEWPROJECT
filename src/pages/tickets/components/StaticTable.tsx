import React from "react";
import {
  Column,
  DynamicTableProps,
  TableDemoProps,
} from "../model/TicketsInterface";
const DynamicTable = <T,>({
  columns,
  data,
  headerColor = "#e2e8f0",
  alternateRows = true,
  showBorder = true,
  emptyMessage = "No data available",
}: DynamicTableProps<T>): JSX.Element => {
  const containerStyle: React.CSSProperties = {};

  const tableStyle: React.CSSProperties = {
    width: "100%",
    borderCollapse: "collapse",
    backgroundColor: "white",
    borderRadius: "0 0 8px 8px",
    overflow: "hidden",
    boxShadow: showBorder ? "0 2px 4px rgba(0,0,0,0.1)" : "none",
  };

  const getTableHeaderStyle = (column: Column<T>): React.CSSProperties => ({
    backgroundColor: headerColor,
    padding: "12px 16px",
    textAlign: column.align || "left",
    fontSize: "14px",
    fontWeight: "600",
    color: "#4a5568",
    borderBottom: "1px solid #e2e8f0",
    width: column.width || "auto",
    minWidth: column.minWidth || "auto",
    maxWidth: column.maxWidth || "auto",
  });

  const getTableCellStyle = (column: Column<T>): React.CSSProperties => ({
    padding: "12px 16px",
    fontSize: "13px",
    color: "#2d3748",
    borderBottom: "1px solid #f7fafc",
    verticalAlign: "top",
    textAlign: column.align || "left",
    width: column.width || "auto",
    minWidth: column.minWidth || "auto",
    maxWidth: column.maxWidth || "auto",
    wordBreak: column.wordBreak || "normal",
    lineHeight: "1.4",
  });

  const getRowStyle = (index: number): React.CSSProperties => ({
    backgroundColor:
      alternateRows && index % 2 !== 0 ? "#f8f9fa" : "transparent",
    transition: "background-color 0.2s ease",
  });

  const emptyStateStyle: React.CSSProperties = {
    padding: "32px 16px",
    textAlign: "center",
    color: "#718096",
    fontSize: "14px",
    fontStyle: "italic",
  };
  const renderCell = (item: T, column: Column<T>): React.ReactNode => {
    const value = item[column.key];
    return value?.toString() || "";
  };
  return (
    <div style={containerStyle}>
      <table style={tableStyle}>
        <thead>
          <tr>
            {columns?.map((column, index) => (
              <th key={index} style={getTableHeaderStyle(column)}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} style={emptyStateStyle}>
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data?.map((item, rowIndex) => (
              <tr key={rowIndex} style={getRowStyle(rowIndex)}>
                {columns.map((column, colIndex) => (
                  <td key={colIndex} style={getTableCellStyle(column)}>
                    {renderCell(item, column)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};
const TableDemo: React.FC<TableDemoProps> = ({
  columns,
  data,
  title,
  headerColor,
}) => {
  return (
    <div>
      <DynamicTable<any>
        title={title}
        columns={columns}
        data={data}
        headerColor={headerColor}
        emptyMessage="No data available"
      />
    </div>
  );
};

export default TableDemo;
