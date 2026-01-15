import { useEffect, useState } from "react";
import { Layout, Layouts } from "react-grid-layout";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "../../../../store/Store";
import {
  LazyAlarms,
  LazyItLoad,
  LazyTelemetryWidget,
  LazyCarbonProduced,
  LazyPUE,
  LazyPUEvsLoad,
  LazySiteLoadMetricHistory,
  LazyMaintenancePerformance,
  LazySiteLoadMetric,
  LazyRecentIncident,
  LazySiteReliability,
  LazyFacilityUptime,
  LazyIncidentNotifications,
  CancelledWorkOrder,
  LazyWorkOrderStatus,
  LazyNonStatutoryWorkOrder,
  LazyStatutoryWorkOrder,
  LazyAgedWorkOrder,
  LazyNotificationSent
} from "../components/LazyWidgetComponents";
import {
  GetUserPreferenceDashboard,
  WidgetList,
} from "../providers/HomeProviders";
import WidgetsSignalRConnection from "./WidgetsSignalRConnection";
import {
  seOperationalWidgetData,
  setCoreMetricsWidgetData,
} from "../redux/HomeRedux";
import CoreMetricsSignalRHandler from "./CoreMetricsSignalRHandler";

const HomeLayoutHandler = (props: any) => {
  const [welcomeView, setWelcomeView] = useState<boolean>(false);
  const [enableCoreMetricsConnection, setEnableCoreMetricsConnection] =
    useState<boolean>(false);
  const [enableOperationalConnection, setEnableOperationalConnection] =
    useState<boolean>(false);
  const dispatch = useDispatch();
  const [layoutData, setLayoutData] = useState<any[]>([]);
  const [widgetsList, setWidgetsList] = useState<any>([]);
  const [layouts, setLayouts] = useState<Layouts>({ lg: props.initialLayout });
  const [dashboardList, setDashboardList] = useState<any>([]);
  const [selectedDashboard, setSelectedDashboard] = useState<any>("");
  const siteId = useSelector((store: any) => store.appState)?.currentSiteId;
  const defaultSiteID = useSelector(
    (store: RootState) => store.appState.defaultSiteID
  );

  // Conditionally enable Operational connection based on widget presence
  const { data } = WidgetsSignalRConnection({
    type: "Operational",
    enableConnection: enableOperationalConnection,
  });

  // Conditionally enable CoreMetrics connection based on widget presence
  const { coreMetricsData }: any = CoreMetricsSignalRHandler({
    type: "CoreMetrics",
    enableConnection: enableCoreMetricsConnection,
  });

  const defaultSite = useSelector(
    (store: RootState) => store.appState.defaultSite
  );

  useEffect(() => {
    let selectedSiteId: any = null;

    if (siteId && siteId !== 0) {
      selectedSiteId = siteId;
    } else if (defaultSiteID && defaultSiteID !== 0) {
      selectedSiteId = defaultSiteID;
    }

    if (selectedSiteId) {
      getWidgetList(selectedSiteId);
    }
  }, [siteId, defaultSiteID]);

  useEffect(() => {
    function filterWidgetsByLayout(widgets: any[], layout: any[]) {
      const layoutIds = layout && layout?.map((item) => parseInt(item.i));
      const filteredWidgets =
        widgets && widgets?.filter((widget) => layoutIds.includes(widget.id));
      return filteredWidgets;
    }

    const filteredWidgets = filterWidgetsByLayout(widgetsList, layoutData);

    // Define required widget names for CoreMetrics connection
    const requiredCoreMetricsWidgetNames = [
      "ItLoad",
      "PUE",
      "PUEvsLoad",
      "SiteLoadMetrics",
    ];

    // Define required widget names for Operational connection
    const requiredOperationalWidgetNames = [
      "Telemetry",
      "CarbonProduced",
      "SiteReliability",
      "FacilityUptimeMonitor",
    ];

    // Check if any CoreMetrics widgets are present
    const hasCoreMetricsWidgets =
      filteredWidgets &&
      filteredWidgets?.some((widget) =>
        requiredCoreMetricsWidgetNames.includes(widget.name)
      );

    // Check if any Operational widgets are present
    const hasOperationalWidgets =
      filteredWidgets &&
      filteredWidgets?.some((widget) =>
        requiredOperationalWidgetNames.includes(widget.name)
      );

    // Enable/disable CoreMetrics connection based on widget presence
    setEnableCoreMetricsConnection(hasCoreMetricsWidgets);

    // Enable/disable Operational connection based on widget presence
    setEnableOperationalConnection(hasOperationalWidgets);

    // Only dispatch operational data if connection is enabled and data exists
    if (enableOperationalConnection && data) {
      dispatch(seOperationalWidgetData(data));
    }
  }, [data, widgetsList, layoutData, enableOperationalConnection]);

  useEffect(() => {
    // Only dispatch if connection is enabled and data exists
    if (enableCoreMetricsConnection && coreMetricsData) {
      dispatch(setCoreMetricsWidgetData(coreMetricsData));
    }
  }, [coreMetricsData, enableCoreMetricsConnection]);

  useEffect(() => {
    if (
      defaultSite !== null &&
      defaultSite !== undefined &&
      defaultSite !== ""
    ) {
      GetUserPreferenceDashboard(defaultSite).then((res: any) => {
        if (res?.data) {
          const data = res?.data?.map((item: any, index: number) => {
            return {
              ...item,
              id: index,
              label: item?.name,
            };
          });
          setDashboardList(data);
          const layoutItem = res?.data?.find(
            (item: any) => item?.jsonData && item.jsonData !== "[]"
          );
          if (!layoutItem) {
            setWelcomeView(true);
            setSelectedDashboard("Dashboard");
            setLayoutData([]);
          } else {
            setWelcomeView(
              layoutItem?.jsonData === null ||
                layoutItem?.jsonData === "" ||
                JSON.parse(layoutItem?.jsonData)?.length === 0
                ? true
                : false
            );
            setSelectedDashboard(layoutItem?.name);
            if (layoutItem?.jsonData) {
              const parsedLayout = JSON.parse(layoutItem.jsonData);
              const matchedWidgets = parsedLayout?.filter((layoutObj: any) =>
                widgetsList?.some((widget: any) => widget.id == layoutObj.i)
              );
              setLayoutData(matchedWidgets);
            } else {
              setLayoutData([]);
            }
          }
        } else {
          setWelcomeView(true);
          setSelectedDashboard("Dashboard");
          setLayoutData([]);
        }
      });
    }
  }, [defaultSite, widgetsList]);

  const getWidgetList = (siteId: string) => {
    WidgetList({ siteId }).then((res: any) => {
      if (res?.data?.length !== 0) {
        setWidgetsList(res?.data);
      } else {
        setWidgetsList([]);
      }
    });
  };

  const componentMapping: { [key: string]: React.FC } = {
    Alarm: LazyAlarms,
    MaintenancePerformance: LazyMaintenancePerformance,
    Telemetry: LazyTelemetryWidget,
    ItLoad: LazyItLoad,
    CarbonProduced: LazyCarbonProduced,
    PUE: LazyPUE,
    SiteReliability: LazySiteReliability,
    RecentIncident: LazyRecentIncident,
    SiteLoadMetrics: LazySiteLoadMetric,
    PUEvsLoad: LazyPUEvsLoad,
    FacilityUptimeMonitor: LazyFacilityUptime,
    SiteLoadMetricHistory: LazySiteLoadMetricHistory,
    IncidentNotifications: LazyIncidentNotifications,
    CancelledTickets: CancelledWorkOrder,
    TicketStatus: LazyWorkOrderStatus,
    NonStatutoryTicketStatus: LazyNonStatutoryWorkOrder,
    StatutoryTicketStatus: LazyStatutoryWorkOrder,
    AgedWorkOrder: LazyAgedWorkOrder,
    NotificationSent: LazyNotificationSent,
  };

  const generateLayout = (): Layout[] => {
    return layoutData.map(({ i, x, y, w, h }) => {
      return {
        i: i,
        x,
        y,
        w,
        h,
        static: true,
      };
    });
  };

  useEffect(() => {
    const newLayout = generateLayout();
    setLayouts({ lg: newLayout });
  }, [layoutData]);

  const handleDashboardChange = (value: any) => {
    setWelcomeView(
      value?.jsonData === null ||
        value?.jsonData === "" ||
        JSON.parse(value?.jsonData)?.length === 0
        ? true
        : false
    );
    setSelectedDashboard(value?.name);
    if (JSON.parse(value?.jsonData)?.length > 0) {
      const parsedLayout = JSON.parse(value?.jsonData);
      const matchedWidgets = parsedLayout?.filter((layoutObj: any) =>
        widgetsList?.some((widget: any) => widget.id == layoutObj.i)
      );
      setLayoutData(matchedWidgets);
    } else {
      setLayoutData([]);
    }
  };

  return {
    layoutData,
    componentMapping,
    layouts,
    welcomeView,
    widgetsList,
    dashboardList,
    selectedDashboard,
    handleDashboardChange,
    enableCoreMetricsConnection,
    enableOperationalConnection,
  };
};

export default HomeLayoutHandler;
