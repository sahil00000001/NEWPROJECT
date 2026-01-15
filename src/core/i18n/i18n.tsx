import i18next from "i18next";
import { initReactI18next } from "react-i18next";
//Import all translation files
import tEnglishCommon from "./../../assets/Translation/English/common.json";
import tSpanishCommon from "./../../assets/Translation/Spanish/common.json";
import tFrenchCommon from "./../../assets/Translation/French/common.json";
import tGermanCommon from "./../../assets/Translation/German/common.json";
import tEnglishSupport from "./../../assets/Translation/English/support.json";
import tFrenchSupport from "../../assets/Translation/French/support.json";
import tSpanishSupport from "../../assets/Translation/Spanish/support.json";
import tGermanSupport from "../../assets/Translation/German/support.json";
import tEnglishHome from "./../../assets/Translation/English/home.json";
import tSpanishHome from "./../../assets/Translation/Spanish/home.json";
import tFrenchHome from "./../../assets/Translation/French/home.json";
import tGermanHome from "./../../assets/Translation/German/home.json";
import tEnglishUsers from "./../../assets/Translation/English/users.json";
import tSpanishUsers from "./../../assets/Translation/Spanish/users.json";
import tFrenchUsers from "./../../assets/Translation/French/users.json";
import tGermanUsers from "./../../assets/Translation/German/users.json";
import tEnglishAbout from "./../../assets/Translation/English/about.json";
import tSpanishAbout from "./../../assets/Translation/Spanish/about.json";
import tFrenchAbout from "./../../assets/Translation/French/about.json";
import tGermanAbout from "./../../assets/Translation/German/about.json";
import tEnglishGlossary from "./../../assets/Translation/English/glossary.json";
import tGermanGlossary from "./../../assets/Translation/German/glossary.json";
import tSpanishGlossary from "./../../assets/Translation/Spanish/glossary.json";
import tFrenchGlossary from "./../../assets/Translation/French/glossary.json";
import tEnglishRoles from "./../../assets/Translation/English/roles.json";
import tSpanishRoles from "./../../assets/Translation/Spanish/roles.json";
import tFrenchRoles from "./../../assets/Translation/French/roles.json";
import tGermanRoles from "./../../assets/Translation/German/roles.json";
import tEnglishContacts from "./../../assets/Translation/English/contacts.json";
import tSpanishContacts from "./../../assets/Translation/Spanish/contacts.json";
import tFrenchContacts from "./../../assets/Translation/French/contacts.json";
import tGermanContacts from "./../../assets/Translation/German/contacts.json";
import tEnglishMenu from "./../../assets/Translation/English/menu.json";
import tFrenchMenu from "./../../assets/Translation/French/menu.json";
import tGermanMenu from "./../../assets/Translation/German/menu.json";
import tSpanishMenu from "./../../assets/Translation/Spanish/menu.json";
import tSpanishSearch from "./../../assets/Translation/Spanish/search.json";
import tEnglishSearch from "./../../assets/Translation/English/search.json";
import tGermanSearch from "./../../assets/Translation/German/search.json";
import tFrenchSearch from "./../../assets/Translation/French/search.json";
import tEnglishAssetRegister from "./../../assets/Translation/English/assetregister.json";
import tSpanishAssetRegister from "./../../assets/Translation/Spanish/assetregister.json";
import tFrenchAssetRegister from "./../../assets/Translation/French/assetregister.json";
import tGermanAssetRegister from "./../../assets/Translation/German/assetregister.json";
import tEnglishSites from "./../../assets/Translation/English/sites.json";
import tSpanishSites from "./../../assets/Translation/Spanish/sites.json";
import tFrenchSites from "./../../assets/Translation/French/sites.json";
import tGermanSites from "./../../assets/Translation/German/sites.json";
import tEnglishAssetDetails from "./../../assets/Translation/English/assetDetails.json";
import tSpanishAssetDetails from "./../../assets/Translation/Spanish/assetDetails.json";
import tFrenchAssetDetails from "./../../assets/Translation/French/assetDetails.json";
import tGermanAssetDetails from "./../../assets/Translation/German/assetDetails.json";
import tChineseAssetDetails from "./../../assets/Translation/Chinese/assetDetails.json";
import tMalayAssetDetails from "./../../assets/Translation/Malay/assetDetails.json";
import tEnglishAssetGroups from "./../../assets/Translation/English/assetGroups.json";
import tSpanishAssetGroups from "./../../assets/Translation/Spanish/assetGroups.json";
import tFrenchAssetGroups from "./../../assets/Translation/French/assetGroups.json";
import tGermanAssetGroups from "./../../assets/Translation/German/assetGroups.json";
import tEnglishBuildings from "./../../assets/Translation/English/buildings.json";
import tSpanishBuildings from "./../../assets/Translation/Spanish/buildings.json";
import tFrenchBuildings from "./../../assets/Translation/French/buildings.json";
import tGermanBuildings from "./../../assets/Translation/German/buildings.json";
import tEnglishFloors from "./../../assets/Translation/English/floors.json";
import tSpanishFloors from "./../../assets/Translation/Spanish/floors.json";
import tFrenchFloors from "./../../assets/Translation/French/floors.json";
import tGermanFloors from "./../../assets/Translation/German/floors.json";
import tEnglishRooms from "./../../assets/Translation/English/rooms.json";
import tSpanishRooms from "./../../assets/Translation/Spanish/rooms.json";
import tFrenchRooms from "./../../assets/Translation/French/rooms.json";
import tGermanRooms from "./../../assets/Translation/German/rooms.json";
import tEnglishLocations from "./../../assets/Translation/English/locations.json";
import tSpanishLocations from "./../../assets/Translation/Spanish/locations.json";
import tFrenchLocations from "./../../assets/Translation/French/locations.json";
import tGermanLocations from "./../../assets/Translation/German/locations.json";
import tEnglishManufacturers from "./../../assets/Translation/English/manufacturers.json";
import tFrenchManufacturers from "./../../assets/Translation/French/manufacturers.json";
import tSpanishManufacturers from "./../../assets/Translation/Spanish/manufacturers.json";
import tGermanManufacturers from "./../../assets/Translation/German/manufacturers.json";
import tEnglishWidgets from "./../../assets/Translation/English/widgets.json";
import tFrenchWidgets from "./../../assets/Translation/French/widgets.json";
import tSpanishWidgets from "./../../assets/Translation/Spanish/widgets.json";
import tGermanWidgets from "./../../assets/Translation/German/widgets.json";
import tEnglisDashoard from "./../../assets/Translation/English/dashoard.json";
import tFrenchDashoard from "./../../assets/Translation/French/dashoard.json";
import tSpanishDashoard from "./../../assets/Translation/Spanish/dashoard.json";
import tGermanDashoard from "./../../assets/Translation/German/dashoard.json";
import tEnglishWorkflow from "./../../assets/Translation/English/workflow.json";
import tFrenchWorkflow from "./../../assets/Translation/French/workflow.json";
import tGermanWorkflow from "./../../assets/Translation/German/workflow.json";
import tSpanishWorkflow from "./../../assets/Translation/Spanish/workflow.json";
import tEnglishFreezeDates from "./../../assets/Translation/English/freezedates.json";
import tFrenchFreezeDates from "./../../assets/Translation/French/freezedates.json";
import tGermanFreezeDates from "./../../assets/Translation/German/freezedates.json";
import tSpanishFreezeDates from "./../../assets/Translation/Spanish/freezedates.json";
import tEnglishAssetTypes from "./../../assets/Translation/English/assetTypes.json";
import tFrenchAssetTypes from "./../../assets/Translation/French/assetTypes.json";
import tGermanAssetTypes from "./../../assets/Translation/German/assetTypes.json";
import tSpanishAssetTypes from "./../../assets/Translation/Spanish/assetTypes.json";
import tEnglishTaskGroup from "./../../assets/Translation/English/TaskGroup.json";
import tSpanishTaskGroup from "./../../assets/Translation/Spanish/TaskGroup.json";
import tGermanTaskGroup from "./../../assets/Translation/German/TaskGroup.json";
import tFrenchTaskGroup from "./../../assets/Translation/French/TaskGroup.json";
import tEnglishMaintenanceTasks from "./../../assets/Translation/English/maintenanceTasks.json";
import tSpanishMaintenanceTasks from "./../../assets/Translation/Spanish/maintenanceTasks.json";
import tGermanMaintenanceTasks from "./../../assets/Translation/German/maintenanceTasks.json";
import tFrenchMaintenanceTasks from "./../../assets/Translation/French/maintenanceTasks.json";
import tEnglishAllTickets from "./../../assets/Translation/English/AllTickets.json";
import tSpanishAllTickets from "./../../assets/Translation/Spanish/AllTickets.json";
import tGermanAllTickets from "./../../assets/Translation/German/AllTickets.json";
import tFrenchAllTickets from "./../../assets/Translation/French/AllTickets.json";
import tEnglishFloorPlanTasks from "./../../assets/Translation/English/floorPlan.json";
import tSpanishFloorPlanTasks from "./../../assets/Translation/Spanish/floorPlan.json";
import tGermanFloorPlanTasks from "./../../assets/Translation/German/floorPlan.json";
import tFrenchFloorPlanTasks from "./../../assets/Translation/French/floorPlan.json";
import tEnglishVendors from "./../../assets/Translation/English/vendors.json";
import tSpanishVendors from "./../../assets/Translation/Spanish/vendors.json";
import tGermanVendors from "./../../assets/Translation/German/vendors.json";
import tFrenchVendors from "./../../assets/Translation/French/vendors.json";
import tEnglishHelps from "../../assets/Translation/English/helps.json";
import tSpanishHelps from "../../assets/Translation/Spanish/helps.json";
import tGermanHelps from "../../assets/Translation/German/helps.json";
import tFrenchHelps from "../../assets/Translation/French/helps.json";
import tEnglishEndpoints from "./../../assets/Translation/English/endpoints.json";
import tFrenchEndpoints from "./../../assets/Translation/French/endpoints.json";
import tSpanishEndpoints from "./../../assets/Translation/Spanish/endpoints.json";
import tGermanEndpoints from "./../../assets/Translation/German/endpoints.json";
import tEnglishMap from "./../../assets/Translation/English/map.json";
import tFrenchMap from "./../../assets/Translation/French/map.json";
import tSpanishMap from "./../../assets/Translation/Spanish/map.json";
import tGermanMap from "./../../assets/Translation/German/map.json";
import tEnglishTicketTypes from "../../assets/Translation/English/TicketTypes.json";
import tFrenchTicketTypes from "../../assets/Translation/French/TicketTypes.json";
import tSpanishTicketTypes from "../../assets/Translation/Spanish/TicketTypes.json";
import tGermanTicketTypes from "../../assets/Translation/German/TicketTypes.json";
import tEnglishPlanner from "../../assets/Translation/English/planner.json";
import tFrenchPlanner from "../../assets/Translation/French/planner.json";
import tGermanPlanner from "../../assets/Translation/German/planner.json";
import tSpanishPlanner from "../../assets/Translation/Spanish/planner.json";
import tEnglishMyTask from "../../assets/Translation/English/MyTask.json";
import tFrenchMyTask from "../../assets/Translation/French/MyTask.json";
import tGermanMyTask from "../../assets/Translation/German/MyTask.json";
import tSpanishMyTask from "../../assets/Translation/Spanish/MyTask.json";
import tEnglishTicketsSLA from "../../assets/Translation/English/ticketsSLA.json";
import tFrenchTicketsSLA from "../../assets/Translation/French/ticketsSLA.json";
import tGermanTicketsSLA from "../../assets/Translation/German/ticketsSLA.json";
import tSpanishTicketsSLA from "../../assets/Translation/Spanish/ticketsSLA.json";
import tChineseHome from "../../assets/Translation/Chinese/home.json";
import tChineseCommon from "../../assets/Translation/Chinese/common.json";
import tChineseAbout from "../../assets/Translation/Chinese/about.json";
import tChineseMenu from "../../assets/Translation/Chinese/menu.json";
import tChinesePopup from "../../assets/Translation/Chinese/popup.json";
import tChineseSearch from "../../assets/Translation/Chinese/search.json";
import tChineseWidgets from "../../assets/Translation/Chinese/widgets.json";
import tChineseAssetTypes from "../../assets/Translation/Chinese/assetTypes.json";
import tChineseMaintenanceTasks from "../../assets/Translation/Chinese/maintenanceTasks.json";
import tChinesePlanner from "../../assets/Translation/Chinese/planner.json";
import tChineseTaskGroup from "../../assets/Translation/Chinese/TaskGroup.json";
import tChineseVendors from "../../assets/Translation/Chinese/vendors.json";
import tChineseFloorPlan from "../../assets/Translation/Chinese/floorPlan.json";
import tChineseFreezeDates from "../../assets/Translation/Chinese/freezedates.json";
import tChineseFloors from "../../assets/Translation/Chinese/floors.json";
import tChineseAssetGroups from "../../assets/Translation/Chinese/assetGroups.json";
import tChineseAssetRegister from "../../assets/Translation/Chinese/assetregister.json";
import tChineseManufacturers from "../../assets/Translation/Chinese/manufacturers.json";
import tChineseContacts from "../../assets/Translation/Chinese/contacts.json";
import tChineseGlossary from "../../assets/Translation/Chinese/glossary.json";
import tChineseHelp from "../../assets/Translation/Chinese/helps.json";
import tChineseSupport from "../../assets/Translation/Chinese/support.json";
import tChineseEndpoints from "../../assets/Translation/Chinese/endpoints.json";
import tChineseBuildings from "../../assets/Translation/Chinese/buildings.json";
import tChineseSites from "../../assets/Translation/Chinese/sites.json";
import tChineseLocations from "../../assets/Translation/Chinese/locations.json";
import tChineseMap from "../../assets/Translation/Chinese/map.json";
import tChineseRooms from "../../assets/Translation/Chinese/rooms.json";
import tChineseRoles from "../../assets/Translation/Chinese/roles.json";
import tChineseUsers from "../../assets/Translation/Chinese/users.json";
import tChineseDashboard from "../../assets/Translation/Chinese/dashoard.json";
import tChineseAllTickets from "../../assets/Translation/Chinese/AllTickets.json";
import tChineseMyTask from "../../assets/Translation/Chinese/MyTask.json";
import tChineseTicketsSLA from "../../assets/Translation/Chinese/ticketsSLA.json";
import tChineseTicketTypes from "../../assets/Translation/Chinese/TicketTypes.json";
import tChineseWorkflow from "../../assets/Translation/Chinese/workflow.json";
import tMalayHome from "../../assets/Translation/Malay/home.json";
import tMalayAbout from "../../assets/Translation/Malay/about.json";
import tMalayCommon from "../../assets/Translation/Malay/common.json";
import tMalayMenu from "../../assets/Translation/Malay/menu.json";
import tMalayPopup from "../../assets/Translation/Malay/popup.json";
import tMalaySearch from "../../assets/Translation/Malay/search.json";
import tMalayWidgets from "../../assets/Translation/Malay/widgets.json";
import tMalayAssetTypes from "../../assets/Translation/Malay/assetTypes.json";
import tMalayMaintenanceTasks from "../../assets/Translation/Malay/maintenanceTask.json";
import tMalayPlanner from "../../assets/Translation/Malay/planner.json";
import tMalayTaskGroup from "../../assets/Translation/Malay/TaskGroup.json";
import tMalayVendors from "../../assets/Translation/Malay/vendors.json";
import tMalayFloorPlan from "../../assets/Translation/Malay/floorPlan.json";
import tMalayFreezeDates from "../../assets/Translation/Malay/freezedates.json";
import tMalayFloors from "../../assets/Translation/Malay/floors.json";
import tMalayAssetGroups from "../../assets/Translation/Malay/assetGroups.json";
import tMalayAssetRegister from "../../assets/Translation/Malay/assetregister.json";
import tMalayManufacturers from "../../assets/Translation/Malay/manufacturers.json";
import tMalayContacts from "../../assets/Translation/Malay/contacts.json";
import tMalayGlossary from "../../assets/Translation/Malay/glossary.json";
import tMalayHelp from "../../assets/Translation/Malay/helps.json";
import tMalaySupport from "../../assets/Translation/Malay/support.json";

