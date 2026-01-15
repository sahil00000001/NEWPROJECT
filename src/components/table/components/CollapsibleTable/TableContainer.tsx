import React from "react";
import TableHeader from "../../../../pages/CustomDataGrid/components/TableHeader";

const TableContainer = React.memo(
  ({
    tableHeaderProps,
    children,
  }: {
    tableHeaderProps: any;
    children: any;
  }) => {
    const searchConfig = tableHeaderProps?.searchConfig;
    const manageColumnConfig = tableHeaderProps?.manageColumnConfig;
    const exportConfig = tableHeaderProps?.exportConfig;

    return (
      <div style={{ display: "flex", flexDirection: "column", width: "100%" }}>
        <TableHeader
          searchConfig={{
            search: searchConfig.search,
            setSearchTerm: searchConfig.setSearchTerm,
          }}
          advancedFilterConfig={{
            advancedFilter: false,
            isActive: false,
            handleFilterDrawer: false,
          }}
          exportConfig={{
            export: exportConfig?.export,
            dataLength: exportConfig?.dataLength,
            exportEndpoint: exportConfig?.exportEndpoint,
            filename: exportConfig?.exportName,
            exportPayload: exportConfig?.exportPayload,
          }}
          manageColumnConfig={{
            manageColumn: manageColumnConfig?.manageColumn,
            type: manageColumnConfig?.type,
            columns: manageColumnConfig?.columns,
            setColumnPreferences:
              manageColumnConfig?.setVisibleColumnPreferences,
          }}
        />

        {children}
      </div>
    );
  }
);

export default TableContainer;
