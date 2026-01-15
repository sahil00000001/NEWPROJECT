import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import dayjs from "dayjs";
import { RootState } from "../../../../../store/Store";
import { AgedWorkOrderList } from "../../providers/HomeProviders";
import { AgedWorkOrderData, WorkOrderItem, AgedWorkOrderTableData } from "../../model/HomeInterface";
import { VALID_TYPES, AGE_RANGES }  from "../../constants/HomeConstants";
import { widgets } from "../../../../../theme/palette";

interface TableInfo {
  data: AgedWorkOrderTableData[];
  columns: any[];
  pagination: boolean;
  paginationOptions?: any;
  checkBox: boolean;
  actions: boolean;
  actionsType: Record<string, unknown>;
  search: boolean;
  filters: boolean;
  sort: boolean;
  tableType: string;
  export: boolean;
  deleteAll: boolean;
}

const TYPE_COLORS: Record<string, string> = {
  "Asset Approval": widgets.brown,
  "Corrective Maintenance": widgets.brightBlue,
  "Event": widgets.lightGreen,
  "Incident Management": widgets.redOrange,
  "Maintenance Management": widgets.teal,
  "RCA": widgets.purple,
  "Reactive": widgets.yellow
};

const AgedWorkOrderHandler = () => {
  const { t } = useTranslation(["common", "widgets"]);
  
  const [agedWorkOrderData, setAgedWorkOrderData] = useState<AgedWorkOrderData[]>([]);
  const [tableInfo, setTableInfo] = useState<TableInfo | null>(null);
  const [chartOption, setChartOption] = useState({});
  const [noData, setNoData] = useState(false);
  const [widgetLoader, setWidgetLoader] = useState(true);

  const defaultSite = useSelector((store: RootState) => store.appState);

  // Helper Functions
  const mapApiResponse = (apiItem: any): WorkOrderItem | null => {
    if (!apiItem) return null;

    const type = apiItem.type ?? apiItem.Type ?? apiItem.workOrderType;
    const createdDate = apiItem.createdOn ?? apiItem.CreatedDate ?? apiItem.created_date ?? apiItem.dateCreated;

    // Skip items without required fields - CreatedDate is required, Type is required
    if (!type || !createdDate || createdDate === '') return null;

    return {
      Type: type,
      CreatedDate: createdDate,
      Closed: apiItem.closed ?? apiItem.Closed ?? apiItem.closedDate ?? apiItem.dateCompleted ?? undefined
    };
  };

  const calculateAge = (createdDate: string, closedDate?: string | null): number => {
    const created = dayjs(createdDate);
    if (!created.isValid()) return 0;

    const endDate = closedDate && closedDate !== '' ? dayjs(closedDate) : dayjs();
    if (closedDate && !dayjs(closedDate).isValid()) {
      return Math.abs(dayjs().diff(created, 'day'));
    }

    return Math.abs(endDate.diff(created, 'day'));
  };

  const getAgeRange = (age: number): string => {
    const range = AGE_RANGES.find(r => age >= r.min && age <= r.max);
    return range?.key ?? "Over 365";
  };

  const normalizeType = (type: string): string | null => {
    if (!type?.trim()) return null;
    
    return VALID_TYPES?.find(validType => 
      validType.toLowerCase() === type.toLowerCase().trim()
    ) || null;
  };

  const extractDataFromResponse = (response: any): any[] => {
    if (!response?.data) return [];

    const data = response.data;
    
    // Check common API response patterns
    const possibleArrays = [
      data,
      data.data,
      data.result,
      data.items,
      data.workOrders
    ];

    for (const arr of possibleArrays) {
      if (Array?.isArray(arr)) return arr;
    }

    // Recursively search for arrays
    const findArray = (obj: any): any[] => {
      for (const value of Object.values(obj)) {
        if (Array.isArray(value)) return value;
        if (typeof value === 'object' && value !== null) {
          const found = findArray(value);
          if (found.length > 0) return found;
        }
      }
      return [];
    };

    return findArray(data);
  };

  const processAgedWorkOrderData = (rawData: any[]): AgedWorkOrderData[] => {
    if (!Array.isArray(rawData) || rawData.length === 0) return [];

    // Map and filter valid items
    const validItems = rawData
      .map(mapApiResponse)
      .filter((item): item is WorkOrderItem => {
        if (!item?.Type || !item.CreatedDate) return false;
        const normalizedType = normalizeType(item.Type);
        if (!normalizedType) return false;
        item.Type = normalizedType;
        return true;
      });

    // Initialize age range data
    const processedData: AgedWorkOrderData[] = AGE_RANGES?.map(range => ({
      ageRange: range.key,
      ageRangeLabel: range.label,
      ticketCounts: Object.fromEntries(VALID_TYPES?.map(type => [type, 0])),
      total: 0
    }));

    // Process each valid item
    validItems?.forEach(item => {
      const age = calculateAge(item.CreatedDate, item.Closed);
      const ageRangeKey = getAgeRange(age);
      const ageData = processedData.find(data => data.ageRange === ageRangeKey);
      
      if (ageData && item.Type) {
        ageData.ticketCounts[item.Type]++;
        ageData.total++;
      }
    });

    return processedData;
  };

  const createChartOption = (data: AgedWorkOrderData[]) => {
    const series = VALID_TYPES?.map(type => ({
      name: type,
      type: 'bar',
      stack: 'total',
      data: data?.map(item => item.ticketCounts[type] || 0),
      itemStyle: { color: TYPE_COLORS[type] },
      emphasis: { focus: 'series' }
    }));

    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (params: any) => {
          const dataIndex = params[0].dataIndex;
          const ageData = data[dataIndex];
          
          let content = `<div style="font-weight: bold;">${ageData.ageRangeLabel}</div>`;
          
          VALID_TYPES?.forEach(type => {
            const count = ageData.ticketCounts[type] || 0;
            if (count > 0) {
              content += `
                <div>
                  <span style="display:inline-block;margin-right:5px;border-radius:10px;width:10px;height:10px;background-color:${TYPE_COLORS[type]};"></span>
                  ${type}: ${count}
                </div>`;
            }
          });
          
          content += `<div style="font-weight: bold; border-top: 1px solid #ccc; padding-top: 5px;">${t('widgets:total')}: ${ageData.total}</div>`;
          return content;
        }
      },
      legend: {
        data: [...VALID_TYPES],
        type: 'scroll'
      },
      grid: {
        left: '7%',
        right: '4%',
        bottom: '10%',
        top: '20%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: data?.map(item => item.ageRangeLabel),
        axisLabel: { interval: 0, rotate: 0, fontSize: 11 },
        name: t('widgets:daysSinceCreated'),
        nameLocation: 'middle',
        nameGap: 40
      },
      yAxis: {
        type: 'value',
        name: t('widgets:countOfTickets'),
        nameLocation: 'middle',
        nameGap: 50
      },
      series
    };
  };

  const createTableInfo = (data: AgedWorkOrderData[]): TableInfo => {
    const tableData: AgedWorkOrderTableData[] = data?.map((item, index) => ({
      id: index + 1,
      ageRange: item.ageRangeLabel,
      total: item.total,
      ...item.ticketCounts
    }));

    const columns = [
      {
        field: 'ageRange',
        headerName: t('widgets:ageRange'),
        headerClassName: 'header-cell',
        sortable: true,
        flex: 1,
        filterable: true,
        resizable: true,
        disableColumnMenu: true,
        minWidth: 150
      },
      ...VALID_TYPES?.map(type => ({
        field: type,
        headerName: type,
        headerClassName: 'header-cell',
        sortable: true,
        flex: 1,
        filterable: true,
        resizable: true,
        disableColumnMenu: true,
        minWidth: 120
      })),
      {
        field: 'total',
        headerName: t('widgets:total'),
        headerClassName: 'header-cell',
        sortable: true,
        flex: 1,
        filterable: true,
        resizable: true,
        disableColumnMenu: true,
        minWidth: 100
      }
    ];

    return {
      data: tableData,
      columns,
      pagination: true,
      paginationOptions: {
        size: [],
        currentPage: 1,
        pageSize: 10
      },
      checkBox: false,
      actions: false,
      actionsType: {},
      search: true,
      filters: true,
      sort: true,
      tableType: 'aged-work-orders',
      export: true,
      deleteAll: false
    };
  };

  const fetchData = async () => {
    setWidgetLoader(true);
    setNoData(false);

    try {
      const currentYear = dayjs().year();
      const payload = {
        siteName: defaultSite.defaultSite,
        pageNumber: 1,
        pageSize: 0,
        advancedFilter: {
          createdDate: {
            start: dayjs(`${currentYear}-01-01`).format("YYYY-MM-DD"),
            end: dayjs().format("YYYY-MM-DD"),
          },
        },
      };

      const response = await AgedWorkOrderList(payload);
      const actualData = extractDataFromResponse(response);
      
      if (actualData.length > 0) {
        const processedData = processAgedWorkOrderData(actualData);
        const hasData = processedData.some(item => item.total > 0);
        
        if (hasData) {
          setAgedWorkOrderData(processedData);
          setChartOption(createChartOption(processedData));
          setTableInfo(createTableInfo(processedData));
          setNoData(false);
        } else {
          setNoData(true);
          resetState();
        }
      } else {
        setNoData(true);
        resetState();
      }
    } catch (error) {
      console.error('Error fetching aged work order data:', error);
      setNoData(true);
      resetState();
    } finally {
      setWidgetLoader(false);
    }
  };

  const resetState = () => {
    setAgedWorkOrderData([]);
    setChartOption({});
    setTableInfo(null);
  };

  useEffect(() => {
    fetchData();
  }, [defaultSite?.defaultSite]);

  return {
    agedWorkOrderData,
    tableInfo,
    chartOption,
    noData,
    widgetLoader,
    fetchData,
  };
};

export default AgedWorkOrderHandler;