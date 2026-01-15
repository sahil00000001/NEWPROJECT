import React from "react";
import WidgetPanel from "../WidgetPanel";
import RecentIncidentHandler from "../../handlers/widgets/RecentIncidentHandler";
import { Link } from "react-router-dom";
import { palette } from "../../../../../theme/palette";
import { CREATED_DATE, TICKET_ID } from "../../constants/HomeConstants";
import { FormattedDateTime } from "../../../../../components/DateDropDown/DateDropDown";

const RecentIncident: React.FC = () => {
  const {
    tableInfo,
    chartOption,
    noData,
    widgetLoader,
    tableData,
    date,
    name,
    startDate,
    endDate,
    dropdownOptions,
    customDatepickerId,
    handleDateFilter,
  } = RecentIncidentHandler();
  const colors = palette();
  const tableColumns = React.useMemo(() => {
    return [
      ...tableInfo.columns.map((column: any) => {
        if (column.field === TICKET_ID) {
          return {
            ...column,
            renderCell: (params: any) => (
              <Link
                to={`/${params.value}`}
                style={{
                  textDecoration: "none",
                  color: colors.common.orange,
                  cursor: "pointer",
                  fontWeight: "400",
                }}
              >
                {params.value}
              </Link>
            ),
          };
        }
        if (column.field === CREATED_DATE) {
          return {
            ...column,
            renderCell: (params: any) => (
              <>
                <FormattedDateTime date={params.value} showTime={true} />
              </>
            ),
          };
        }
        return column;
      }),
    ];
  }, [tableInfo.columns]);

  return (
    <WidgetPanel
      toggleView={false}
      tableInfo={tableInfo}
      chartInfo={chartOption || {}}
      dateFilter={true}
      defaultDate={{ startDate, endDate }}
      handleDateFilter={handleDateFilter}
      dateDropdownOptions={dropdownOptions}
      customDatepickerId={customDatepickerId}
      noContent={noData || (!chartOption && !tableData.length)}
      widgetLoader={widgetLoader}
      date={date}
      columns={tableColumns}
      tableData={tableData}
      iscolumnClickable={true}
      name={name}
      dropdownOptions={dropdownOptions}
      enableDateRangeLimit={false}
    />
  );
};

export default RecentIncident;