import tMalayEndpoints from "../../assets/Translation/Malay/endpoints.json";
import tMalayBuildings from "../../assets/Translation/Malay/buildings.json";
import tMalaySites from "../../assets/Translation/Malay/sites.json";
import tMalayLocations from "../../assets/Translation/Malay/locations.json";
import tMalayMap from "../../assets/Translation/Malay/map.json";
import tMalayRooms from "../../assets/Translation/Malay/rooms.json";
import tMalayRoles from "../../assets/Translation/Malay/roles.json";
import tMalayUsers from "../../assets/Translation/Malay/users.json";
import tMalayDashboard from "../../assets/Translation/Malay/dashboard.json";
import tMalayAllTickets from "../../assets/Translation/Malay/AllTickets.json";
import tMalayMyTask from "../../assets/Translation/Malay/MyTask.json";
import tMalayTicketsSLA from "../../assets/Translation/Malay/ticketsSLA.json";
import tMalayTicketTypes from "../../assets/Translation/Malay/TicketTypes.json";
import tMalayWorkflow from "../../assets/Translation/Malay/workflow.json";
// Endpoint Relations Translations
import tEnglishEndpointRelations from "../../assets/Translation/English/EndpointRelations.json";
import tSpanishEndpointRelations from "../../assets/Translation/Spanish/EndpointRelations.json";
import tFrenchEndpointRelations from "../../assets/Translation/French/EndpointRelations.json";
import tGermanEndpointRelations from "../../assets/Translation/German/EndpointRelations.json";
import tChineseEndpointRelations from "../../assets/Translation/Chinese/EndpointRelations.json";
import tMalayEndpointRelations from "../../assets/Translation/Malay/EndpointRelations.json";
// ticket SLAs Translations
import tEnglishSlas from "../../assets/Translation/English/ticketsSLA.json";
// import tSpanishSlas from "../../assets/Translation/Spanish/EndpointRelations.json";
// import tFrenchSlas from "../../assets/Translation/French/EndpointRelations.json";
// import tGermanSlas from "../../assets/Translation/German/EndpointRelations.json";
// import tChineseSlas from "../../assets/Translation/Chinese/EndpointRelations.json";
// import tMalaySlas from "../../assets/Translation/Malay/EndpointRelations.json";

