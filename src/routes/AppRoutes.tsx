import { Routes, Route, Navigate } from "react-router-dom";
import NoAccess from "../pages/no-access/NoAccess";
import Roles from "../pages/role/Roles";
import Sites from "../pages/sites/Sites";
import Buildings from "../pages/sites/components/Buildings";
import Locations from "../pages/sites/components/Locations";
import Rooms from "../pages/sites/components/Rooms";
import Floors from "../pages/sites/components/Floors";
import { lazy, Suspense } from "react";
import PageNotFound from "../pages/pageNotFound/PageNotFound";
import Contacts from "../products/yondrOne/contacts/contacts";
import AssetGroups from "../products/yondrOne/assetGroups/AssetGroups";
import Assets from "../products/yondrOne/assets/Assets";
import Glossary from "../products/yondrOne/glossary/Glossary";
import Manufacturers from "../products/yondrOne/manufacturers/Manufacturers";
import Dashboards from "../products/yondrOne/dashboards/Dashboards";
import ManageDashboards from "../products/yondrOne/dashboards/components/ManageDashboards";
import Home from "../products/yondrOne/home/Home";
import About from "../pages/about/About";
import Workflow from "../pages/workflow/Workflow";
import { useSelector } from "react-redux";
import { RootState } from "../store/Store";
import FreezeDates from "../products/yondrOne/FreezeDates/freezeDates";
import AssetTypes from "../products/yondrOne/assetTypes/AssetTypes";
import AssetDetails from "../products/yondrOne/assets/components/details/AssetDetails";

import AssetLiveView from "../products/yondrOne/assets/components/LiveView/LiveView";
// import  from "../pages/planner/Planner";
import FloorPlan from "../products/yondrOne/floorPlan/FloorPlan";
import TaskGroup from "../products/yondrOne/TaskGroup/TaskGroup";
import MaintenanceTask from "../products/yondrOne/maintenanceTask/MaintenanceTask";
import Tickets from "../pages/tickets/Tickets";
import ManageFloorPlan from "../products/yondrOne/floorPlan/components/ManageFloorPlan";
import Vendors from "../products/yondrOne/Vendors/Vendors";
import Helps from "../products/yondrOne/help/Help";
import Endpoints from "../products/yondrOne/endpoints/Endpoints";
import NewTickets from "../pages/newTicket/NewTicket";
import Support from "../products/yondrOne/YondrOneSupport/Support";
import MyTask from "../pages/MyTasks/Tickets";
import PlanningTable from "../pages/planningTable/planningTable";
import TicketsSLA from "../products/yondrOne/ticketsSLA/ticketsSLA";
import PlannerView from "../pages/planner/PlannerView";
import EndpointRelations from "../products/yondrOne/endpointRelations/EndpointRelations";
import ModernTicketInterface from "../pages/tickets/components/TicketDetailsNew/ModernTicketInterface";
import AssetRegister from "../products/yondrOne/assetRegister/AssetRegister";
import Slas from "../products/yondrOne/sla/Sla";
import FaultCodes from "../products/yondrOne/faultCodes/FaultCodes";
import FaultCodeDetails from "../products/yondrOne/faultCodeDetails/FaultCodeDetails";
import AllTestTickets from "../pages/tickets/test";
import RefrigerantLog from "../products/yondrOne/RefrigerantLog/RefrigerantLog";
import GeneratorRunLog from "../products/yondrOne/generatorRunLog/GeneratorRunLog";
import YNMSAssets from "../products/yondrOne/YNMSAssets/YNMSAssets";
import UserAuditLogs from "../products/yondrOne/userAuditLogs/UserAuditLogs";
import FaultySensorReport from "../products/yondrOne/reports/components/FaultySensorReport";
import EnvironmentReports from "../products/yondrOne/environmentReport/EnvironmentReports";
import UnauthorizedAccess from "../pages/unauthorizedAccess/UnauthorizedAcess";

import AssetAuditLogs from "../products/yondrOne/assetAuditLogs/AssetAuditLogs";
import AuditLogs from "../products/yondrOne/audits/Audits";
import ProtectedRoute from "./ProtectedRoutes";
import EndPointdetails from "../products/yondrOne/endpointRelations/details/details";

const Maintenance = lazy(
  () =>
    import(
      "../products/yondrOne/assetTypes/details/maintenance-view/MaintenanceTask"
    )
);

const User = lazy(() => import("../pages/users/Users"));

