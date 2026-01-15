import React from "react";
import SiteLoadMetricHistoryHandler from "../../handlers/widgets/SiteLoadMetricHistoryHandler";
import WidgetPanel from "../WidgetPanel";
import { DATE } from "../../constants/HomeConstants";

const SiteLoadMetricHistory: React.FC = () => {
  const {
    startDate,
    endDate,
    noData,
    widgetLoader,
    tableInfo,
    chartOption,
    dropdownOptions,
    date,
    customDatepickerId,
    handleDateFilter,
    formatDate,
  } = SiteLoadMetricHistoryHandler();
  tableInfo.columns = React.useMemo(() => {
    return [
      ...tableInfo.columns.map((column: any) => {
        if (column.field === DATE) {
          return {
            ...column,
            renderCell: (params: any) => {
              if (params?.value === null) {
                return null;
              }
              return formatDate({
                date: params?.value,
                showTime: true,
              });
            },
          };
        }
        return column;
      }),
    ];
  }, [tableInfo.columns]);
  return (
    <WidgetPanel
      formatterTooltip={true}
      customDatepickerId={customDatepickerId}
      toggleView={true}
      tableInfo={tableInfo}
      chartInfo={chartOption}
      dateFilter={true}
      defaultDate={{ startDate: startDate, endDate: endDate }}
      noContent={noData}
      widgetLoader={widgetLoader}
      handleDateFilter={handleDateFilter}
      dropdownOptions={dropdownOptions}
      date={date}
    />
  );
};

export default SiteLoadMetricHistory;