import tEnglishFaultCodes from "../../assets/Translation/English/faultCodes.json";
import tSpanishFaultCodes from "../../assets/Translation/Spanish/faultCodes.json";
import tFrenchFaultCodes from "../../assets/Translation/French/faultCodes.json";
import tGermanFaultCodes from "../../assets/Translation/German/faultCodes.json";
import tChineseFaultCodes from "../../assets/Translation/Chinese/faultCodes.json";
import tMalayFaultCodes from "../../assets/Translation/Malay/faultCodes.json";
import tEnglishgeneratorRunLog from "../../assets/Translation/English/generatorRunLog.json";
import tSpanishgeneratorRunLog from "../../assets/Translation/Spanish/generatorRunLog.json";
import tFrenchgeneratorRunLog from "../../assets/Translation/French/generatorRunLog.json";
import tGermangeneratorRunLog from "../../assets/Translation/German/generatorRunLog.json";
import tChinesegeneratorRunLog from "../../assets/Translation/Chinese/generatorRunLog.json";
import tMalaygeneratorRunLog from "../../assets/Translation/Malay/generatorRunLog.json";

import tEnglishRefrigerantLog from "./../../assets/Translation/English/refrigerantlog.json";
import tSpanishRefrigerantLog from "./../../assets/Translation/Spanish/refrigerantlog.json";
import tFrenchRefrigerantLog from "./../../assets/Translation/French/refrigerantlog.json";
import tGermanRefrigerantLog from "./../../assets/Translation/German/refrigerantlog.json";
import tChineseRefrigerantLog from "../../assets/Translation/Chinese/refrigerantlog.json";
import tMalayRefrigerantLog from "../../assets/Translation/Malay/refrigerantlog.json";

