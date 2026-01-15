import { useEffect, useState } from "react";

const TableHandler = (items: any) => {
  const actionsColumn: any = [
    { icon: "Edit", label: "Edit", align: "center", colWidth: 5 },
    { icon: "Delete", label: "Delete", align: "center", colWidth: 5 },
    { icon: "View", label: "View", align: "center", colWidth: 5 },
  ];
  const [selectedRows, setSelectedRows] = useState<any[]>([]);
  const [data, setData] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 4;
  const showPagination = true;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const totalPages = Math.ceil(items.length / itemsPerPage);

  useEffect(() => {
    setData(items.slice(indexOfFirstItem, indexOfLastItem));
  }, [items]);

  const handlePageChange = (
    _event: React.ChangeEvent<unknown>,
    newPage: number
  ) => {
    setCurrentPage(newPage);
  };

  const handleSelectAll = (rowData: any) => {
    setSelectedRows(rowData);
  };

  const handleCheckboxToggle = (rowData: any) => {
    const index = selectedRows.findIndex((row) => row.id === rowData.id);
    if (index !== -1) {
      setSelectedRows(selectedRows.filter((row) => row.id !== rowData.id));
    } else {
      setSelectedRows([...selectedRows, rowData]);
    }
  };

  const handleSearch = (keyword: string) => {
    const lowerCaseKeyword = keyword.toLowerCase();
    const searchData = items.filter((item: any) => {
      for (const key in item) {
        if (Object.prototype.hasOwnProperty.call(item, key)) {
          const value = item[key];
          if (
            typeof value === "string" &&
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
    const modifiedData = searchData.map((site: any) => ({
      ...site,
      lat: site.latLong[0],
      long: site.latLong[1],
    }));

    if (keyword.length === 0) {
      setData(searchData.slice(indexOfFirstItem, indexOfLastItem));
      // setItems(allItems as any);
    } else {
      // setItems(modifiedData as any);
      setData(modifiedData.slice(indexOfFirstItem, indexOfLastItem));
    }
  };

  return {
    data,
    handlePageChange,
    currentPage,
    totalPages,
    setCurrentPage,
    showPagination,
    handleCheckboxToggle,
    selectedRows,
    handleSelectAll,
    actionsColumn,
    handleSearch,
  };
};

export default TableHandler;
