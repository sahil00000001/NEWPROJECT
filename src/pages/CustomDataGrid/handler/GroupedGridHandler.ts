import React, { useEffect, useReducer, useState } from "react";
import { Chip, Typography } from "@mui/material";
import {
  GridRenderCellParams,
  GridSortModel,
  GridValidRowModel,
} from "@mui/x-data-grid";
import { FormattedDateTimeGrid } from "../../../components/DateDropDown/DateDropDown";
import CustomTooltip from "../../../components/Tooltip/portalTooltip";

interface DataRow extends GridValidRowModel {
  id: number | string;
  name?: string;
  price?: number;
  category?: string;
  isGroupHeader?: boolean;
  groupLabel?: string;
  groupKey?: string;
}

const useGroupGridHandler = ({
  rawRows,
  Newcolumns,
  groupBy,
  columnPreference,
  UniqueId,
  initialSort,
}: any) => {
  const [sortModel, setSortModel] = React.useState<GridSortModel>([initialSort ?? {}]);
  const collapsedGroupsReducer = (
    state: Record<string, boolean>,
    key: string
  ) => {
    return {
      ...state,
      [key]: !state[key],
    };
  };

  function ModifyColumns(columns: any) {
    for (let column of columns) {
      column.renderCell = (params: GridRenderCellParams) => {
        if (!params.row.isGroupHeader) {
          if(column?.chip){
            let { name, color } = column?.options[params?.value];
            if (name && color) {
              return React.createElement(
                CustomTooltip,
                {value:name,children:
                React.createElement(Chip, {
                  label: name,
                  sx: {
                    backgroundColor: color,
                    color: "white",
                  },
                })
              }
              );
            }
          }
          else if(column?.date){
            return React.createElement(
              FormattedDateTimeGrid,
              {
                date:new Date(params?.value),
                showTime:column?.dateConfig?.showTime ?? false,
              }
            );
          }
          return React.createElement(CustomTooltip,{value:params?.value,children:params?.value});
        }
        return React.createElement("div", {
          onClick: () => toggleGroup(params.row.groupKey),
          style: {
            width: "100%",
            height: "100%",
            cursor: "pointer",
            padding: "8px",
          },
        });
      },
          column.renderHeader = (params: any) => {
      const headerText = params.colDef.headerName;
      return React.createElement(CustomTooltip,{value:headerText,children:React.createElement(Typography,{sx:{
              textWrap: "nowrap",
              whiteSpace: "nowrap",
              textOverflow: "ellipsis",
              overflow: "hidden",
              fontWeight: "bold",
            },
            variant:"body2",children:headerText})});
    }
    }
    return columns;
  }

  function getColumnPreferences(columnPreference: any) {
    let columns = Newcolumns.reduce(
      (acc: any, column: any) => {
        if (
          !acc.isSame ||
          typeof columnPreference?.[column.field] !== "boolean"
        )
          acc.isSame = false;
        else acc.isSame = true;
        if (!column?.unhideable && column?.field !== groupBy) {
          let val = columnPreference?.[column.field];
          acc.columnsEnabled[column.field] = val !== false;
        }
        return acc;
      },
      { columnsEnabled: {}, isSame: true }
    );
    if (!Object.values(columns.columnsEnabled).includes(true)) {
      var keys = Object.keys(columns.columnsEnabled);
      columns.columnsEnabled[keys[keys.length - 1]] = true;
    }
    if (!columns.isSame) {
      // sendUserPreference();
    }
    return columns.columnsEnabled;
  }

  function dynamicSort({ field, sort }: any) {
    var sortOrder = 1;
    if (sort === "desc") {
      sortOrder = -1;
    }
    return function (a: any, b: any) {
      let aValue = a[field];
      let bValue = b[field];
    
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        aValue = aValue.trim().toLowerCase();
        bValue = bValue.trim().toLowerCase();
      }
    
      const result = aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      return result * sortOrder;
    };
  }

  const [searchTerm, setSearchTerm] = useState("");
  const [groupedMap, setGroupedMap] = useState(new Map());
  const [collapsedGroups, dispatch] = useReducer(collapsedGroupsReducer, {});
  const [rows, setRows] = useState([...rawRows]);
  const [columns, setColumns] = useState([...Newcolumns]);
  const [columnPreferences, setColumnPreferences] = useState(() =>
    getColumnPreferences(columnPreference)
  );
  const [loading, setLoading] = useState(false);

  const toggleGroup = (groupKey: string) => {
    dispatch(groupKey);
  };

  useEffect(() => {
    setColumns(ModifyColumns(Newcolumns));
    setColumnPreferences(getColumnPreferences(columnPreference));
  }, [columnPreference, Newcolumns]);

  useEffect(() => {
    setLoading(true);
    let sortedRows = rawRows.filter((row: any) =>
      Object.values(row).some(
        (val) =>
          (typeof val === "string" &&
            val
              .trim()
              .toLowerCase()
              .includes(searchTerm.trim().toLowerCase())) ||
          (typeof val === "number" && String(val).includes(searchTerm.trim()))
      )
    );
    if (sortModel[0]) {
      sortedRows.sort(dynamicSort(sortModel[0]));
    }
    const newMap = new Map();
    sortedRows.forEach((row: any, index: number) => {
      const key = row[groupBy] || "Unknown";
      const groupKey = key;
      if (!newMap.has(key))
        newMap.set(key, [
          {
            [UniqueId]: `${groupKey}-${index}`,
            isGroupHeader: true,
            groupLabel: key,
            groupKey,
          },
        ]);
      row.groupKey = key;
      newMap.get(key).push(row);
    });
    setGroupedMap(newMap);
    setTimeout(() => {
      setLoading(false);
    }, 300);
  }, [rawRows, searchTerm, sortModel]);

  useEffect(() => {
    const groupedRows: DataRow[] = [];
    groupedMap.forEach((item, key) => {
      if (!collapsedGroups[key]) {
        groupedRows.push(...item);
      } else {
        groupedRows.push(item[0]);
      }
    });
    setRows(groupedRows);
  }, [groupedMap, collapsedGroups]);

  return {
    columnPreferences,
    setColumnPreferences,
    rows,
    setSearchTerm,
    collapsedGroups,
    columns,
    setSortModel,
    toggleGroup,
    loading,
  };
};

export default useGroupGridHandler;