import tEnglishYNMS from "./../../assets/Translation/English/ynms.json";
import tSpanishYNMS from "./../../assets/Translation/Spanish/ynms.json";
import tFrenchYNMS from "./../../assets/Translation/French/ynms.json";
import tGermanYNMS from "./../../assets/Translation/German/ynms.json";
import tMalayYNMS from "./../../assets/Translation/Malay/ynms.json";
import tChineseYNMS from "../../assets/Translation/Chinese/ynms.json";

import tEnglishReports from "./../../assets/Translation/English/faultySensorReport.json";
import tSpanishReports from "./../../assets/Translation/Spanish/faultySensorReport.json";
import tFrenchReports from "./../../assets/Translation/French/faultySensorReport.json";
import tGermanReports from "./../../assets/Translation/German/faultySensorReport.json";
import tChineseReports from "../../assets/Translation/Chinese/faultySensorReport.json";
import tMalayReports from "../../assets/Translation/Malay/faultySensorReport.json";

//login translations
import tEnglishLogin from "../../assets/Translation/English/login.json";
import tSpanishLogin from "./../../assets/Translation/Spanish/login.json";
import tFrenchLogin from "./../../assets/Translation/French/login.json";
import tGermanLogin from "./../../assets/Translation/German/login.json";
import tMalayLogin from "./../../assets/Translation/Malay/login.json";
import tChineseLogin from "../../assets/Translation/Chinese/login.json";


