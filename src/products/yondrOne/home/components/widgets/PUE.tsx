import PUEHandler from "../../handlers/widgets/PUEHandler";
import WidgetPanel from "../WidgetPanel";

const PUE: React.FC = () => {
  const { tableInfo, chartOption, noData, widgetLoader, date } = PUEHandler();
  return (
    <WidgetPanel
      toggleView={true}
      tableInfo={tableInfo}
      chartInfo={chartOption}
      dateFilter={false}
      noContent={noData}
      widgetLoader={widgetLoader}
      date={date}
    ></WidgetPanel>
  );
};

export default PUE;
