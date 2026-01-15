import { useState } from "react";
import DateDropdown, {
  FormattedDateTime,
} from "../../../../components/DateDropDown/DateDropDown";
import { Box, Grid, Stack, Typography } from "@mui/material";
import { AntSwitch } from "../HomeStyles";
import { useTranslation } from "react-i18next";
import CustomTable from "../../../../components/table/CustomTable";
import ReactEcharts from "echarts-for-react";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { ICONS } from "../../../../assets/Icons";
import { palette } from "../../../../theme/palette";
import { GLOBAL } from "../../../../app/constants/AppConstants";
import { useThemeContext } from "../../../../theme/ThemeProvider";

const WidgetPanel: React.FC<any> = ({
  toggleView = true,
  tableInfo,
  chartInfo,
  chartContent,
  dateFilter = false,
  defaultDate,
  customFilter,
  isDrillDown,
  customRender,
  handleDateFilter,
  handleDrilldown,
  handleDrilldownBack,
  noContent,
  widgetLoader,
  dropdownOptions,
  date,
  iscolumnClickable = false,
  columns,
  tableData,
  isMapWidget = false,
  name,
  customDatepickerId,
}: any) => {
  const colors = palette();
  const { mode } = useThemeContext();
  const currentTheme = colors.header[mode] || colors.header.default;
  const [activeView, setActiveView] = useState("chart");
  const validatedDate = date ? new Date(date) : new Date();
  const { t } = useTranslation(["common", "widgets"]);
  const isGlobalProject = import.meta.env.VITE_APP_NAME === GLOBAL;
  const handleDateRangeSelected = (start: any, end: any) => {
    handleDateFilter({ startDate: start, endDate: end });
  };

  const handleViewChange = (newView: "chart" | "table") => {
    setActiveView(newView);
  };

  const onChartReady = (chart: any) => {
    window.addEventListener("resize", chart.resize);
    chart.on("click", handleDrilldown);
    if (isDrillDown) {
      chart.on("click", handleDrilldownBack);
    }
  };

  const headerStyle = {
    backgroundColor: currentTheme.background,
    color: "white",
    padding: "8px",
  };

  return (
    <Box sx={{ position: "relative", height: "100%" }}>
      {widgetLoader ? (
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          height="300px"
          className="alarms-loader"
        >
          <img src={ICONS.LOADING_GIF} alt="loading-gif" />
        </Box>
      ) : (
        <>
          <Box
            sx={{
              padding: 0,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",

              ...(isMapWidget ? {} : { minHeight: 20 }),
              ...(!toggleView && name ? headerStyle : {}),
            }}
          >
            {!isDrillDown && (
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="baseline"
              >
                <Box>
                  {toggleView ? (
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography
                        className={
                          activeView !== "table"
                            ? "active-tab"
                            : "non-active-tab"
                        }
                      >
                        {t("chartView", { ns: ["widgets"] })}
                      </Typography>
                      <AntSwitch
                        checked={activeView === "table"}
                        onChange={() =>
                          handleViewChange(
                            activeView === "table" ? "chart" : "table"
                          )
                        }
                        inputProps={{ "aria-label": "view switch" }}
                      />
                      <Typography
                        className={
                          activeView === "table"
                            ? "active-tab"
                            : "non-active-tab"
                        }
                      >
                        {t("tableView", { ns: ["widgets"] })}
                      </Typography>
                    </Stack>
                  ) : (
                    (isGlobalProject || name) && (
                      <Typography
                        sx={{
                          color:
                            !toggleView && name
                              ? "inherit"
                              : colors.widgets.red,
                          fontSize: "15px",
                        }}
                      >
                        <strong>{name}</strong>
                      </Typography>
                    )
                  )}
                </Box>
                <Box>
                  {dateFilter && (
                    <Stack direction="row" spacing={1} alignItems="center">
                      <DateDropdown
                        isGlobal={true}
                        defaultDate={defaultDate}
                        onDateRangeSelected={handleDateRangeSelected}
                        dropdownOptions={dropdownOptions}
                        customDatepickerId={customDatepickerId}
                      />
                    </Stack>
                  )}
                  {customFilter && (
                    <Stack direction="row" spacing={1} alignItems="center">
                      {customFilter}
                    </Stack>
                  )}
                </Box>
              </Stack>
            )}
            {isDrillDown && (
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="baseline"
              >
                <Box justifyContent="space-between" alignItems="center">
                  <ArrowBackIcon
                    onClick={handleDrilldownBack}
                    style={{
                      cursor: "pointer",
                      color: "#FA4616",
                      zIndex: "999999999",
                    }}
                  />
                </Box>
                <Box>
                  <Grid
                    container
                    spacing={2}
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    width="400px"
                  ></Grid>
                </Box>
              </Stack>
            )}
          </Box>
          <Box
            sx={{
              padding: 0,
              display: "flex",
              flexDirection: "column",
              overflow: "visible",
              ...(isMapWidget ? { height: 367 } : { height: 280 }),
            }}
          >
            {noContent ? (
              <Box
                display="flex"
                flexDirection="column"
                justifyContent="center"
                alignItems="center"
                height="300px"
                className="no-alarms-data"
              >
                <img
                  src={ICONS.NO_ALARMS}
                  alt="No data found"
                  style={{ width: "50%", height: "50%" }}
                />
              </Box>
            ) : (
              <>
                {activeView === "table" ? (
                  <Box
                    className="widget-table-view"
                    sx={{
                      height: "100%",
                      overflow: "auto",
                      flex: 1,
                      "& .MuiTable-root": {
                        height: "auto",
                        maxHeight: "100%",
                      },
                    }}
                  >
                    {iscolumnClickable ? (
                      <CustomTable
                        tableInfo={{
                          ...tableInfo,
                          data: tableData,
                          columns: columns,
                        }}
                      />
                    ) : (
                      <CustomTable tableInfo={tableInfo} />
                    )}
                  </Box>
                ) : activeView === "chart" &&
                  (chartInfo?.length !== 0 || chartContent) ? (
                  chartContent ? (
                    chartContent
                  ) : (
                    <ReactEcharts
                      option={{
                        ...chartInfo,
                        tooltip: {
                          trigger: "item",
                          show: true,
                        },
                        series: chartInfo?.series?.map((series: any) => ({
                          ...series,
                        })),
                      }}
                      onChartReady={onChartReady}
                    />
                  )
                ) : (
                  <Box>{customRender}</Box>
                )}
              </>
            )}
          </Box>
          {!isMapWidget && (
            <Box
              sx={{
                padding: 0,
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
                position: "relative",
                height: 15,
                fontSize: 12,
                textAlign: "right",
                color: "grey",
                marginTop: "6px",
              }}
            >
              <Typography sx={{ fontSize: 11, marginRight: 2 }}>
                <FormattedDateTime date={validatedDate} showTime={true} />
              </Typography>
            </Box>
          )}
        </>
      )}
    </Box>
  );
};

export default WidgetPanel;