//Environment Report translations
import tEnglishEnvironmentReports from "../../assets/Translation/English/environmentReport.json";
import tSpanishEnvironmentReports from "../../assets/Translation/Spanish/environmentReport.json";
import tFrenchEnvironmentReports from "../../assets/Translation/French/environmentReport.json";
import tGermanEnvironmentReports from "../../assets/Translation/German/environmentReport.json";
import tChineseEnvironmentReports from "../../assets/Translation/Chinese/environmentReport.json";
import tMalayEnvironmentReports from "../../assets/Translation/Malay/environmentReport.json";

//asset audit translation
import tEnglishAssetAudits from "../../assets/Translation/English/assetAuditLogs.json";
import tChineseAssetAudits from "../../assets/Translation/Chinese/assetAuditLogs.json";
import tGermanAssetAudits from "../../assets/Translation/German/assetAuditLogs.json";
import tFrenchAssetAudits from "../../assets/Translation/French/assetAuditLogs.json";
import tMalayAssetAudits from "../../assets/Translation/Malay/assetAuditLogs.json";
import tSpanishAssetAudits from "../../assets/Translation/Spanish/assetAuditLogs.json";
// Users Audit Translations
import tEnglishUsersAudit from "../../assets/Translation/English/usersAudit.json";
import tSpanishUsersAudit from "../../assets/Translation/Spanish/usersAudit.json";
import tFrenchUsersAudit from "../../assets/Translation/French/usersAudit.json";
import tGermanUsersAudit from "../../assets/Translation/German/usersAudit.json";
import tChineseUsersAudit from "../../assets/Translation/Chinese/usersAudit.json";
import tMalayUsersAudit from "../../assets/Translation/Malay/usersAudit.json";
// Live View Translations
import tEnglishLiveView from "../../assets/Translation/English/liveView.json";
import tSpanishLiveView from "../../assets/Translation/Spanish/liveView.json";
import tFrenchLiveView from "../../assets/Translation/French/liveView.json";
import tGermanLiveView from "../../assets/Translation/German/liveView.json";
import tChineseLiveView from "../../assets/Translation/Chinese/liveView.json";
import tMalayLiveView from "../../assets/Translation/Malay/liveView.json";