function AppRoutes() {
  const loggedIn: string = "logged";
  const allSites = useSelector((store: RootState) => store.appState.allSites);
  let routes;
  if (import.meta.env.VITE_APP_NAME === "YondrOne") {
    routes = (
      <>
        {/* Public/Unprotected Routes */}
        <Route path="/:siteId?/home" element={<Home status={loggedIn} />} />
        <Route
          path="/:siteId?/Account/login"
          element={<Navigate to="/" replace />}
        />
        <Route path="/not-found" element={<PageNotFound />} />
        <Route path="/:siteId?/unauthorized" element={<UnauthorizedAccess />} />
        <Route path="/:siteId?/no-access" element={<NoAccess />} />
        <Route
          path="/:siteId?/about"
          element={<About selectedOpen={loggedIn} />}
        />
        <Route
          path="/:siteId?/Maintenance/AssetDetails"
          element={<AssetDetails />}
        />
        <Route
          path="/:siteId?/tickets/ticketDetails/:id"
          element={<ModernTicketInterface />}
        />
        <Route
          path="/:siteId?/Asset/AssetLiveView"
          element={<AssetLiveView />}
        />
        <Route path="/:siteId?/tickets/newTicket" element={<NewTickets />} />

        {/* Protected Routes - Support */}
        <Route
          path="/:siteId?/support/contacts"
          element={
            <ProtectedRoute menuPath="support/contacts">
              <Contacts />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/support/YondrOne-Support"
          element={
            <ProtectedRoute menuPath="support/YondrOne-Support">
              <Support />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/support/glossaries"
          element={
            <ProtectedRoute menuPath="support/glossaries">
              <Glossary />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/support/help"
          element={
            <ProtectedRoute menuPath="support/help">
              <Helps />
            </ProtectedRoute>
          }
        />

        {/* Protected Routes - Assets */}
        <Route
          path="/:siteId?/assets"
          element={
            <ProtectedRoute menuPath="assets">
              <Assets />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/assets/asset-register"
          element={
            <ProtectedRoute menuPath="assets/asset-register">
              <AssetRegister />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/assets/generator-run-log"
          element={
            <ProtectedRoute menuPath="assets/generator-run-log">
              <GeneratorRunLog />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/assets/asset-groups"
          element={
            <ProtectedRoute menuPath="assets/asset-groups">
              <AssetGroups />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/assets/Refrigerant-log"
          element={
            <ProtectedRoute menuPath="assets/refrigerant-log">
              <RefrigerantLog />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/assets/manufacturers"
          element={
            <ProtectedRoute menuPath="assets/manufacturers">
              <Manufacturers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/assets/ynms"
          element={
            <ProtectedRoute menuPath="assets/ynms">
              <YNMSAssets />
            </ProtectedRoute>
          }
        />

        {/* Protected Routes - Maintenance */}
        <Route
          path="/:siteId?/maintenance/freeze-dates"
          element={
            <ProtectedRoute menuPath="maintenance/freeze-dates">
              <FreezeDates />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/reports/environment-reports"
          element={
            <ProtectedRoute menuPath="reports/environment-reports">
              <EnvironmentReports />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/maintenance/assettypes"
          element={
            <ProtectedRoute menuPath="maintenance/assettypes">
              <AssetTypes />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/maintenance/taskgroup"
          element={
            <ProtectedRoute menuPath="maintenance/taskgroup">
              <TaskGroup />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/maintenance/tasks"
          element={
            <ProtectedRoute menuPath="maintenance/tasks">
              <MaintenanceTask />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/maintenance/fault-codes"
          element={
            <ProtectedRoute menuPath="maintenance/fault-codes">
              <FaultCodes />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/maintenance/fault-codes/:faultCodeId"
          element={
            <ProtectedRoute menuPath="maintenance/fault-codes">
              <FaultCodeDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/maintenance/vendors"
          element={
            <ProtectedRoute menuPath="maintenance/vendors">
              <Vendors />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/maintenance/maintenance-tasks/:id"
          element={
            <ProtectedRoute menuPath="maintenance/tasks">
              <Maintenance />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/maintenance/planner"
          element={
            <ProtectedRoute menuPath="Maintenance/Planner">
              <PlannerView />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/maintenance/floorplans"
          element={
            <ProtectedRoute menuPath="maintenance/floorplans">
              <FloorPlan />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/maintenance/floorplan/manage/:floorPlanId"
          element={
            <ProtectedRoute menuPath="maintenance/floorplans">
              <ManageFloorPlan />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/Maintenance/PlanningTable"
          element={
            <ProtectedRoute menuPath="Maintenance/PlanningTable">
              <PlanningTable />
            </ProtectedRoute>
          }
        />

        {/* Protected Routes - Tickets */}
        <Route
          path="/:siteId?/tickets/alltickets"
          element={
            <ProtectedRoute menuPath="tickets/alltickets">
              <Tickets />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/tickets/test"
          element={
            <ProtectedRoute menuPath="tickets/alltickets">
              <AllTestTickets />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/tickets/tickets-sla"
          element={
            <ProtectedRoute menuPath="tickets/tickets-sla">
              <TicketsSLA />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/tickets/slas"
          element={
            <ProtectedRoute menuPath="tickets/slas">
              <Slas />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/tickets/historical-tickets"
          element={
            <ProtectedRoute menuPath="tickets/historical-tickets">
              <Tickets ticketType="HISTORICALTICKETS" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/tickets/My-Tasks"
          element={
            <ProtectedRoute menuPath="tickets/alltickets">
              <MyTask />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/workflow"
          element={
            <ProtectedRoute menuPath="workflow">
              <Workflow />
            </ProtectedRoute>
          }
        />

        {/* Protected Routes - Administration */}
        <Route
          path="/:siteId?/administration/sites/buildings"
          element={
            <ProtectedRoute menuPath="administration/sites">
              <Buildings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/administration/sites/buildings/floors"
          element={
            <ProtectedRoute menuPath="administration/sites">
              <Floors />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/administration/sites/buildings/floors/rooms"
          element={
            <ProtectedRoute menuPath="administration/sites">
              <Rooms />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/administration/sites/buildings/floors/rooms/locations"
          element={
            <ProtectedRoute menuPath="administration/sites">
              <Locations />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/administration/dashboards"
          element={
            <ProtectedRoute menuPath="administration/dashboards">
              <Dashboards />
            </ProtectedRoute>
          }
        />
        <Route
        path="/:siteId?/my-dashboard"
        element={<ManageDashboards />}  
      />
        <Route
          path="/:siteId?/administration/dashboards/manage/:dashId?"
          element={
            <ProtectedRoute menuPath="administration/dashboards">
              <ManageDashboards />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/administration/users"
          element={
            <ProtectedRoute menuPath="administration/users">
              <User status={loggedIn} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/administration/roles"
          element={
            <ProtectedRoute menuPath="administration/roles">
              <Roles />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/administration/sites"
          element={
            <ProtectedRoute menuPath="administration/sites">
              <Sites />
            </ProtectedRoute>
          }
        />

        {/* Protected Routes - Telemetry */}
        <Route
          path="/:siteId?/telemetry/endpoints"
          element={
            <ProtectedRoute menuPath="telemetry/endpoints">
              <Endpoints />
            </ProtectedRoute>
          }
        />

        <Route
          path="/:siteId?/telemetry/endpointrelations"
          element={
            <ProtectedRoute menuPath="telemetry/endpointrelations">
              <EndpointRelations />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/telemetry/endpointrelations/endpoint-details"
          element={<EndPointdetails />}
        />

        {/* Protected Routes - Reports */}
        <Route
          path="/:siteId?/reports/faulty-sensor"
          element={
            <ProtectedRoute menuPath="reports/faulty-sensor">
              <FaultySensorReport />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/administration/user-audit-logs"
          element={
            <ProtectedRoute menuPath="administration/user-audit-logs">
              <UserAuditLogs />
            </ProtectedRoute>
          }
        />

        <Route
          path="/:siteId?/administration/asset-audit-logs"
          element={
            <ProtectedRoute menuPath="administration/asset-audit-logs">
              <AssetAuditLogs />
            </ProtectedRoute>
          }
        />
        <Route
          path="/:siteId?/administration/audits"
          element={
            <ProtectedRoute menuPath="administration/audits">
              <AuditLogs />
            </ProtectedRoute>
          }
        />

        {/* Site redirects */}
        {[...new Set(allSites as string[])]?.map((option: string) => (
          <Route
            key={option}
            path={`/${option}`}
            element={<Navigate to={`/${option}/home`} replace />}
          />
        ))}

        {/* 404 - Must be last */}
        <Route path="*" element={<PageNotFound />} />
      </>
    );
  }

  return (
    <Suspense
      fallback={
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "100vh",
          }}
        >
          <img
            src={"/image/generic/alarms.gif"}
            alt="Loading..."
            style={{
              width: "100px",
              height: "100px",
            }}
          />
        </div>
      }
    >
      <Routes>{routes}</Routes>
    </Suspense>
  );
}

export default AppRoutes;
