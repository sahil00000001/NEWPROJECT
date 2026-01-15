import React from "react";
import WidgetPanel from "../WidgetPanel";
import NonStatutoryWorkOrderHandler from "../../handlers/widgets/NonStatutoryWorkOrderHandler";

const NonStatutoryWorkOrder: React.FC = () => {
  const {
    tableInfo,
    safeChartInfo,
    noData,
    widgetLoader,
  } = NonStatutoryWorkOrderHandler();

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

export default NonStatutoryWorkOrder;