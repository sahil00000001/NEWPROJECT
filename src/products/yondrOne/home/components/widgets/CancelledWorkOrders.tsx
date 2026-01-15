import React from "react";
import WidgetPanel from "../WidgetPanel";
import CancelledWorkOrderHandler from "../../handlers/widgets/CancelledWorkOrderHandler";

const CancelledWorkOrder: React.FC = () => {
  const {
    tableInfo,
    chartOption,
    noData,
    widgetLoader,
    tableData,
    customDatepickerId,
  } = CancelledWorkOrderHandler();

  return (
    <WidgetPanel
      toggleView={true}
      isTable={true}
      isChart={true}
      tableInfo={tableInfo}
      chartInfo={chartOption()}
      customDatepickerId={customDatepickerId}
      noContent={noData}
      widgetLoader={widgetLoader}
      columns={tableInfo.columns}
      tableData={tableData}
      iscolumnClickable={true}
      enableDateRangeLimit={false}
      tableHeight="300px"
    />
  );
};

export default CancelledWorkOrder;
