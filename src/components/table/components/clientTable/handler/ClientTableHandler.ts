import { useEffect, useRef, useState, useMemo } from "react";
import { GridSortModel } from "@mui/x-data-grid";
import { REVERSE_SORTING_FOR_THESE } from "../../../constant/TableConstant";

const ClientTableHandler = (tableInfo: any) => {
  const [searchValue, setSearchValue] = useState("");
  const [dataList, setDataList] = useState([]);
  const [searchColumnQuery, setSearchColumnQuery] = useState("");
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const popperRef = useRef<HTMLDivElement>(null);
  const [columnStates, setColumnStates] = useState<any>();
  const [initialColumnStates, setInitialColumnStates] = useState<any>({});
  const [filteredColumnOptions, setFilteredColumnOptions] = useState<any>([]);
  const [isSaveDisabled, setIsSaveDisabled] = useState(true);

  // ADD THIS: Sorting state
  const [sortModel, setSortModel] = useState<GridSortModel>([]);

  useEffect(() => {
    setDataList(tableInfo?.data);
  }, [tableInfo?.data]);

  useEffect(() => {
    if (tableInfo?.columnVisibilityModel) {
      setColumnStates(tableInfo?.columnVisibilityModel);
      setInitialColumnStates({ ...tableInfo?.columnVisibilityModel });
      setFilteredColumnOptions(
        tableInfo?.columns?.filter((item: any) => item?.field !== "actions")
      );
    }
  }, [tableInfo?.columnVisibilityModel]);

  useEffect(() => {
    const hasChanges =
      JSON.stringify(columnStates) !== JSON.stringify(initialColumnStates);
    setIsSaveDisabled(!hasChanges);
  }, [columnStates, initialColumnStates]);

  useEffect(() => {
    const trimmedQuery = searchColumnQuery?.trim();
    if (trimmedQuery?.length > 0) {
      const tempColumns = tableInfo?.columns?.filter(
        (item: any) => item?.field !== "actions"
      );
      const filteredOption = tempColumns?.filter((option: any) =>
        option?.headerName?.toLowerCase()?.includes(trimmedQuery?.toLowerCase())
      );
      setFilteredColumnOptions(filteredOption);
    } else if (tableInfo?.columnVisibilityModel) {
      setFilteredColumnOptions(
        tableInfo?.columns?.filter((item: any) => item?.field !== "actions")
      );
    }
  }, [searchColumnQuery, tableInfo?.columns]);

  // const lowerCaseKeyword = searchValue?.trim()?.toLowerCase() ?? null;
  const searchData = dataList?.filter((item: any) => {
    const lowerCaseKeyword = searchValue?.toLowerCase().trim() ?? null;

    if (lowerCaseKeyword === null) return false;

    // Custom function to check if a value contains the keyword
    const containsKeyword = (value: any): boolean => {
      // Convert to string, handling different types
      const stringValue = value?.toString().toLowerCase() ?? "";

      // Direct string inclusion check
      if (stringValue.includes(lowerCaseKeyword)) {
        return true;
      }

      // Special handling for date strings
      if (
        typeof value === "string" &&
        (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d+/.test(value) ||
          /^\d{4}-\d{2}-\d{2}/.test(value))
      ) {
        try {
          const date = new Date(value);

          // Custom formatting to match "20/01/2025 08:46:10" format
          const formattedDate = `${date
            .getDate()
            .toString()
            .padStart(2, "0")}/${(date.getMonth() + 1)
            .toString()
            .padStart(2, "0")}/${date.getFullYear()} ${date
            .getHours()
            .toString()
            .padStart(2, "0")}:${date
            .getMinutes()
            .toString()
            .padStart(2, "0")}:${date
            .getSeconds()
            .toString()
            .padStart(2, "0")}`;

          // Compare with formatted date string
          if (formattedDate.toLowerCase().includes(lowerCaseKeyword)) {
            return true;
          }

          // Create search variations
          const searchVariations = [
            date.getDate().toString(),
            (date.getMonth() + 1).toString(),
            date.getFullYear().toString(),
            date.getHours().toString(),
            date.getMinutes().toString(),
            date.getSeconds().toString(),
            // Padded variations
            date.getDate().toString().padStart(2, "0"),
            (date.getMonth() + 1).toString().padStart(2, "0"),
            date.getHours().toString().padStart(2, "0"),
            date.getMinutes().toString().padStart(2, "0"),
            date.getSeconds().toString().padStart(2, "0"),
          ];

          // Check if any variation includes the keyword
          return searchVariations.some((variation) =>
            variation.toLowerCase().includes(lowerCaseKeyword)
          );
        } catch (error) {
          console.error("Error parsing date", error);
          return false;
        }
      }

      return false;
    };

    // Check each value in the item
    for (const key in item) {
      if (Object.prototype.hasOwnProperty.call(item, key)) {
        const value = item[key];

        // Handle string values
        if (typeof value === "string" && containsKeyword(value)) {
          return true;
        }

        // Handle number values
        if (typeof value === "number" && containsKeyword(value)) {
          return true;
        }

        // Handle array values
        if (
          Array.isArray(value) &&
          value.some((v: any) => containsKeyword(v))
        ) {
          return true;
        }
      }
    }

    return false;
  });

  // ADD THIS: Sort data before pagination
  const sortedData = useMemo(() => {
    if (!sortModel.length) return searchData;

    return [...searchData].sort((a, b) => {
      for (const sort of sortModel) {
        const { field, sort: direction } = sort;
        const aVal = a[field];
        const bVal = b[field];

        // Sorting comparison logic
        let result = 0;

        // Handle null/undefined values
        if (aVal == null && bVal == null) result = 0;
        else if (aVal == null) result = 1;
        else if (bVal == null) result = -1;
        // Handle dates
        else if (
          typeof aVal === "string" &&
          typeof bVal === "string" &&
          (/^\d{4}-\d{2}-\d{2}/.test(aVal) || /^\d{4}-\d{2}-\d{2}/.test(bVal))
        ) {
          const dateA = new Date(aVal);
          const dateB = new Date(bVal);
          result = dateA.getTime() - dateB.getTime();
        }
        // Handle numbers
        else if (typeof aVal === "number" && typeof bVal === "number") {
          result = aVal - bVal;
        }
        // Handle strings
        else {
          result = String(aVal).localeCompare(String(bVal));
        }

        if (REVERSE_SORTING_FOR_THESE.includes(field)) result = -result;

        if (result !== 0) return direction === "asc" ? result : -result;
      }
      return 0;
    });
  }, [searchData, sortModel]);

  // ADD THIS: Handler for sort model changes
  const handleSortModelChange = (newSortModel: GridSortModel) => {
    setSortModel(newSortModel);
  };

  // EXISTING HANDLERS (keep all as is)
  const handleClearSearch = () => {
    setSearchValue("");
    if (tableInfo?.updateExportSearchQuery) {
      tableInfo.updateExportSearchQuery("");
    }
  };
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e?.target?.value;
    setSearchValue(inputValue);
    if (tableInfo?.updateExportSearchQuery) {
      tableInfo.updateExportSearchQuery(inputValue);
    }
  };
  const handleEdit = (_id: any) => {};
  const handleToggleList = (event: any) => {
    event?.stopPropagation();
    setAnchorEl(anchorEl ? null : event?.currentTarget);
  };

  const handleClickAway = (event: MouseEvent | TouchEvent) => {
    if (!(event?.target instanceof Element)) return;
    const isAppsIconClick = event?.target?.closest(".icon-custom");
    if (isAppsIconClick) {
      return;
    }
    setSearchColumnQuery("");
    setAnchorEl(null);
  };
  const handleSelectedColumnToggle = (field: string) => {
    const updatedColumnStates = {
      ...columnStates,
      [field]: !columnStates?.[field],
    };
    const checkedColumns = Object.keys(updatedColumnStates)?.filter(
      (key) => updatedColumnStates[key]
    );
    if (checkedColumns?.length === 0) {
      updatedColumnStates[field] = true;
    }
    setColumnStates(updatedColumnStates);
  };
  const handleColumnSave = () => {
    tableInfo?.manageColumn?.updateColumns(columnStates);
    setSearchColumnQuery("");
    handleClickAway(new MouseEvent("click"));
  };
  const handleReset = () => {
    setColumnStates({ ...initialColumnStates });
  };
  return {
    dataList,
    searchValue,
    searchData: sortedData, // Return sorted data instead of searchData
    searchColumnQuery,
    filteredColumnOptions,
    columnStates,
    anchorEl,
    popperRef,
    isSaveDisabled,
    sortModel, //  Export sort model
    initialColumnStates, // Used to run the test Cases
    setSearchValue, // Used to run the test Cases
    handleEdit,
    handleClearSearch,
    handleChange,
    handleSelectedColumnToggle,
    setSearchColumnQuery,
    handleToggleList,
    handleClickAway,
    handleColumnSave,
    handleReset,
    handleSortModelChange,
  };
};

export default ClientTableHandler;
