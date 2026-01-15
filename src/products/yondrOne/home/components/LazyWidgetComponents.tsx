import { lazy } from "react";

// Lazy load all widget components for code splitting
export const LazyAlarms = lazy(() => import("./widgets/Alarms"));
export const LazyItLoad = lazy(() => import("./widgets/ItLoad"));
export const LazyTelemetryWidget = lazy(
  () => import("./widgets/TelemetryWidget")
);
export const LazyCarbonProduced = lazy(
  () => import("./widgets/CarbonProduced")
);
export const LazyPUE = lazy(() => import("./widgets/PUE"));
export const LazyPUEvsLoad = lazy(() => import("./widgets/PUEvsLoad"));
export const LazySiteLoadMetricHistory = lazy(
  () => import("./widgets/SiteLoadMetricHistory")
);
export const LazyMaintenancePerformance = lazy(
  () => import("./widgets/MaintenancePerformance")
);
export const LazySiteLoadMetric = lazy(() => import("./widgets/SiteLoad"));
export const LazyRecentIncident = lazy(
  () => import("./widgets/RecentIncident")
);
export const LazySiteReliability = lazy(
  () => import("./widgets/SiteReliability")
);
export const LazyFacilityUptime = lazy(
  () => import("./widgets/FacilityUptime")
);
export const LazyIncidentNotifications = lazy(
  () => import("./widgets/IncidentNotifications")
);
export const LazyWorkOrderStatus = lazy(
  () => import("./widgets/WorkOrderStatus")
);

export const LazyNonStatutoryWorkOrder = lazy(
  () => import("./widgets/NonStatutoryWorkOrder")
);

export const LazyStatutoryWorkOrder = lazy(
  () => import("./widgets/StatutoryWorkOrder")
);
// Export the wrapper component
export { default as LazyWidgetWrapper } from "./LazyWidgetWrapper";

export const CancelledWorkOrder = lazy(
  () => import("./widgets/CancelledWorkOrders")
);

export const LazyAgedWorkOrder = lazy(
  () => import("./widgets/AgedWorkOrder")
)
export const LazyNotificationSent = lazy(
  () => import("./widgets/NotificationSent")
);
