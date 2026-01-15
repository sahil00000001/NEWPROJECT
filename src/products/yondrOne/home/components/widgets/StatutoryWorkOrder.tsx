import React from "react";
import WidgetPanel from "../WidgetPanel";
import StatutoryWorkOrderHandler from "../../handlers/widgets/StatutoryWorkOrderHandler";

const StatutoryWorkOrder: React.FC = () => {
  const {
    tableInfo,
    safeChartInfo,
    noData,
    widgetLoader,
  } = StatutoryWorkOrderHandler();

  return (
    <WidgetPanel
      toggleView={true}
      tableInfo={tableInfo || { data: [], columns: [] }}
      chartInfo={safeChartInfo}
      dateFilter={false}
      noContent={noData}
      widgetLoader={widgetLoader}
      enableDateRangeLimit={false}
    />
  );
};

export default StatutoryWorkOrder;