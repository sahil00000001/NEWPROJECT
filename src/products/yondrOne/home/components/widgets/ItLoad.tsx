import ItLoadWidget from "../../handlers/widgets/ItLoadHandler";
import WidgetPanel from "../WidgetPanel";

const ItLoad: React.FC = () => {
  const { tableInfo, chartOption, noData, widgetLoader, date } = ItLoadWidget();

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

export default ItLoad;
