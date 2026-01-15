import React from "react";
import WidgetPanel from "../WidgetPanel";
import IncidentSeverityMonitorHandler from "../../handlers/widgets/IncidentSeverityMonitorHandler";

const IncidentNotifications: React.FC = () => {
  const {
    tableInfo,
    chartOption,
    noData,
    widgetLoader,
    tableData,
    date,
    startDate,
    endDate,
    dropdownOptions,
    customDatepickerId,
    handleDateFilter,
  } = IncidentSeverityMonitorHandler();

  return (
    <WidgetPanel
      toggleView={true}
      tableInfo={tableInfo}
      chartInfo={chartOption}
      dateFilter={true}
      defaultDate={{ startDate, endDate }}
      handleDateFilter={handleDateFilter}
      dropdownOptions={dropdownOptions}
      customDatepickerId={customDatepickerId}
      noContent={noData}
      widgetLoader={widgetLoader}
      date={date}
      columns={tableInfo.columns}
      tableData={tableData}
      iscolumnClickable={true}
      enableDateRangeLimit={false}
    />
  );
};

export default IncidentNotifications;
