import WorkOrderStatusHandler from "../../handlers/widgets/WorkOrderStatusHandler";
import WidgetPanel from "../WidgetPanel";

const WorkOrderStatus: React.FC = () => {
  const {
    tableInfo,
    chartOption,
    noData,
    widgetLoader,
    date,
  } = WorkOrderStatusHandler();

  return (
    <WidgetPanel
      toggleView={true}
      tableInfo={tableInfo}
      chartInfo={chartOption}
      dateFilter={false} // No date filter as per requirements
      noContent={noData}
      widgetLoader={widgetLoader}
      date={date}
      enableDateRangeLimit={false}
    />
  );
};

export default WorkOrderStatus;