import React from "react";
import PUEvsLoadHandler from "../../handlers/widgets/PUEvsLoadHandler";
import WidgetPanel from "../WidgetPanel";
import { DATE } from "../../constants/HomeConstants";

const PUEvsLoad: React.FC = () => {
  const { tableInfo, chartOption, noData, widgetLoader, date, formatDate } =
    PUEvsLoadHandler();
  tableInfo.data.sort(
    (a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
  tableInfo.columns = React.useMemo(() => {
    return [
      ...tableInfo.columns.map((column: any) => {
        if (column.field === DATE) {
          return {
            ...column,
            renderCell: (params: any) => {
              if (params?.value === null) {
                return null;
              }
              return formatDate(params?.value);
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
      tableInfo={tableInfo}
      chartInfo={chartOption}
      dateFilter={false}
      noContent={noData}
      widgetLoader={widgetLoader}
      date={date}
    ></WidgetPanel>
  );
};

export default PUEvsLoad;
