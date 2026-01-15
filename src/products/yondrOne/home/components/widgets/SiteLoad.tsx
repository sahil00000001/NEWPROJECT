import React from "react";
import WidgetPanel from "../WidgetPanel";
import SiteLoadMetricsHandler from "../../handlers/widgets/SiteLoadMetricsHandler";

const SiteLoadMetric: React.FC = () => {
  const { tableInfo, chartOption, noData, widgetLoader, date } =
    SiteLoadMetricsHandler();
  return (
    <WidgetPanel
      toggleView={true}
      tableInfo={tableInfo}
      chartInfo={chartOption}
      dateFilter={false}
      noContent={noData}
      widgetLoader={widgetLoader}
      date={date}
    />
  );
};

export default SiteLoadMetric;
