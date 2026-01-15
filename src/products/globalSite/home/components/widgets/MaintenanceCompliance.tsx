import React from "react";
import WidgetPanel from "../WidgetPanel";
import MaintenanceComplianceHandler from "../../handlers/widgets/MaintenanceComplianceHandler";

const MaintenanceCompliance: React.FC = () => {
  const { chartOption, noData, widgetLoader, tableInfo, date, headerName } =
    MaintenanceComplianceHandler();
  return (
    <WidgetPanel
      toggleView={false}
      tableInfo={tableInfo}
      chartInfo={chartOption}
      dateFilter={false}
      noContent={noData}
      widgetLoader={widgetLoader}
      date={date}
      tableData={tableInfo}
      iscolumnClickable={true}
      name={headerName}
    ></WidgetPanel>
  );
};
export default MaintenanceCompliance;
