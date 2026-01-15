import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  DateRangeOption,
  MetricData,
} from "../model/EndpointRelationsInterface";
import * as echarts from "echarts";
import { EChartsOption } from "echarts-for-react";
import { SelectChangeEvent } from "@mui/material";
import { EndPointDeatils } from "../provider/EndpointRelationsProvider";
import { getformattedDateTime } from "../../../../core/utilities/Misc";

const EndpointDetailsHandler = () => {
  const chartRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation("endpointRelations");
  const chartInstanceRef = useRef<echarts.ECharts | null>(null);
  const dateRangeOptions = [
    { value: "today", label: t("Today", { ns: ["endpointRelations"] }) },
    {
      value: "yesterday",
      label: t("Yesterday", { ns: ["endpointRelations"] }),
    },
    {
      value: "last7days",
      label: t("Last7Days", { ns: ["endpointRelations"] }),
    },
    {
      value: "last30days",
      label: t("Last30Days", { ns: ["endpointRelations"] }),
    },
    {
      value: "thisMonth",
      label: t("ThisMonth", { ns: ["endpointRelations"] }),
    },
    {
      value: "lastMonth",
      label: t("LastMonth", { ns: ["endpointRelations"] }),
    },
  ];
  const [tagName, setTagName] = useState<string | null>("");
  const [metricData, setMetricData] = useState<MetricData | null>(null);
  const [timeSeriesData, setTimeSeriesData] = useState<[string, number][]>([]);
  const [dateRange, setDateRange] = useState<DateRangeOption>("today");
  const [loading, setLoading] = useState<boolean>(false);
  const [noData, setNoData] = useState<boolean>(false);
  const location = useLocation();
  const defaultSite = useSelector((store: any) => store.appState);
  const formatDate = (date: Date | string | null, showTime: boolean = true) => {
    return getformattedDateTime({
      date,
      showTime,
      defaultSite,
    });
  };

  const getDateRange = (
    range: DateRangeOption
  ): { startDate: Date; endDate: Date } => {
    const now = new Date();
    let endDate = new Date(now);
    let startDate = new Date(now);

    switch (range) {
      case "today":
        startDate = new Date(
          Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0)
        );
        endDate = new Date(
          Date.UTC(
            now.getFullYear(),
            now.getMonth(),
            now.getDate(),
            23,
            59,
            59,
            999
          )
        );
        break;
      case "yesterday":
        startDate = new Date(
          Date.UTC(
            now.getFullYear(),
            now.getMonth(),
            now.getDate() - 1,
            0,
            0,
            0,
            0
          )
        );

        endDate = new Date(
          Date.UTC(
            now.getFullYear(),
            now.getMonth(),
            now.getDate() - 1,
            23,
            59,
            59,
            999
          )
        );
        break;
      case "last7days":
        startDate = new Date(
          Date.UTC(
            now.getFullYear(),
            now.getMonth(),
            now.getDate() - 7,
            0,
            0,
            0,
            0
          )
        );
        endDate = new Date(
          Date.UTC(
            now.getFullYear(),
            now.getMonth(),
            now.getDate(),
            23,
            59,
            59,
            999
          )
        );
        break;
      case "last30days":
        startDate.setDate(now.getDate() - 30);
        break;
      case "thisMonth":
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case "lastMonth":
        startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        endDate = new Date(
          now.getFullYear(),
          now.getMonth(),
          0,
          23,
          59,
          59,
          999
        );
        break;
    }

    return { startDate, endDate };
  };

  const fetchData = async (range: DateRangeOption, tag: string | null) => {
    if (!defaultSite.currentSiteId || defaultSite.currentSiteId === 0) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const payload = {
      siteId: defaultSite.currentSiteId,
      tag: tag,
      fromDate: getDateRange(range).startDate,
      toDate: getDateRange(range).endDate,
    };

    try {
      const res: any = await EndPointDeatils(payload);

      if ((res && res.status === 200) || (res && res.status === 201)) {
        if (res?.data) {
          setMetricData({
            tag: res.data.tag,
            description: res.data.description || "-",
            type: res.data.type,
            value: null,
            unit: res.data.unit || "-",
            source: "PMS", // You can extract this from the tag or set it from API
            lastRecorded: "-",
          });
          if (res?.data?.data?.length === 0) {
            setNoData(true);
          }

          // Calculate statistics for metricData
          const values = res?.data?.data?.map((d: any) => d.realValue);
          const lastValue = values[values.length - 1];
          const lastTimestamp =
            res.data.data[res?.data?.data?.length - 1].timestamp;

          // Set metric data with calculated values

          // Transform the data array to chart format
          if (res.data.data && Array.isArray(res.data.data)) {
            setNoData(false);
            setMetricData({
              tag: res.data.tag,
              description: res.data.description || "-",
              type: res.data.type,
              value: lastValue,
              unit: res.data.unit || "-",
              source: "PMS", // You can extract this from the tag or set it from API
              lastRecorded: lastTimestamp,
            });
            const formattedData: [string, number][] = res.data.data.map(
              (point: { timestamp: string; realValue: number }) => [
                new Date(point.timestamp + "Z").getTime(), // Add 'Z' to treat as UTC
                point.realValue,
              ]
            );
            setTimeSeriesData(formattedData);
          }
        }
      } else {
        console.error("API Error:", res);
        setNoData(true);
      }
    } catch (err) {
      console.error("Error fetching data:", err);
    } finally {
      setLoading(false);
    }
  };

  // Handle date range change
  const handleDateRangeChange = (event: SelectChangeEvent<DateRangeOption>) => {
    const newRange = event.target.value as DateRangeOption;
    setDateRange(newRange);
  };

  // Fetch data on mount, when date range changes, or when siteId becomes valid
  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const tag = searchParams.get("tag");
    setTagName(tag);

    // Make API call as soon as siteId is not zero and tag exists
    if (
      tag &&
      tag !== "" &&
      defaultSite.currentSiteId &&
      defaultSite.currentSiteId !== 0
    ) {
      fetchData(dateRange, tag);
    }
  }, [dateRange, location, defaultSite.currentSiteId]);

  // Initialize and update chart
  useEffect(() => {
    if (!chartRef.current || timeSeriesData.length === 0) return;

    // Initialize chart if not already done
    if (!chartInstanceRef.current) {
      chartInstanceRef.current = echarts.init(chartRef.current);
    }

    const chartInstance = chartInstanceRef.current;

    const option: EChartsOption = {
      title: {
        text: "Value",
        left: 16,
        top: 16,
        textStyle: {
          fontSize: 14,
          fontWeight: 500,
          color: "#666",
        },
      },
      tooltip: {
        trigger: "axis",
        backgroundColor: "rgba(255, 255, 255, 0.95)",
        borderColor: "#e0e0e0",
        borderWidth: 1,
        textStyle: {
          color: "#333",
        },
        formatter: (params: any) => {
          const date = new Date(params[0].value[0]);
          const value = params[0].value[1];
          return `
            <div style="padding: 8px;">
              <div style="margin-bottom: 4px;">${formatDate(date)}</div>
              <div><strong>Value:</strong> ${value.toFixed(2)}</div>
            </div>
          `;
        },
      },
      grid: {
        left: "3%",
        right: "4%",
        bottom: "8%",
        top: "20%",
        containLabel: true,
      },
      xAxis: {
        type: "time",
        axisLabel: {
          // formatter: (value: number) => {
          //   const date = new Date(value);
          //   if (dateRange === "today" || dateRange === "yesterday") {
          //     return date.toLocaleTimeString([], {
          //       hour: "2-digit",
          //       minute: "2-digit",
          //     });
          //   }
          //   return `${date.getDate()} ${date.toLocaleString("default", {
          //     month: "short",
          //   })}`;
          // },
          formatter: (value: number) => {
            const date = new Date(value);

            if (dateRange === "today" || dateRange === "yesterday") {
              // For single day views, show only time
              return (
                formatDate(date, true).split(",")[1]?.trim() ||
                formatDate(date, true)
              );
            }

            // For multi-day views, show date without time
            return formatDate(date, false);
          },
          fontSize: 11,
          color: "#666",
        },
        axisLine: {
          lineStyle: {
            color: "#e0e0e0",
          },
        },
        splitLine: {
          show: false,
        },
      },
      toolbox: {
        right: 10,
        feature: {
          saveAsImage: {},
        },
      },
      yAxis: {
        type: "value",
        axisLabel: {
          fontSize: 11,
          color: "#666",
          formatter: (value: number) => {
            return value.toFixed(2);
          },
        },
        splitLine: {
          lineStyle: {
            color: "#f5f5f5",
            type: "solid",
          },
        },
        axisLine: {
          show: false,
        },
      },
      series: [
        {
          name: metricData?.type || "Real Value",
          type: "line",
          data: timeSeriesData,
          smooth: true,
          symbol: "circle",
          symbolSize: 4,
          lineStyle: {
            color: "#2196F3",
            width: 2,
          },
          itemStyle: {
            color: "#2196F3",
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: "rgba(33, 150, 243, 0.3)" },
              { offset: 1, color: "rgba(33, 150, 243, 0.05)" },
            ]),
          },
        },
      ],
    };

    chartInstance.setOption(option, true);

    // Handle window resize
    const handleResize = () => {
      chartInstance.resize();
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [timeSeriesData, dateRange, metricData]);

  // Cleanup chart on unmount
  useEffect(() => {
    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.dispose();
      }
    };
  }, []);

  const metadataRows = metricData
    ? [
        { label: "Tag", value: metricData.tag },
        { label: "Description", value: metricData.description || "-" },
        { label: "Type", value: metricData.type || "-" },
        { label: "Current Value", value: metricData?.value?.toFixed(2) || "-" },
        { label: "Unit", value: metricData?.unit || "-" },
        { label: "Source", value: metricData?.source || "-" },
        {
          label: "Last Recorded",
          value:
            (metricData?.lastRecorded &&
              formatDate(metricData?.lastRecorded)) ||
            "-",
        },
      ]
    : [];

  const breadcrumbs = useMemo(
    () => [
      {
        parent: t("Home", { ns: ["home"] }),
        parentPath: defaultSite?.defaultSite
          ? "/" + defaultSite?.defaultSite + "/home"
          : "/home",
        isActive: true,
        children: [
          {
            value: t("Telemetry", { ns: ["endpointRelations"] }),
            path: `/${defaultSite.defaultSite}/telemetry/endpoints`,
            isActive: true,
          },
          {
            value: t("EndpointDetails", { ns: ["endpointRelations"] }),
            path: "#",
            isActive: false,
          },
          {
            value: tagName,
            path: "#",
            isActive: false,
          },
        ],
      },
    ],
    [t, tagName]
  );

  return {
    breadcrumbs,
    loading,
    metadataRows,
    metricData,
    dateRange,
    chartRef,
    dateRangeOptions,
    tagName,
    noData,
    handleDateRangeChange,
  };
};

export default EndpointDetailsHandler;
