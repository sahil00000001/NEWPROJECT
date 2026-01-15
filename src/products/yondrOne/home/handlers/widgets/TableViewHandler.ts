import { useEffect, useRef, useState } from "react";
import {
  NULL,
  STRING,
} from "../../../../../components/table/constant/TableConstant";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../../../store/Store";
import { setColumnTable } from "../../redux/ClientTableSlice";
const TableViewHandler = (tableInfo: any) => {
  const [searchValue, setSearchValue] = useState("");
  const [dataList, setDataList] = useState([]);
  const [searchColumnQuery, setSearchColumnQuery] = useState("");
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const popperRef = useRef<HTMLDivElement>(null);
  const [columnStates, setColumnStates] = useState<any>();
  const [initialColumnStates, setInitialColumnStates] = useState<any>({});
  const [filteredColumnOptions, setFilteredColumnOptions] = useState<any>([]);
  const [isSaveDisabled, setIsSaveDisabled] = useState(true);
  const dispatch = useDispatch();
  const columnTable = useSelector(
    (state: RootState) => state.ClientTableState.columnTable
  );

  const handleColumnChange = (model: any) => {
    dispatch(setColumnTable(model));
  };

  useEffect(() => {
    if (tableInfo?.columns?.length && columnTable.length === 0) {
      dispatch(setColumnTable(tableInfo.columns));
    }
  }, [tableInfo, columnTable, dispatch]);

  useEffect(() => {
    setDataList(tableInfo?.data);
  }, [tableInfo?.data]);

  useEffect(() => {
    if (tableInfo?.columnVisibilityModel) {
      setColumnStates(tableInfo?.columnVisibilityModel);
      setInitialColumnStates({ ...tableInfo?.columnVisibilityModel });
      setFilteredColumnOptions(
        tableInfo?.columns.filter((item: any) => item.field !== "actions")
      );
    }
  }, [tableInfo?.columnVisibilityModel]);

  useEffect(() => {
    const hasChanges =
      JSON.stringify(columnStates) !== JSON.stringify(initialColumnStates);
    setIsSaveDisabled(!hasChanges);
  }, [columnStates, initialColumnStates]);

  useEffect(() => {
    if (searchColumnQuery?.length > 0) {
      const tempColumns = (tableInfo?.columns || []).filter(
        (item: any) => item.field !== "actions"
      );
      const filteredOption = tempColumns.filter((option: any) =>
        option.headerName
          ?.toLowerCase()
          .includes(searchColumnQuery.toLowerCase())
      );
      setFilteredColumnOptions(filteredOption);
    } else {
      setFilteredColumnOptions(
        (tableInfo?.columns || []).filter(
          (item: any) => item.field !== "actions"
        )
      );
    }
  }, [searchColumnQuery]);

  const lowerCaseKeyword = searchValue.trim().toLowerCase();
  const searchData = dataList?.filter((item: any) => {
    if (lowerCaseKeyword === NULL) return false;
    for (const key in item) {
      if (Object.prototype.hasOwnProperty.call(item, key)) {
        const value = item[key];
        if (
          typeof value === STRING &&
          value.toLowerCase().includes(lowerCaseKeyword)
        ) {
          return true;
        }
        if (
          Array.isArray(value) &&
          value.some((v: any) =>
            v.toString().toLowerCase().includes(lowerCaseKeyword)
          )
        ) {
          return true;
        }
      }
    }
    return false;
  });

  const handleClearSearch = () => {
    setSearchValue("");
  };
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    setSearchValue(inputValue);
  };
  const handleEdit = (_id: any) => {};
  const handleToggleList = (event: any) => {
    event.stopPropagation();
    setAnchorEl(anchorEl ? null : event.currentTarget);
  };

  const handleClickAway = (event: MouseEvent | TouchEvent) => {
    if (!(event.target instanceof Element)) return;
    const isAppsIconClick = event.target.closest(".icon-custom");
    if (isAppsIconClick) {
      return;
    }
    setSearchColumnQuery("");
    setAnchorEl(null);
  };
  const handleSelectedColumnToggle = (field: string) => {
    const updatedColumnStates = {
      ...columnStates,
      [field]: !columnStates[field],
    };
    const checkedColumns = Object.keys(updatedColumnStates).filter(
      (key) => updatedColumnStates[key]
    );
    if (checkedColumns.length === 0) {
      updatedColumnStates[field] = true;
    }
    setColumnStates(updatedColumnStates);
  };
  const handleColumnSave = () => {
    tableInfo?.manageColumn?.updateColumns(columnStates);
    setSearchValue("");
    setSearchColumnQuery("");
    handleClickAway(new MouseEvent("click"));
  };
  const handleReset = () => {
    setSearchValue("");
    setSearchColumnQuery("");
    handleClearSearch();
    setColumnStates({ ...initialColumnStates });
    if (tableInfo?.paginationOptions) {
      tableInfo.paginationOptions.setCurrentPage(0);
      tableInfo.paginationOptions.setPageSize(10);
    }
  };
  return {
    dataList,
    searchValue,
    searchData,
    searchColumnQuery,
    filteredColumnOptions,
    columnStates,
    anchorEl,
    popperRef,
    isSaveDisabled,
    columnTable,
    handleEdit,
    handleClearSearch,
    handleChange,
    handleSelectedColumnToggle,
    setSearchColumnQuery,
    handleToggleList,
    handleClickAway,
    handleColumnSave,
    handleReset,
    handleColumnChange,
  };
};

export default TableViewHandler;