import tEnglishAuditLogs from "../../assets/Translation/English/auditLogs.json";
import tChineseAuditLogs from "../../assets/Translation/Chinese/auditLogs.json";
import tFrenchAuditLogs from "../../assets/Translation/French/auditLogs.json";
import tGermanAuditLogs from "../../assets/Translation/German/auditLogs.json";
import tMalayAuditLogs from "../../assets/Translation/Malay/auditLogs.json";
import tSpanishAuditLogs from "../../assets/Translation/Spanish/auditLogs.json";

const resources = {
  en: {
    common: tEnglishCommon,
    home: tEnglishHome,
    users: tEnglishUsers,
    about: tEnglishAbout,
    glossary: tEnglishGlossary,
    roles: tEnglishRoles,
    contacts: tEnglishContacts,
    menu: tEnglishMenu,
    search: tEnglishSearch,
    assetregister: tEnglishAssetRegister,
    sites: tEnglishSites,
    assetGroups: tEnglishAssetGroups,
    assetDetails: tEnglishAssetDetails,
    buildings: tEnglishBuildings,
    floors: tEnglishFloors,
    rooms: tEnglishRooms,
    locations: tEnglishLocations,
    manufacturers: tEnglishManufacturers,
    widgets: tEnglishWidgets,
    dashboard: tEnglisDashoard,
    workflow: tEnglishWorkflow,
    freezedates: tEnglishFreezeDates,
    assetTypes: tEnglishAssetTypes,
    TaskGroup: tEnglishTaskGroup,
    maintenanceTasks: tEnglishMaintenanceTasks,
    AllTickets: tEnglishAllTickets,
    floorPlan: tEnglishFloorPlanTasks,
    vendors: tEnglishVendors,
    helps: tEnglishHelps,
    endpoints: tEnglishEndpoints,
    map: tEnglishMap,
    TicketTypes: tEnglishTicketTypes,
    planner: tEnglishPlanner,
    MyTask: tEnglishMyTask,
    TicketsSLA: tEnglishTicketsSLA,
    support: tEnglishSupport,
    endpointRelations: tEnglishEndpointRelations,
    ticketSLAs: tEnglishSlas,
    faultCodes: tEnglishFaultCodes,
    refrigerantlog: tEnglishRefrigerantLog,
    generatorRunLog: tEnglishgeneratorRunLog,
    ynms: tEnglishYNMS,
    login: tEnglishLogin,
    environmentReports: tEnglishEnvironmentReports,
    reports: tEnglishReports,
    assetAuditLogs: tEnglishAssetAudits,
    usersAudit: tEnglishUsersAudit,
    liveView: tEnglishLiveView,
    auditLogs: tEnglishAuditLogs,

  },
  es: {
    common: tSpanishCommon,
    home: tSpanishHome,
    users: tSpanishUsers,
    about: tSpanishAbout,
    glossary: tSpanishGlossary,
    roles: tSpanishRoles,
    contacts: tSpanishContacts,
    menu: tSpanishMenu,
    search: tSpanishSearch,
    assetregister: tSpanishAssetRegister,
    sites: tSpanishSites,
    assetGroups: tSpanishAssetGroups,
    assetDetails: tSpanishAssetDetails,
    buildings: tSpanishBuildings,
    floors: tSpanishFloors,
    rooms: tSpanishRooms,
    locations: tSpanishLocations,
    manufacturers: tSpanishManufacturers,
    widgets: tSpanishWidgets,
    dashboard: tSpanishDashoard,
    workflow: tSpanishWorkflow,
    freezedates: tSpanishFreezeDates,
    assetTypes: tSpanishAssetTypes,
    TaskGroup: tSpanishTaskGroup,
    maintenanceTasks: tSpanishMaintenanceTasks,
    AllTickets: tSpanishAllTickets,
    floorPlan: tSpanishFloorPlanTasks,
    vendors: tSpanishVendors,
    helps: tSpanishHelps,
    endpoints: tSpanishEndpoints,
    map: tSpanishMap,
    TicketTypes: tSpanishTicketTypes,
    planner: tSpanishPlanner,
    MyTask: tSpanishMyTask,
    TicketsSLA: tSpanishTicketsSLA,
    endpointRelations: tSpanishEndpointRelations,
    faultCodes: tSpanishFaultCodes,
    support: tSpanishSupport,
    generatorRunLog: tSpanishgeneratorRunLog,
    refrigerantlog: tSpanishRefrigerantLog,
    ynms: tSpanishYNMS,
    login: tSpanishLogin,
    reports: tSpanishReports,
    environmentReports: tSpanishEnvironmentReports,
    assetAuditLogs: tSpanishAssetAudits,
    usersAudit: tSpanishUsersAudit,
    liveView: tSpanishLiveView,
    auditLogs: tSpanishAuditLogs,
  },
  fr: {
    common: tFrenchCommon,
    home: tFrenchHome,
    users: tFrenchUsers,
    about: tFrenchAbout,
    glossary: tFrenchGlossary,
    roles: tFrenchRoles,
    contacts: tFrenchContacts,
    menu: tFrenchMenu,
    search: tFrenchSearch,
    assetregister: tFrenchAssetRegister,
    sites: tFrenchSites,
    assetGroups: tFrenchAssetGroups,
    assetDetails: tFrenchAssetDetails,
    buildings: tFrenchBuildings,
    floors: tFrenchFloors,
    rooms: tFrenchRooms,
    locations: tFrenchLocations,
    manufacturers: tFrenchManufacturers,
    widgets: tFrenchWidgets,
    dashboard: tFrenchDashoard,
    workflow: tFrenchWorkflow,
    freezedates: tFrenchFreezeDates,
    assetTypes: tFrenchAssetTypes,
    TaskGroup: tFrenchTaskGroup,
    maintenanceTasks: tFrenchMaintenanceTasks,
    AllTickets: tFrenchAllTickets,
    floorPlan: tFrenchFloorPlanTasks,
    vendors: tFrenchVendors,
    helps: tFrenchHelps,
    endpoints: tFrenchEndpoints,
    map: tFrenchMap,
    TicketTypes: tFrenchTicketTypes,
    planner: tFrenchPlanner,
    MyTask: tFrenchMyTask,
    TicketsSLA: tFrenchTicketsSLA,
    endpointRelations: tFrenchEndpointRelations,
    faultCodes: tFrenchFaultCodes,
    support: tFrenchSupport,
    generatorRunLog: tFrenchgeneratorRunLog,
    refrigerantlog: tFrenchRefrigerantLog,
    ynms: tFrenchYNMS,
    login: tFrenchLogin,
    reports: tFrenchReports,
    environmentReports: tFrenchEnvironmentReports,
    assetAuditLogs: tFrenchAssetAudits,
    usersAudit: tFrenchUsersAudit,
    liveView: tFrenchLiveView,
     auditLogs: tFrenchAuditLogs,
  },
  de: {
    common: tGermanCommon,
    home: tGermanHome,
    users: tGermanUsers,
    about: tGermanAbout,
    glossary: tGermanGlossary,
    roles: tGermanRoles,
    contacts: tGermanContacts,
    menu: tGermanMenu,
    search: tGermanSearch,
    assetregister: tGermanAssetRegister,
    sites: tGermanSites,
    assetGroups: tGermanAssetGroups,
    assetDetails: tGermanAssetDetails,
    buildings: tGermanBuildings,
    floors: tGermanFloors,
    rooms: tGermanRooms,
    locations: tGermanLocations,
    manufacturers: tGermanManufacturers,
    widgets: tGermanWidgets,
    dashboard: tGermanDashoard,
    workflow: tGermanWorkflow,
    freezedates: tGermanFreezeDates,
    assetTypes: tGermanAssetTypes,
    TaskGroup: tGermanTaskGroup,
    maintenanceTasks: tGermanMaintenanceTasks,
    AllTickets: tGermanAllTickets,
    floorPlan: tGermanFloorPlanTasks,
    vendors: tGermanVendors,
    helps: tGermanHelps,
    endpoints: tGermanEndpoints,
    map: tGermanMap,
    TicketTypes: tGermanTicketTypes,
    planner: tGermanPlanner,
    MyTask: tGermanMyTask,
    TicketsSLA: tGermanTicketsSLA,
    endpointRelations: tGermanEndpointRelations,
    faultCodes: tGermanFaultCodes,
    support: tGermanSupport,
    generatorRunLog: tGermangeneratorRunLog,
    refrigerantlog: tGermanRefrigerantLog,
    ynms: tGermanYNMS,
    login: tGermanLogin,
    reports: tGermanReports,
    environmentReports: tGermanEnvironmentReports,
    assetAuditLogs: tGermanAssetAudits,
    usersAudit: tGermanUsersAudit,
    liveView: tGermanLiveView,
     auditLogs: tGermanAuditLogs,
  },
  zh: {
    home: tChineseHome,
    common: tChineseCommon,
    about: tChineseAbout,
    menu: tChineseMenu,
    popup: tChinesePopup,
    search: tChineseSearch,
    widgets: tChineseWidgets,
    assetTypes: tChineseAssetTypes,
    maintenanceTasks: tChineseMaintenanceTasks,
    planner: tChinesePlanner,
    TaskGroup: tChineseTaskGroup,
    vendors: tChineseVendors,
    floorPlan: tChineseFloorPlan,
    freezedates: tChineseFreezeDates,
    floors: tChineseFloors,
    assetGroups: tChineseAssetGroups,
    assetDetails: tChineseAssetDetails,
    assetregister: tChineseAssetRegister,
    manufacturers: tChineseManufacturers,
    contacts: tChineseContacts,
    glossary: tChineseGlossary,
    helps: tChineseHelp,
    support: tChineseSupport,
    endpoints: tChineseEndpoints,
    buildings: tChineseBuildings,
    sites: tChineseSites,
    locations: tChineseLocations,
    map: tChineseMap,
    rooms: tChineseRooms,
    roles: tChineseRoles,
    users: tChineseUsers,
    dashboard: tChineseDashboard,
    AllTickets: tChineseAllTickets,
    MyTask: tChineseMyTask,
    TicketsSLA: tChineseTicketsSLA,
    TicketTypes: tChineseTicketTypes,
    workflow: tChineseWorkflow,
    endpointRelations: tChineseEndpointRelations,
    faultCodes: tChineseFaultCodes,
    generatorRunLog: tChinesegeneratorRunLog,
    refrigerantlog: tChineseRefrigerantLog,
    ynms: tChineseYNMS,
    login: tChineseLogin,
    reports: tChineseReports,
    environmentReports: tChineseEnvironmentReports,
    assetAuditLogs: tChineseAssetAudits,
    usersAudit: tChineseUsersAudit,
    liveView: tChineseLiveView,
     auditLogs: tChineseAuditLogs,
  },
  ms: {
    home: tMalayHome,
    about: tMalayAbout,
    common: tMalayCommon,
    menu: tMalayMenu,
    popup: tMalayPopup,
    search: tMalaySearch,
    widgets: tMalayWidgets,
    assetTypes: tMalayAssetTypes,
    maintenanceTasks: tMalayMaintenanceTasks,
    planner: tMalayPlanner,
    TaskGroup: tMalayTaskGroup,
    vendors: tMalayVendors,
    floorPlan: tMalayFloorPlan,
    freezedates: tMalayFreezeDates,
    floors: tMalayFloors,
    assetGroups: tMalayAssetGroups,
    assetDetails: tMalayAssetDetails,
    assetregister: tMalayAssetRegister,
    manufacturers: tMalayManufacturers,
    contacts: tMalayContacts,
    glossary: tMalayGlossary,
    helps: tMalayHelp,
    support: tMalaySupport,
    endpoints: tMalayEndpoints,
    buildings: tMalayBuildings,
    sites: tMalaySites,
    locations: tMalayLocations,
    map: tMalayMap,
    rooms: tMalayRooms,
    roles: tMalayRoles,
    users: tMalayUsers,
    dashboard: tMalayDashboard,
    AllTickets: tMalayAllTickets,
    MyTask: tMalayMyTask,
    TicketsSLA: tMalayTicketsSLA,
    TicketTypes: tMalayTicketTypes,
    workflow: tMalayWorkflow,
    endpointRelations: tMalayEndpointRelations,
    faultCodes: tMalayFaultCodes,
    generatorRunLog: tMalaygeneratorRunLog,
    refrigerantlog: tMalayRefrigerantLog,
    ynms: tMalayYNMS,
    login: tMalayLogin,
    reports: tMalayReports,
    environmentReports: tMalayEnvironmentReports,
    assetAuditLogs: tMalayAssetAudits,
    usersAudit: tMalayUsersAudit,
    liveView: tMalayLiveView,
    auditLogs: tMalayAuditLogs,
  },
};

i18next.use(initReactI18next).init({
  resources,
  lng: "en",
});

export default i18next;
