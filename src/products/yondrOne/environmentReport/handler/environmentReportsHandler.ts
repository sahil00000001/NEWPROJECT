import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import {
  ISensorData,
  IEnvironmentFileResponse,
  IMeasurement,
  IDataHall,
  ISlaData,
} from "../models/environmentReportsInterface";
import i18n from "../../../../core/i18n/i18n";
import {
  GetMeasurements,
  GetDataHalls,
  GetEnvironmentReportData,
  GetSlaData,
} from "../provider/environmentReportsProvider";

const transformEnvironmentFileResponseToSensorData = (
  response: IEnvironmentFileResponse[],
  month: number,
  year: number
): ISensorData[] => {
  let totalSize = 0;
  for (let i = 0; i < response.length; i++) {
    if (response[i].content) totalSize += response[i].content.length;
  }

  if (totalSize === 0) return [];

  const result: ISensorData[] = new Array(totalSize);
  let idx = 0;

  for (let i = 0; i < response.length; i++) {
    const fileData = response[i];
    if (!fileData.content) continue;

    const isHumidity =
      fileData.filePath?.toLowerCase().includes("humidity") || false;
    const dataHallName = fileData.dataHallName;
    const content = fileData.content;

    for (let j = 0; j < content.length; j++) {
      const item = content[j];
      result[idx++] = {
        DataHallName: dataHallName,
        AisleName: item.aisleName,
        RealVal: item.realVal,
        RecordedAt: new Date(item.rUnixTimeAt).toISOString(),
        RUnixTimeAt: item.rUnixTimeAt,
        IsHumidity: isHumidity,
        Month: month,
        Year: year,
      };
    }
  }

  const finalResult = idx === totalSize ? result : result.slice(0, idx);
  finalResult.sort((a, b) => a.RUnixTimeAt - b.RUnixTimeAt);
  return finalResult;
};

