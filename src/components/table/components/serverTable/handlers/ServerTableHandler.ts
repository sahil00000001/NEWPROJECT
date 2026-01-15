import {
  GridFilterModel,
  GridPaginationModel,
  GridSortDirection,
  GridSortItem,
  GridSortModel,
} from "@mui/x-data-grid";
import React, { useEffect, useRef, useState } from "react";

const useServerTableHandler = ({ tableInfo, handleTableChanges }: any) => {
  const [dataList, setDataList] = useState<any[]>([]);
 const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
  page: tableInfo?.paginationOptions?.currentPage ?? 0,
  pageSize: tableInfo?.paginationOptions?.pageSize ?? tableInfo?.paginationOptions?.size?.[0] ?? 50,
});
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);
  const [searchColumnQuery, setSearchColumnQuery] = useState("");
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const popperRef = useRef<HTMLDivElement>(null);
  const [columnStates, setColumnStates] = useState<any>();
  const [initialColumnStates, setInitialColumnStates] = useState<any>({});
  const [filteredColumnOptions, setFilteredColumnOptions] = useState<any>([]);
  const [isSaveDisabled, setIsSaveDisabled] = useState(false);
  const [isInitialSortSet, setIsInitialSortSet] = useState(false);
  const [currentSortState, setCurrentSortState] = useState<any>({
    field: tableInfo?.sortOptions?.sortColumn || "",
    sort: tableInfo?.sortOptions?.sortOrder || "asc",
  });

  useEffect(() => {
    setDataList(tableInfo?.data);
  }, [tableInfo?.data]);

  useEffect(() => {
    const newPage = {
      page: tableInfo?.paginationOptions?.currentPage,
      pageSize: tableInfo?.paginationOptions?.pageSize,
    };

    setPaginationModel(newPage);


    if (currentSortState.field && sortModel.length > 0) {
      setSortModel([
        {
          field: currentSortState.field,
          sort: currentSortState.sort,
        },
      ]);
    }
  }, [tableInfo?.paginationOptions]);

  useEffect(() => {
    if (tableInfo?.sortOptions?.sortColumn && !isInitialSortSet) {
      const initialSortModel = [
        {
          field: tableInfo?.sortOptions?.sortColumn,
          sort: tableInfo?.sortOptions?.sortOrder || "asc",
        },
      ];
      setSortModel(initialSortModel);
      setCurrentSortState({
        field: tableInfo?.sortOptions?.sortColumn,
        sort: tableInfo?.sortOptions?.sortOrder || "asc",
      });
      setIsInitialSortSet(true);
    }
  }, [tableInfo?.sortOptions, isInitialSortSet]);

  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 1000);

    return () => {
      clearTimeout(timerId);
    };
  }, [searchTerm]);

  useEffect(() => {
    if (tableInfo?.columnVisibilityModel) {
      const defaultVisibility: { [key: string]: boolean } = {};
      tableInfo?.columns
        ?.filter((item: any) => item?.field !== "actions")
        ?.forEach((column: any) => {
          defaultVisibility[column.field] = true;
        });

      const initialVisibility = {
        ...defaultVisibility,
        ...tableInfo?.columnVisibilityModel,
      };

      setColumnStates(initialVisibility);
      setInitialColumnStates({ ...initialVisibility });

      setFilteredColumnOptions(
        tableInfo?.columns?.filter((item: any) => item?.field !== "actions")
      );
    }
  }, [tableInfo?.columnVisibilityModel, tableInfo?.columns]);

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

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = event.target.value;
    setSearchTerm(inputValue);
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    setDebouncedSearchTerm(""); 
  };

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

  const onFilterChange = React.useCallback(
    (_filterModel: GridFilterModel) => {},
    []
  );

  const handleSortModelChange = (newSortModel: GridSortModel) => {

    if (newSortModel.length === 0) {
      
      const defaultSortColumn = currentSortState.field || tableInfo?.sortOptions?.sortColumn;
      const defaultSortModel: GridSortItem[] = defaultSortColumn 
        ? [{ 
            field: defaultSortColumn, 
            sort: 'asc' as GridSortDirection 
          }] 
        : [];

      setSortModel(defaultSortModel);
      
      setCurrentSortState({
        field: defaultSortColumn,
        sort: 'asc',
      });

      handleTableChanges(
        {
          field: defaultSortColumn,
          sort: 'asc',
        },
        "sort"
      );
      return;
    }
    const typeSafeSortModel: GridSortItem[] = newSortModel.map(item => ({
      field: item.field,
      sort: item.sort as GridSortDirection
    }));

    setSortModel(typeSafeSortModel);

    const { field, sort } = typeSafeSortModel[0] || {
      field: "",
      sort: "asc" as GridSortDirection,
    };

    setCurrentSortState({ field, sort });
    handleTableChanges({ field, sort }, "sort");
  };

  useEffect(() => {
    handleTableChanges(debouncedSearchTerm, "search");
  }, [debouncedSearchTerm]);

  return {
    paginationModel,
    sortModel,
    searchTerm,
    searchColumnQuery,
    filteredColumnOptions,
    columnStates,
    anchorEl,
    popperRef,
    isSaveDisabled,
    dataList,
    setSortModel,
    handleSortModelChange,
    handleSearchChange,
    handleClearSearch,
    onFilterChange,
    setSearchColumnQuery,
    handleToggleList,
    handleClickAway,
    handleSelectedColumnToggle,
    handleColumnSave,
    handleReset,
  };
};

export default useServerTableHandler;
