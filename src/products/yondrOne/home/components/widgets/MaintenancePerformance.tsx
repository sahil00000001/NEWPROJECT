// import HomeLayoutHandler from "../../handlers/HomeLayoutHandler";
import MaintenancePerformanceHandler from "../../handlers/widgets/MaintenancePerformanceHandler";
import WidgetPanel from "../WidgetPanel";

const MaintenancePerformance: React.FC = () => {
  const {
    tableInfo,
    chartOption,
    isDrillDown,
    noData,
    widgetLoader,
    dropdownOptions,
    date,
    startDate,
    endDate,
    customDatepickerId,
    handleDateFilter,
    handleDrilldownWithIndex,
    handleDrilldownBackWithIndex,
  } = MaintenancePerformanceHandler({
    runEffects: true,
  });
  // const {
  //   startDate,
  //   endDate,
  //   handleDateFilter
  // }=HomeLayoutHandler({})

  return (
    <WidgetPanel
      customDatepickerId={customDatepickerId}
      toggleView={true}
      tableInfo={tableInfo}
      chartInfo={chartOption}
      dateFilter={true}
      defaultDate={{ startDate: startDate, endDate: endDate }}
      isDrillDown={isDrillDown}
      noContent={noData}
      widgetLoader={widgetLoader}
      handleDateFilter={handleDateFilter}
      handleDrilldown={handleDrilldownWithIndex}
      handleDrilldownBack={handleDrilldownBackWithIndex}
      dropdownOptions={dropdownOptions}
      date={date}
      enableDateRangeLimit={false}
    ></WidgetPanel>
  );
};

export default MaintenancePerformance;