const useEnvironmentReportsHandler = () => {
  const defaultSite = useSelector((store: any) => store.appState);
  const currentSiteId = useSelector(
    (store: any) => store.appState.currentSiteId
  );
  const { t } = useTranslation("environmentReports");

  const [sensorData, setSensorData] = useState<ISensorData[]>([]);
  const [selectedDataHall, setSelectedDataHall] = useState<string>("");
  const [selectedMonth, setSelectedMonth] = useState<number>(0);
  const [selectedYear, setSelectedYear] = useState<number>(0);
  const [selectedMeasurement, setSelectedMeasurement] = useState<string>("");
  const [measurements, setMeasurements] = useState<IMeasurement[]>([]);
  const [dataHallOptions, setDataHallOptions] = useState<string[]>([]);
  const [slaData, setSlaData] = useState<ISlaData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const abortControllerRef = useRef<AbortController | null>(null);

  // Static month options with translations
  const monthOptions = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1;
    const monthKeys = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December",
    ];

    const maxMonth = selectedYear === currentYear ? currentMonth : 12;
    
    return monthKeys.slice(0, maxMonth).map((monthKey, index) => ({
      value: index + 1,
      label: t(monthKey),
    }));
  }, [t, selectedYear]);

  // Static year options
  const yearOptions = useMemo(() => {
    const currentYear = new Date().getFullYear();
    return [
      currentYear,
      currentYear - 1,
      currentYear - 2,
      currentYear - 3,
      currentYear - 4,
    ];
  }, []);

  const breadcrumbs = useMemo(
    () => [
      {
        parent: t("Home", { ns: "home" }),
        parentPath: defaultSite?.defaultSite
          ? "/" + defaultSite?.defaultSite + "/home"
          : "/home",
        isActive: true,
        children: [
          { value: t("Reports"), path: "#", isActive: false },
          {
            value: t("EnvironmentReport"),
            path: defaultSite?.defaultSite
              ? "/" + defaultSite?.defaultSite + "/reports/environment-report"
              : "/reports/environment-report",
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language, defaultSite?.defaultSite]
  );

  // Fetch environment data - only when ALL fields are selected
  const fetchEnvironmentData = useCallback(async () => {
    if (
      !currentSiteId ||
      !selectedMeasurement ||
      !selectedDataHall ||
      !selectedMonth ||
      !selectedYear
    ) {
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    setLoading(true);
    try {
      const payload = {
        siteId: currentSiteId,
        month: selectedMonth,
        year: selectedYear,
        dataHallName: selectedDataHall,
        measurements: selectedMeasurement,
      };

      const res = await GetEnvironmentReportData(payload);

      if (res?.data && Array.isArray(res.data)) {
        if ("requestIdleCallback" in window) {
          (window as any).requestIdleCallback(
            () => {
              const transformed = transformEnvironmentFileResponseToSensorData(
                res.data,
                selectedMonth,
                selectedYear
              );
              setSensorData(transformed);
              setLoading(false);
            },
            { timeout: 1000 }
          );
        } else {
          setTimeout(() => {
            const transformed = transformEnvironmentFileResponseToSensorData(
              res.data,
              selectedMonth,
              selectedYear
            );
            setSensorData(transformed);
            setLoading(false);
          }, 0);
        }
      } else {
        setSensorData([]);
        setLoading(false);
      }
    } catch (error: any) {
      if (error?.name !== "AbortError") {
        console.error("Error fetching environment data:", error);
        setSensorData([]);
      }
      setLoading(false);
    }
  }, [
    currentSiteId,
    selectedMeasurement,
    selectedDataHall,
    selectedMonth,
    selectedYear,
  ]);

  // Fetch measurements on page load
  const fetchMeasurements = useCallback(async () => {
    if (!currentSiteId) return;

    try {
      const res = await GetMeasurements(currentSiteId);
      if (res?.data) {
        const list = Array.isArray(res.data) ? res.data : [res.data];
        setMeasurements(list);
      }
    } catch (error) {
      console.error("Error fetching measurements:", error);
      setMeasurements([]);
    }
  }, [currentSiteId]);

  // Fetch data halls for selected measurement
  const fetchDataHalls = useCallback(
    async (measurement: string) => {
      if (!currentSiteId || !measurement) return;

      try {
        const res = await GetDataHalls(currentSiteId, measurement);
        if (res?.data) {
          const list: IDataHall[] = Array.isArray(res.data)
            ? res.data
            : [res.data];
          const names = list.map((h) => h.name);
          setDataHallOptions(names);
        }
      } catch (error) {
        console.error("Error fetching data halls:", error);
        setDataHallOptions([]);
      }
    },
    [currentSiteId]
  );

  // Fetch SLA data for selected measurement
  const fetchSlaData = useCallback(
    async (measurement: string) => {
      if (!currentSiteId || !measurement) return;

      try {
        const res = await GetSlaData(currentSiteId, measurement);
        if (res?.data && Array.isArray(res.data) && res.data.length > 0) {
          const slaItem = res.data[0];
          setSlaData({
            min: slaItem.minVal ?? 0,
            max: slaItem.maxVal ?? 100,
          });
        } else if (res?.data && !Array.isArray(res.data)) {
          setSlaData({
            min: res.data.minVal ?? res.data.min ?? 0,
            max: res.data.maxVal ?? res.data.max ?? 100,
          });
        } else {
          setSlaData(null);
        }
      } catch (error) {
        console.error("Error fetching SLA data:", error);
        setSlaData(null);
      }
    },
    [currentSiteId]
  );

  // Fetch measurements on mount
  useEffect(() => {
    if (currentSiteId) {
      fetchMeasurements();
    }
  }, [currentSiteId, fetchMeasurements]);

  // Fetch environment data when all required fields are selected
  useEffect(() => {
    if (
      selectedMeasurement &&
      selectedDataHall &&
      selectedMonth &&
      selectedYear
    ) {
      fetchEnvironmentData();
    }
  }, [
    fetchEnvironmentData,
    selectedMeasurement,
    selectedDataHall,
    selectedMonth,
    selectedYear,
  ]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) abortControllerRef.current.abort();
    };
  }, []);

  const handleYearChange = useCallback((value: number) => {
    setSelectedYear(value);
    setSelectedMonth(0);
    setSelectedMeasurement("");
    setSelectedDataHall("");
    setDataHallOptions([]);
    setSensorData([]);
    setSlaData(null);
  }, []);

  // Month changes -> Reset Measurement, Data Hall
  const handleMonthChange = useCallback((value: number) => {
    setSelectedMonth(value);
    setSelectedMeasurement("");
    setSelectedDataHall("");
    setDataHallOptions([]);
    setSensorData([]);
    setSlaData(null);
  }, []);

  // Measurement changes -> Reset Data Hall only, fetch data halls & SLA
  const handleMeasurementChange = useCallback(
    (value: string) => {
      setSelectedMeasurement(value);
      setSelectedDataHall("");
      setDataHallOptions([]);
      setSensorData([]);
      setSlaData(null);

      if (value) {
        fetchDataHalls(value);
        fetchSlaData(value);
      }
    },
    [fetchDataHalls, fetchSlaData]
  );

  // Data Hall changes -> Only clear sensor data
  const handleDataHallChange = useCallback((value: string) => {
    setSelectedDataHall(value);
    setSensorData([]);
  }, []);

  // Memoized filtered data
  const temperatureData = useMemo(
    () => sensorData.filter((item) => !item.IsHumidity),
    [sensorData]
  );
  const humidityData = useMemo(
    () => sensorData.filter((item) => item.IsHumidity),
    [sensorData]
  );

  return {
    breadcrumbs,
    temperatureData,
    humidityData,
    sensorData,
    dataHallOptions,
    selectedDataHall,
    selectedMonth,
    selectedYear,
    selectedMeasurement,
    monthOptions,
    yearOptions,
    measurements,
    slaData,
    loading,
    handleDataHallChange,
    handleMonthChange,
    handleYearChange,
    handleMeasurementChange,
  };
};

export default useEnvironmentReportsHandler;