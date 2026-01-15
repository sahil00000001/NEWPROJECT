import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { CustomEndDateState } from "../model/HomeInterface";

const initialState = {
  list: [],
  liveDataConnection: true,
  PUEData: null,
  TelemetryData: null,
  ITLoadData: null,
  FacilityUptimeData: null,
  CarbonProducedData: null,
  SiteReliabilityData: null,
  SiteLoadMetricsData: null,
  PUEVsLoadData: null,
  MaintenancePerformanceData: null,
  OperationalWidgetData: null,
  CoreMetricsWidgetData: null,
  customEndDates: [] as CustomEndDateState[],
};

export const HomeRedux = createSlice({
  name: "HomeRedux",
  initialState,
  reducers: {
    loadList: (state: any, action: any) => {
      state.list = action.payload;
    },
    setLiveDataConnection: (state: any, action: PayloadAction<boolean>) => {
      state.liveDataConnection = action.payload;
    },
    setPUEData: (state: any, action: any) => {
      state.PUEData = action.payload;
    },
    setTelemetryData: (state: any, action: any) => {
      state.TelemetryData = action.payload;
    },
    setITLoadData: (state: any, action: any) => {
      state.ITLoadData = action.payload;
    },
    setFacilityUptimeData: (state: any, action: any) => {
      state.FacilityUptimeData = action.payload;
    },
    setCarbonProducedData: (state: any, action: any) => {
      state.CarbonProducedData = action.payload;
    },
    setSiteReliabilityData: (state: any, action: any) => {
      state.SiteReliabilityData = action.payload;
    },
    setSiteLoadMetricsData: (state: any, action: any) => {
      state.SiteLoadMetricsData = action.payload;
    },
    setPUEVsLoadData: (state: any, action: any) => {
      state.PUEVsLoadData = action.payload;
    },
    setMaintenancePerformanceData: (state: any, action: any) => {
      state.MaintenancePerformanceData = action.payload;
    },
    seOperationalWidgetData: (state: any, action: any) => {
      state.OperationalWidgetData = action.payload?.Operational;
    },
    setCoreMetricsWidgetData: (state: any, action: any) => {
      state.CoreMetricsWidgetData = action.payload?.CoreMetrics;
    },
    setCustomDateSelection(state, action: PayloadAction<CustomEndDateState>) {
      const existingIndex = state.customEndDates.findIndex(
        (item) => item.id === action.payload.id
      );

      if (existingIndex >= 0) {
        state.customEndDates[existingIndex] = {
          ...state.customEndDates[existingIndex],
          ...action.payload,
        };
      } else {
        state.customEndDates.push(action.payload);
      }
    },
  },
});

export const {
  loadList,
  setLiveDataConnection,
  setPUEData,
  setTelemetryData,
  setITLoadData,
  setFacilityUptimeData,
  setCarbonProducedData,
  setSiteReliabilityData,
  setSiteLoadMetricsData,
  setPUEVsLoadData,
  setMaintenancePerformanceData,
  setCustomDateSelection,
  seOperationalWidgetData,
  setCoreMetricsWidgetData,
} = HomeRedux.actions;

export default HomeRedux.reducer;
