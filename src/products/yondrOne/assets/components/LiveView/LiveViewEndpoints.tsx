import React, { useEffect, useState, useRef, useCallback, memo } from "react";
import {
  Box,
  Typography,
  Card,
  Grid,
  CircularProgress,
  Switch,
} from "@mui/material";
import "./liveview.scss";
import ReactECharts from "echarts-for-react";
import { useSelector } from "react-redux";
import type { EChartsOption } from "echarts";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../../theme/palette";
import { LiveViewAssetEndpoints } from "../../providers/AssetRegisterProviders";
import { getformattedDateTime } from "../../../../../core/utilities/Misc";
import {
  ApiEndpointResponse,
  EndpointPoint,
  Props,
  DataStore,
} from "./model/liveViewInterface";
import LiveViewSignalRConnection, {
  EndpointDto,
} from "./LiveViewSignalRConnection";

const REFRESH_INTERVAL_MS = 1000;
const getChartColors = (themeColors: ReturnType<typeof palette>) => [
  themeColors.info.main,
  themeColors.warning.main,
  themeColors.success.main,
  themeColors.error.main,
  themeColors.widgets.purple,
  themeColors.widgets.cyan,
];

const AssetLiveViewEndpoints: React.FC<Props> = ({ assetId }) => {
  const { t } = useTranslation(["common", "liveView"]);
  const themeColors = palette();
  const defaultSite = useSelector((store: any) => store.appState);
  const siteId = useSelector((store: any) => store.appState).defaultSiteID;
  const dataStoreRef = useRef<DataStore>({
    parent: new Map(),
    self: new Map(),
    child: new Map(),
  });
  const tagCategoryRef = useRef<Map<string, keyof DataStore>>(new Map());
  const tagFocusMapRef = useRef<Map<string, boolean>>(new Map());
  const chartRefs = useRef<{
    parent: ReactECharts | null;
    self: ReactECharts | null;
    child: ReactECharts | null;
  }>({ parent: null, self: null, child: null });

  const isPausedRef = useRef(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [focusMode, setFocusMode] = useState<boolean>(false);
  const [hasEndpoints, setHasEndpoints] = useState<boolean>(true);
  const normalizeTag = (tag: string) => tag.replace(/^EP:\d+:/, "");
  const formatLegendName = (tag: string) => tag.replace(/^EP:\d+:/, "");

  const processInitialData = useCallback(
    (apiData: ApiEndpointResponse) => {
      const processPoints = (points: any[]) => {
        const map = new Map<string, EndpointPoint[]>();
        if (!points) return map;
        points.forEach((p) => {
          const fullTag = normalizeTag(p.tag);
          if (!tagFocusMapRef.current.has(fullTag))
            tagFocusMapRef.current.set(fullTag, p.isFocus);
          const point: EndpointPoint = {
            tag: fullTag,
            value: p.realVal,
            recordedAt: p.recordedAt,
            rUnixTime: p.rUnixTimeAt,
            isFocused: p.isFocus,
          };
          if (!map.has(fullTag)) map.set(fullTag, []);
          map.get(fullTag)?.push(point);
        });
        return map;
      };
      dataStoreRef.current.parent = processPoints(apiData.parent);
      dataStoreRef.current.self = processPoints(apiData.selected);
      dataStoreRef.current.child = processPoints(apiData.children);

      const totalEndpoints =
        dataStoreRef.current.parent.size +
        dataStoreRef.current.self.size +
        dataStoreRef.current.child.size;
      setHasEndpoints(totalEndpoints > 0);

      tagCategoryRef.current.clear();
      const registerTags = (list: any[], type: keyof DataStore) => {
        list?.forEach((item) => {
          const fullTag = normalizeTag(item.tag);
          tagCategoryRef.current.set(fullTag, type);
        });
      };
      registerTags(apiData.parent, "parent");
      registerTags(apiData.selected, "self");
      registerTags(apiData.children, "child");
    },
    [siteId]
  );

  useEffect(() => {
    if (!assetId) return;
    const init = async () => {
      setIsLoading(true);
      try {
        const response = await LiveViewAssetEndpoints(assetId);
        processInitialData(response.data);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, [assetId, processInitialData]);

  useEffect(() => {
    let scrollTimeout: any;

    const onScroll = () => {
      isPausedRef.current = true;
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        isPausedRef.current = false;
      }, 150);
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLiveUpdate = useCallback((dto: EndpointDto) => {
    if (!dto || dto.realVal === null) return;
    const tagKey = normalizeTag(dto.tag);

    const category = tagCategoryRef.current.get(tagKey);
    if (!category) return;

    const preservedIsFocus = tagFocusMapRef.current.get(tagKey) ?? false;
    const newPoint: EndpointPoint = {
      tag: tagKey,
      value: dto.realVal,
      recordedAt: dto.recordedAt || new Date().toISOString(),
      rUnixTime: dto.rUnixTimeAt || Date.now(),
      isFocused: preservedIsFocus,
    };

    const store = dataStoreRef.current[category];
    if (store.has(tagKey)) {
      const arr = store.get(tagKey)!;
      arr.push(newPoint);
      const currentTime = Date.now();
      const threeHoursAgo = currentTime - 3 * 60 * 60 * 1000;
      const bufferTime = 30 * 60 * 1000;
      const deletionThreshold = threeHoursAgo - bufferTime;
      while (arr.length >= 2 && arr[1].rUnixTime < deletionThreshold) {
        arr.shift();
      }
      if (arr.length > 10000) arr.shift();
    }
  }, []);

  const getCategoryEndpointCount = useCallback(
    (category: keyof DataStore) => {
      const dataMap = dataStoreRef.current[category];
      let count = 0;
      dataMap.forEach((points) => {
        const lastPoint = points[points.length - 1];
        if (focusMode && lastPoint && !lastPoint.isFocused) return;
        if (points.length > 0) count++;
      });
      return count;
    },
    [focusMode]
  );

  const hideAllTooltips = useCallback(() => {
    (["parent", "self", "child"] as const).forEach((key) => {
      const chart = chartRefs.current[key]?.getEchartsInstance();
      chart?.dispatchAction({ type: "hideTip" });
    });
  }, []);

  const getOption = useCallback(
    (category: keyof DataStore, color: string) => {
      const dataMap = dataStoreRef.current[category];
      const chartColors = getChartColors(themeColors);
      const series: any[] = [];
      const currentTime = Date.now();
      const threeHoursAgo = currentTime - 3 * 60 * 60 * 1000;

      let i = 0;
      dataMap.forEach((points, tag) => {
        const lastPoint = points[points.length - 1];
        if (focusMode && lastPoint && !lastPoint.isFocused) return;
        const filteredData = points
          .filter((p) => p.rUnixTime >= threeHoursAgo - 300000)
          .map((p) => [p.rUnixTime, p.value]);

        if (filteredData.length > 0) {
          series.push({
            id: tag,
            name: formatLegendName(tag),
            type: "line",
            showSymbol: false,
            data: filteredData,
            lineStyle: {
              width: 2,
              cap: "round",
              join: "round",
            },
            itemStyle: {
              color: chartColors[i % chartColors.length],
            },
            emphasis: {
              disabled: true,
            },
            progressive: 0,
          });
          i++;
        }
      });

      return {
        group: category,
        color: [color, ...chartColors],
        tooltip: {
          trigger: "axis",
          appendToBody: true,
          confine: false,
          enterable: true,
          extraCssText: "pointer-events: auto; z-index: 1000;",
          backgroundColor: "rgba(255, 255, 255, 0.98)",
          borderColor: themeColors.grey[300],
          borderWidth: 1,
          borderRadius: 8,
          padding: 0,
          axisPointer: {
            show: false,
          },
          position: function (point, _params, _dom, _rect, size) {
            const mouseX = point[0];
            const mouseY = point[1];
            const tooltipWidth = size.contentSize[0];
            const tooltipHeight = size.contentSize[1];
            const viewWidth = size.viewSize[0];
            const viewHeight = size.viewSize[1];

            let x, y;

            if (category === "parent") {
              x = mouseX + 10;
            } else {
              if (mouseX + tooltipWidth + 10 < viewWidth) x = mouseX + 10;
              else x = mouseX - tooltipWidth - 10;
            }

            y = mouseY - tooltipHeight / 2;
            if (y + tooltipHeight > viewHeight - 10)
              y = viewHeight - tooltipHeight - 10;
            if (y < 10) y = 10;
            return [x, y];
          },
          formatter: (params: any) => {
            if (!params || !Array.isArray(params) || params.length === 0)
              return "";
            const timestamp = params[0]?.axisValue
              ? getformattedDateTime({
                  date: new Date(params[0].axisValue),
                  showTime: true,
                  defaultSite: defaultSite,
                })
              : "";
            const sortedParams = [...params].sort(
              (a, b) => (b.value?.[1] || 0) - (a.value?.[1] || 0)
            );
            const showScrollIndicator = sortedParams.length > 15;
            let content = `
            <div style="max-width: 320px; display: flex; flex-direction: column; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
              <div style="font-weight: 600; font-size: 12px; color: ${themeColors.grey[800]}; padding: 10px 12px 8px; border-bottom: 1px solid ${themeColors.grey[300]}; background: ${themeColors.grey[100]}; border-radius: 8px 8px 0 0;">
                ${timestamp}
              </div>
              <div style="overflow-y: auto; overflow-x: hidden; max-height: 280px; padding: 4px 0; scrollbar-width: thin; scrollbar-color: ${themeColors.grey[400]} ${themeColors.grey[200]};">
            `;
            sortedParams.forEach((item: any) => {
              const itemColor = item.color || themeColors.grey[600];
              const seriesName = item.seriesName || "Unknown";
              const value =
                typeof item.value?.[1] === "number"
                  ? item.value[1].toFixed(2)
                  : "N/A";
              content += `
              <div style="display: flex; align-items: center; justify-content: space-between; padding: 6px 12px; gap: 12px;">
                <div style="display: flex; align-items: center; gap: 8px; min-width: 0; flex: 1;">
                  <span style="width: 8px; height: 8px; border-radius: 50%; background-color: ${itemColor}; flex-shrink: 0;"></span>
                  <span style="font-size: 11px; color: ${themeColors.grey[600]}; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${seriesName}">${seriesName}</span>
                </div>
                <span style="font-weight: 600; font-size: 12px; color: ${themeColors.grey[800]}; flex-shrink: 0;">${value}</span>
              </div>`;
            });
            content += `</div>`;
            if (showScrollIndicator) {
              content += `<div style="font-size: 10px; color: ${
                themeColors.grey[500]
              }; text-align: center; padding: 6px 12px; border-top: 1px solid ${
                themeColors.grey[300]
              }; background: ${
                themeColors.grey[100]
              }; border-radius: 0 0 8px 8px;">${t("scrollForMore", {
                ns: "liveView",
              })} (${sortedParams.length} ${t("totalItems", {
                ns: "liveView",
              })})</div>`;
            }
            content += `</div>`;
            return content;
          },
        },
        legend: { type: "scroll", bottom: 0 },
        grid: { top: 30, left: 50, right: 30, bottom: 60 },
        xAxis: {
          type: "time",
          min: threeHoursAgo,
          max: currentTime,
          boundaryGap: false,
          splitLine: { show: false },
          axisPointer: { show: true },
          axisLabel: {
            formatter: (value: number) => {
              const formatted = getformattedDateTime({
                date: new Date(value),
                showTime: true,
                defaultSite: defaultSite,
                onlyTime: true,
              });
              if (formatted.includes(" ")) return formatted.split(" ").pop();
              return formatted;
            },
            rotate: 45,
            fontSize: 10,
            margin: 10,
            hideOverlap: true,
            showMaxLabel: true,
          },
        },
        yAxis: {
          type: "value",
          splitLine: { lineStyle: { type: "dashed" } },
          axisLine: { show: true },
          axisTick: { show: true },
        },
        series: series.length ? series : [{ type: "line", data: [] }],
      } as EChartsOption;
    },
    [focusMode, themeColors, defaultSite, t]
  );

  useEffect(() => {
    if (isLoading) return;

    const interval = setInterval(() => {
      if (isPausedRef.current) return;

      const currentTime = Date.now();
      const threeHoursAgo = currentTime - 3 * 60 * 60 * 1000;
      const bufferTime = 30 * 60 * 1000;
      const deletionThreshold = threeHoursAgo - bufferTime;

      (["parent", "self", "child"] as const).forEach((category) => {
        const dataMap = dataStoreRef.current[category];
        dataMap.forEach((points) => {
          while (
            points.length >= 2 &&
            points[1].rUnixTime < deletionThreshold
          ) {
            points.shift();
          }
        });
      });

      const parentChart = chartRefs.current.parent?.getEchartsInstance();
      const selfChart = chartRefs.current.self?.getEchartsInstance();
      const childChart = chartRefs.current.child?.getEchartsInstance();

      if (parentChart)
        parentChart.setOption(getOption("parent", themeColors.info.main));
      if (selfChart)
        selfChart.setOption(getOption("self", themeColors.orange.main));
      if (childChart)
        childChart.setOption(getOption("child", themeColors.success.main));
    }, REFRESH_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [isLoading, getOption, themeColors]);

  LiveViewSignalRConnection({
    assetId,
    siteId,
    onLiveUpdateReceived: handleLiveUpdate,
  });

  if (isLoading)
    return (
      <Box className="loading-container">
        <CircularProgress style={{ color: themeColors.orange.main }} />
      </Box>
    );

  if (!hasEndpoints) {
    return (
      <Box className="no-endpoints-container">
        <Typography color="text.secondary">
          {t("noEndpointsLinked", { ns: "liveView" })}
        </Typography>
      </Box>
    );
  }

  return (
    <Box className="endpoints-wrapper">
      <Card className="focus-mode-card">
        <Box className="focus-mode-container">
          <Box className="focus-mode-controls">
            <Typography variant="body2" fontWeight={500}>
              {t("focusMode", { ns: ["liveView"] })}
            </Typography>
            <Switch
              checked={focusMode}
              onChange={(e) => setFocusMode(e.target.checked)}
              sx={{
                "& .MuiSwitch-switchBase.Mui-checked": {
                  color: themeColors.orange.main,
                },
                "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                  backgroundColor: themeColors.orange.main,
                },
              }}
            />
          </Box>
          <Typography variant="caption" color="text.secondary">
            {focusMode
              ? t("showingSelectedSensors", { ns: ["liveView"] })
              : t("showingAllSensors", { ns: ["liveView"] })}
          </Typography>
        </Box>
      </Card>

      <Grid container spacing={3}>
        {(["parent", "self", "child"] as const).map((key) => {
          const endpointCount = getCategoryEndpointCount(key);

          return (
            <Grid item xs={12} md={4} key={key}>
              <Card
                className="chart-card"
                onMouseEnter={() => {
                  isPausedRef.current = true;
                }}
                onMouseLeave={() => {
                  isPausedRef.current = false;
                  hideAllTooltips();
                }}
              >
                <Typography className="chart-header">
                  {key === "parent"
                    ? t("parentAssets", { ns: "liveView" })
                    : key === "self"
                    ? t("currentAsset", { ns: "liveView" })
                    : t("childAssets", { ns: "liveView" })}
                </Typography>
                {endpointCount === 0 ? (
                  <Box
                    className="empty-chart-container"
                    style={{ color: "rgba(0, 0, 0, 0.6)" }}
                  >
                    <Typography variant="body2">
                      {focusMode
                        ? t("noFocusEndpoint", { ns: "liveView" })
                        : t("noEndpointsLinked", { ns: "liveView" })}
                    </Typography>
                  </Box>
                ) : (
                  <ReactECharts
                    ref={(e) => {
                      chartRefs.current[key] = e;
                    }}
                    option={getOption(
                      key,
                      key === "parent"
                        ? themeColors.info.main
                        : key === "self"
                        ? themeColors.orange.main
                        : themeColors.success.main
                    )}
                    notMerge={true}
                    style={{
                      height: "100%",
                      width: "100%",
                      // overflow: "visible",
                    }}
                    opts={{ renderer: "canvas" }}
                  />
                )}
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
};
export default memo(AssetLiveViewEndpoints);
