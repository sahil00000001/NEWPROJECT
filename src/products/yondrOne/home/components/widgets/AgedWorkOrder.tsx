import React from "react";
import AgedWorkOrderHandler from "../../handlers/widgets/AgedWorkOrderHandler";
import WidgetPanel from "../WidgetPanel";

const AgedWorkOrder: React.FC = () => {
  const {
    tableInfo,
    chartOption,
    noData,
    widgetLoader,
  } = AgedWorkOrderHandler();

  return (
    <WidgetPanel
      toggleView={true}
      tableInfo={tableInfo}
      chartInfo={chartOption}
      dateFilter={false} 
      noContent={noData}
      widgetLoader={widgetLoader}
      enableDateRangeLimit={false}
    />
  );
};

export default AgedWorkOrder;