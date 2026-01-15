import React from "react";
import WidgetPanel from "../WidgetPanel";
import SiteReliabilityHandler from "../../handlers/widgets/SiteReliabilityHandler";
import { RUNIX } from "../../constants/HomeConstants";
import { getformattedDateTime } from "../../../../../core/utilities/Misc";

const SiteReliability1: React.FC = () => {
  const { tableInfo, chartOption, noData, widgetLoader, date, sitesData } =
    SiteReliabilityHandler();
  tableInfo.data.sort(
    (a: any, b: any) =>
      new Date(b.rUnixTimeAt).getTime() - new Date(a.rUnixTimeAt).getTime()
  );
  tableInfo.columns = React.useMemo(() => {
    return [
      ...tableInfo.columns.map((column: any) => {
        if (column.field === RUNIX) {
          return {
            ...column,
            renderCell: (params: any) => {
              if (params?.value === null) {
                return null;
              }
              return getformattedDateTime({
                date: params?.value,
                showTime: true,
                defaultSite: sitesData,
              });
            },
          };
        }
        return column;
      }),
    ];
  }, [tableInfo.columns]);
  return (
    <WidgetPanel
      toggleView={true}
      isTable={true}
      isChart={true}
      tableInfo={tableInfo}
      tableHeight={"250px"}
      chartInfo={chartOption()}
      dateFilter={false}
      noContent={noData}
      widgetLoader={widgetLoader}
      date={date}
    />
  );
};

export default SiteReliability1;
