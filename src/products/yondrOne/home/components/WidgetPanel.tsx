import { useCallback, useMemo, useState } from "react";
import DateDropdown from "../../../../components/DateDropDown/DateDropDown";
import { Box, Grid, Stack, Typography } from "@mui/material";
import { AntSwitch } from "../HomeStyles";
import { useTranslation } from "react-i18next";
import ReactEcharts from "echarts-for-react";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { ICONS } from "../../../../assets/Icons";
import TableView from "./widgets/TableView";
import { getformattedDateTime } from "../../../../core/utilities/Misc";
import { useSelector } from "react-redux";

const WidgetPanel: React.FC<any> = ({
  // formatterTooltip,
  toggleView = true,
  tableInfo,
  chartInfo,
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
  customDatepickerId,
  enableDateRangeLimit = true, // Default to true to maintain existing behavior
  dateRangeLimit = 45, // Default to 45 days
  isDrill = false,
  handleDrillToggle,
  showDrillToggle = false,
}: any) => {
  const [activeView, setActiveView] = useState("chart");
  const [zoomState, setZoomState] = useState<any>(null);
  const validatedDate = date ? new Date(date) : new Date();
  const { t } = useTranslation(["common", "widgets"]);
  const sitesData = useSelector((store: any) => store.appState);

  // const FormatTooltip = () => {
  //   if (formatterTooltip) {
  //     return (params: any) => {
  //       if (!Array.isArray(params)) return "";
  //       const dateTime = new Date(
  //         params[0]?.axisValue || "Unknown Date/Time"
  //       ).toLocaleString(undefined, {
  //         year: "numeric",
  //         month: "2-digit",
  //         day: "2-digit",
  //         hour: "2-digit",
  //         minute: "2-digit",
  //         second: "2-digit",
  //         hour12: false,
  //       });

  //       let content = `<div style="text-align: left;"><strong>${dateTime}</strong><br/>`;
  //       content += params
  //         .map((item) => {
  //           const {
  //             marker = "",
  //             seriesName = "Unknown Series",
  //             value = "",
  //           } = item;
  //           return `
  //       <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 8px;">
  //         <span style="margin-right: 20px; display: flex; align-items: center;">${marker} ${seriesName}</span>
  //         <strong>${value}</strong>
  //       </div>
  //     `;
  //         })
  //         .join("");

  //       content += `</div>`;
  //       return content;
  //     };
  //   } else {
  //     return null;
  //   }
  // };

  const handleDateRangeSelected = (start: any, end: any) => {
    handleDateFilter({ startDate: start, endDate: end });
  };

  const handleViewChange = (newView: "chart" | "table") => {
    setActiveView(newView);
  };

  const handleDataZoom = useCallback((params: any) => {
    if (params?.batch && params?.batch?.length > 0) {
      const { start, end } = params?.batch[0];
      setZoomState({ start: start, end: end });
    } else {
      const { start, end } = params;
      setZoomState({ start: start, end: end });
    }
  }, []);

  const onChartReady = (chart: any) => {
    window.addEventListener("resize", chart?.resize);
    chart.on("click", handleDrilldown);
    if (isDrillDown) {
      chart.on("click", handleDrilldownBack);
    }
  };

  const processedData = useMemo(() => {
    if (!chartInfo) return null;
    if (chartInfo?.dataZoom && zoomState) {
      return {
        ...chartInfo,
        dataZoom: zoomState,
      };
    } else {
      return chartInfo;
    }
  }, [chartInfo]);

  return (
    <Box
      sx={{
        position: "relative",
        height: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {widgetLoader ? (
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          height="100%"
          className="alarms-loader"
        >
          <img src={ICONS.LOADING_GIF} alt="loading-gif" />
        </Box>
      ) : (
        <>
          <Box
            sx={{
              padding: 0,
              height: 40,
              marginBottom: 1,
            }}
          >
            {/* Default display of toggle and date filter */}
            {!isDrillDown && (
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="baseline"
              >
                <Box>
                  <Stack direction="row" spacing={2} alignItems="center">
                    {/* Display toggle between chart and table */}
                    {toggleView && (
                      <Stack direction="row" spacing={0.7} alignItems="center">
                        <Box
                          sx={{
                            display: "flex ",
                            flexDirection: "row",
                            gap: "3px",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Typography
                              sx={{
                                fontSize: "12px !important",
                              }}
                              className={
                                activeView !== "table"
                                  ? "active-tab"
                                  : "non-active-tab"
                              }
                            >
                              {t("chartView", { ns: ["widgets"] })}
                            </Typography>
                          </Box>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <AntSwitch
                              sx={{
                                margin: "0 auto",
                              }}
                              checked={activeView === "table"}
                              onChange={() =>
                                handleViewChange(
                                  activeView === "table" ? "chart" : "table"
                                )
                              }
                              inputProps={{ "aria-label": "view switch" }}
                            />
                          </Box>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Typography
                              sx={{
                                fontSize: "12px !important",
                              }}
                              className={
                                activeView === "table"
                                  ? "active-tab"
                                  : "non-active-tab"
                              }
                            >
                              {t("tableView", { ns: ["widgets"] })}
                            </Typography>
                          </Box>
                        </Box>
                      </Stack>
                    )}

                    {/* ADDED DRILLS TOGGLE  */}
                    {showDrillToggle && (
                      <Stack direction="row" spacing={0.7} alignItems="center">
                        <Box
                          sx={{
                            display: "flex",
                            flexDirection: "row",
                            gap: "3px",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Typography
                              sx={{
                                fontSize: "12px !important",
                              }}
                              className={
                                !isDrill ? "active-tab" : "non-active-tab"
                              }
                            >
                              {t("drills", { ns: ["widgets"] })}
                            </Typography>
                          </Box>
                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <AntSwitch
                              sx={{
                                margin: "0 auto",
                              }}
                              checked={isDrill}
                              onChange={(e) =>
                                handleDrillToggle &&
                                handleDrillToggle(e.target.checked)
                              }
                              inputProps={{ "aria-label": "drill switch" }}
                            />
                          </Box>
                        </Box>
                      </Stack>
                    )}
                  </Stack>
                </Box>
                <Box>
                  {/* Display date filter dropdown */}
                  {dateFilter && (
                    <Stack
                      direction="row"
                      spacing={1}
                      alignItems="center"
                      sx={{
                        whiteSpace: "nowrap",
                        padding: "0px 0px !important",
                      }}
                    >
                      <DateDropdown
                        customDatepickerId={customDatepickerId}
                        defaultDate={defaultDate}
                        onDateRangeSelected={handleDateRangeSelected}
                        dropdownOptions={dropdownOptions}
                        enableDateRangeLimit={enableDateRangeLimit}
                        dateRangeLimit={dateRangeLimit}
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
            {/* Display when drill down of echart is active */}
            {isDrillDown && (
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="baseline"
              >
                {/* Displaying back arrow for drill down  */}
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
                  {/* Display manual legends for drill down charts */}
                  <Grid
                    container
                    spacing={2}
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                  ></Grid>
                </Box>
              </Stack>
            )}
          </Box>
          <Box
            sx={{
              padding: 0,
              display: "flex",
              width: "100%",
              flexGrow: 1,
              height: "calc(100% - 65px)",
            }}
          >
            {activeView === "table" ? (
              <Box
                className="widget-table-view"
                sx={{
                  width: "100%",
                  height: "100%",
                }}
              >
                {iscolumnClickable ? (
                  <TableView
                    tableInfo={{
                      ...tableInfo,
                      data: tableData,
                      columns: columns,
                      style: { height: "100%" },
                    }}
                  />
                ) : (
                  <TableView
                    tableInfo={{
                      ...tableInfo,
                      style: { height: "100%" },
                    }}
                  />
                )}
              </Box>
            ) : noContent ? (
              <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                height="100%"
                width="100%"
                className="no-alarms-data"
              >
                <img
                  src={ICONS.NO_ALARMS}
                  alt="No data found"
                  style={{ width: "210px", height: "160px" }}
                />
              </Box>
            ) : activeView === "chart" && processedData?.length !== 0 ? (
              <Box height="100%" width="100%">
                <ReactEcharts
                  option={{
                    ...processedData,
                    tooltip: {
                      trigger: "item",
                      show: true,
                      axisPointer: {
                        type: "line",
                      },
                      // formatter: FormatTooltip(),
                    },
                    series: processedData?.series?.map((series: any) => ({
                      ...series,
                      title: {
                        show: false,
                      },
                    })),
                  }}
                  onEvents={{
                    datazoom: handleDataZoom,
                  }}
                  onChartReady={onChartReady}
                  style={{ height: "100%", width: "100%" }}
                />
              </Box>
            ) : (
              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  width: "100%",
                }}
              >
                {customRender}
              </Box>
            )}
          </Box>
          <Box
            sx={{
              padding: 0,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              position: "relative",
              zIndex: 99,
              height: 15,
              fontSize: 12,
              textAlign: "right",
              color: "grey",
              marginTop: "5px",
            }}
          >
            <Typography sx={{ fontSize: 11 }}>
              {getformattedDateTime({
                date: validatedDate,
                showTime: true,
                defaultSite: sitesData,
              })}
            </Typography>
          </Box>
        </>
      )}
    </Box>
  );
};

export default WidgetPanel;
