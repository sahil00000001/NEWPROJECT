import { useEffect, useState, useMemo, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { FaultySensorApiResponse, FaultySensorData } from "../model/FaultySensorReportInterface";
import { getFaultySensorReport, ExportToExcel } from "../providers/FaultySensorReportProvider";

const FaultySensorReportHandler = ({ runEffects }: { runEffects: boolean }) => {
  const { t, i18n } = useTranslation(["reports", "common"]);
  const permissions = useSelector((state: any) => state?.appState?.permissions);
  const defaultSite = useSelector((store: any) => store.appState);
  const currentSiteId = useSelector((store: any) => store.appState.currentSiteId);
  
  const siteId = defaultSite?.defaultSite || defaultSite?.siteId || "";
  // Permission check in handler
  const hasMaintenancePermission = useMemo(() => {
    return {
      View: permissions.faultySensor?.read ?? false,
    }
  }, [permissions]);
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  const years = useMemo(() => {
    const startYear = 2020;
    return Array.from(
      { length: currentYear - startYear + 1 }, 
      (_, i) => currentYear - i
    );
  }, [currentYear]);

  const [selectedYear, setSelectedYear] = useState(currentYear);
  const months = useMemo(() => {
  const maxMonth = selectedYear === currentYear ? currentMonth : 12;
  return Array.from({ length: maxMonth }, (_, i) => ({
    value: i + 1,
    label: new Date(2000, i, 1).toLocaleString(i18n.language, { month: 'long' })
  }));
}, [i18n.language, selectedYear, currentYear, currentMonth]);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [searchValue, setSearchValue] = useState("");
  const [apiData, setApiData] = useState<FaultySensorData[]>([]);
  const [loading, setLoading] = useState(false);

  const breadcrumbs = useMemo(
    () => [
      {
        parent: t("Home", { ns: "common" }),
        parentPath: defaultSite?.defaultSite
          ? "/" + defaultSite?.defaultSite + "/home"
          : "/home",
        isActive: true,
        children: [
          {
            value: t("reports", { ns: "common" }),
            path: "#",
            isActive: false,
          },
          {
            value: t("breadcrumb", { ns: "reports" }),
            path: "#",
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language, defaultSite?.defaultSite]
  );

  const fetchFaultySensorData = useCallback(async () => {
  if (!runEffects || !siteId) {
    return;
  }

  setLoading(true);
  try {
    const response = await getFaultySensorReport({
      siteId: currentSiteId,
      year: selectedYear,
      month: selectedMonth,
    });
    if (!response || !response.data || !Array.isArray(response.data)) {
      setApiData([]);
      return;
    }

    const transformedData: FaultySensorData[] = response.data.map(
      (item: FaultySensorApiResponse) => ({
        id: item.id,
        tagName: item.tagName,
        linkedAssetName: item.linkedAssetName, 
        faultyValue: String(item.realVal),
        recordedAt: item.recordedAt,
        faultyDuration: item.duration,
        comment: item.comment
      })
    );

    setApiData(transformedData);
  } catch (error) {
    console.error("Error fetching faulty sensor data:", error);
    setApiData([]);
  } finally {
    setLoading(false);
  }
}, [runEffects, siteId, selectedYear, selectedMonth, currentSiteId]);

  useEffect(() => {
    fetchFaultySensorData();
  }, [fetchFaultySensorData]);

  const filteredData = useMemo(() => {
  if (!searchValue.trim()) return apiData;
  
  const lowerSearch = searchValue.trim().toLowerCase();
  return apiData.filter((item) => {
    const searchableValues = [
      item.tagName,
      item.linkedAssetName,
      item.faultyValue,
      item.recordedAt,
      item.faultyDuration,
      item.comment
    ];
    
    return searchableValues.some(value => 
      value?.toString().trim().toLowerCase().includes(lowerSearch)
    );
  });
}, [apiData, searchValue]); 
  
  const [tableInfo, setTableInfo] = useState<any>({
    tableType: "client",
    data: filteredData,
    columns: [],
    search: false,
    export: false,
    pagination: true,
    checkBox: false,
    loading: loading,
  });

  const [selectedColumn, setSelectedColumn] = useState<any>({
    tagName: true,
    linkedAssetName: true,
    faultyValue: true,
    recordedAt: true,
    faultyDuration: true,
    comment: true,
  });

  const [totalCount, setTotalCount] = useState(filteredData.length);
  const [paginationOptions, setPaginationOptions] = useState({
    page: 0,
    pageSize: 50,
  });
  const [sorting, setSorting] = useState<any>({
    sortBy: "",
    sortOrder: "",
  });

  const [payload, setPayload] = useState<any>({
    siteId: 0,
    year: selectedYear,
    month: selectedMonth,
    page: 0,
    pageSize: 50,
    sortBy: "",
    sortOrder: "",
    searchQuery: searchValue,
  });

  useEffect(() => {
    setPayload((prev: any) => ({
      ...prev,
      siteId: currentSiteId,
    }));
  }, [defaultSite?.defaultSite, currentSiteId]);

  const handleYearChange = (event: any) => {
    const newYear = event.target.value;
    setSelectedYear(newYear);
    setPayload((prev: any) => ({ ...prev, year: newYear }));
  };

  const handleMonthChange = (event: any) => {
    const newMonth = event.target.value;
    setSelectedMonth(newMonth);
    setPayload((prev: any) => ({ ...prev, month: newMonth }));
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchValue(value);
    setPayload((prev: any) => ({ ...prev, searchQuery: value }));
  };

  const handleClearSearch = () => {
    setSearchValue("");
    setPayload((prev: any) => ({ ...prev, searchQuery: "" }));
  };

  const handleTableChanges = (changes: any) => {
    if (changes.pagination) {
      setPaginationOptions(changes.pagination);
      setPayload((prev: any) => ({
        ...prev,
        page: changes.pagination.page,
        pageSize: changes.pagination.pageSize,
      }));
    }

    if (changes.sorting) {
      setSorting(changes.sorting);
      setPayload((prev: any) => ({
        ...prev,
        sortBy: changes.sorting.sortBy,
        sortOrder: changes.sorting.sortOrder,
      }));
    }

    if (changes.columnVisibility) {
      setSelectedColumn(changes.columnVisibility);
    }
  };

  useEffect(() => {
    setTableInfo((prev: any) => ({
      ...prev,
      data: filteredData,
      loading: loading,
    }));
    setTotalCount(filteredData.length);
  }, [filteredData, loading]);
  const exportPayload = {
    siteId: currentSiteId,   
    month: selectedMonth,
    year: selectedYear,
  };
  
  const handleExport = async () => {
  try {
    const response = await ExportToExcel(exportPayload);
    const blob = new Blob([response.data], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    const siteName = defaultSite?.defaultSite || "Site";
    const moduleName = "FaultySensorReport";
    const now = new Date();
    const day = String(now.getDate()).padStart(2, '0');
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const year = String(now.getFullYear()).slice(-2);
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    const time = `${hours}${minutes}${seconds}`;
    const date = `${day}${month}${year}`;
    let exportName = `${siteName}_${moduleName}_${date}${time}.xlsx`;
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("purpose", "export");
    link.href = url;
    link.download = exportName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);  
  } catch (error) {
    console.error("Error downloading faulty sensor report:", error);
  }
  };
  return {
    breadcrumbs,
    tableInfo,
    totalCount,
    payload,
    paginationOptions,
    sorting,
    selectedColumn,
    handleTableChanges,
    years,
    months,
    selectedYear,
    selectedMonth,
    handleYearChange,
    handleMonthChange,
    searchValue,
    handleSearchChange,
    handleClearSearch,
    handleExport,
    hasMaintenancePermission,
  };
};

export default FaultySensorReportHandler;