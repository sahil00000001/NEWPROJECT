import CarbonProducedHandler from "../../handlers/widgets/CarbonProducedHandler";
import WidgetPanel from "../WidgetPanel";

const CarbonProduced: React.FC = () => {
  const { tableInfo, chartOption, noData, widgetLoader, date } =
    CarbonProducedHandler();
  return (
    <WidgetPanel
      toggleView={true}
      tableInfo={tableInfo}
      chartInfo={chartOption && chartOption}
      dateFilter={false}
      noContent={noData}
      widgetLoader={widgetLoader}
      date={date}
    ></WidgetPanel>
  );
};

export default CarbonProduced;
