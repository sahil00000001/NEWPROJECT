import { useState } from "react";

const WidgetPanelHandler = ({ handleDrilldown, isChart }: any) => {
  const [activeView, setActiveView] = useState<"chart" | "table" | "list">(
    isChart ? "chart" : "list"
  );

  const onChartReady = (chart: any) => {
    window.addEventListener("resize", chart.resize);
    if (handleDrilldown) {
      chart.on("click", handleDrilldown);
    }
  };

  return {
    activeView,
    setActiveView,
    onChartReady,
  };
};

export default WidgetPanelHandler;
