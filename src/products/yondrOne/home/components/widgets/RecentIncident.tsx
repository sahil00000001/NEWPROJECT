import React from "react";
import WidgetPanel from "../WidgetPanel";
import RecentIncidentHandler from "../../handlers/widgets/RecentIncidentHandler";
import { palette } from "../../../../../theme/palette";
import { CREATED_DATE, TICKET_ID } from "../../constants/HomeConstants";
import { useConfig } from "../../../../../config/ConfigProvider";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
const RecentIncident: React.FC = () => {
  const {
    tableInfo,
    chartOption,
    noData,
    widgetLoader,
    tableData,
    date,
    startDate,
    endDate,
    dropdownOptions,
    handleDateFilter,
    customDatepickerId,
    formatDate,
    isDrill,
    handleDrillToggle,
  } = RecentIncidentHandler();

  const colors = palette();

  const { config } = useConfig();
  const defaultSite = useSelector((store: any) => store.appState);
  const urlTemplate = config.ticketURL;
  const ticketURL = urlTemplate.replace(
    "{defaultsite}",
    defaultSite?.defaultSite
  );

  const tableColumns = React.useMemo(
    () =>
      tableInfo.columns.map((column: any) => {
        if (column.field === TICKET_ID) {
          return {
            ...column,
            renderCell: (params: any) => (
              <Link
                to={`${ticketURL}/${params.value}?siteName=${defaultSite?.defaultSite}`}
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
    [tableInfo.columns]
  );

  return (
    <WidgetPanel
      toggleView={true}
      tableInfo={tableInfo}
      chartInfo={chartOption}
      dateFilter={true}
      defaultDate={{ startDate, endDate }}
      handleDateFilter={handleDateFilter}
      dropdownOptions={dropdownOptions}
      customDatepickerId={customDatepickerId}
      noContent={noData}
      widgetLoader={widgetLoader}
      date={date}
      columns={tableColumns}
      tableData={tableData}
      iscolumnClickable={true}
      enableDateRangeLimit={false}
      isDrill={isDrill}
      handleDrillToggle={handleDrillToggle}
      showDrillToggle={true}
    />
  );
};

export default RecentIncident;
