import CreateNewFolderOutlinedIcon from "@mui/icons-material/CreateNewFolderOutlined";
import ReceiptLongOutlinedIcon from "@mui/icons-material/ReceiptLongOutlined";
import WebAssetOutlinedIcon from "@mui/icons-material/WebAssetOutlined";
import EngineeringOutlinedIcon from "@mui/icons-material/EngineeringOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import QuizOutlinedIcon from "@mui/icons-material/QuizOutlined";
import GroupIcon from "@mui/icons-material/Group";
import AccessibilityIcon from "@mui/icons-material/Accessibility";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import KeyIcon from "@mui/icons-material/Key";
import AddCommentIcon from "@mui/icons-material/AddComment";
import CollectionsBookmarkIcon from "@mui/icons-material/CollectionsBookmark";
import GroupWorkIcon from "@mui/icons-material/GroupWork";
import AssignmentIndIcon from "@mui/icons-material/AssignmentInd";
import WorkHistoryIcon from "@mui/icons-material/WorkHistory";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import SettingsIcon from "@mui/icons-material/Settings";
import LayersIcon from "@mui/icons-material/Layers";
import PrecisionManufacturingIcon from "@mui/icons-material/PrecisionManufacturing";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import ContactPhoneIcon from "@mui/icons-material/ContactPhone";
import WidgetsIcon from "@mui/icons-material/Widgets";
import ArticleIcon from "@mui/icons-material/Article";
import DonutSmallIcon from "@mui/icons-material/DonutSmall";
import HubIcon from "@mui/icons-material/Hub";
import JoinFullIcon from "@mui/icons-material/JoinFull";
import QueueIcon from "@mui/icons-material/Queue";
import LibraryBooksIcon from "@mui/icons-material/LibraryBooks";
import AcUnitIcon from "@mui/icons-material/AcUnit";
import { GroupAdd, MenuBook } from "@mui/icons-material";
const data = [
  {
    id: 0,
    label: "Administration",
    icon: <CreateNewFolderOutlinedIcon sx={{ fontSize: "large" }} />,
    path: "#",
    nested: [
      {
        id: 0,
        label: "Users",
        icon: <GroupIcon sx={{ fontSize: "medium" }} />,
        path: "/administration/users",
      },
      {
        id: 1,
        label: "Roles",
        icon: <AccessibilityIcon sx={{ fontSize: "medium" }} />,
        path: "/administration/roles",
      },
      {
        id: 2,
        label: "Sites",
        icon: <LocationOnIcon sx={{ fontSize: "medium" }} />,
        path: "/administration/sites",
      },
      {
        id: 3,
        label: "API Access",
        icon: <KeyIcon sx={{ fontSize: "medium" }} />,
        path: "",
      },
    ],
  },
  {
    id: 1,
    label: "Tickets",
    icon: <ReceiptLongOutlinedIcon />,
    path: "#",
    nested: [
      {
        id: 0,
        label: "New Ticket",
        icon: <AddCommentIcon sx={{ fontSize: "medium" }} />,
        path: "",
        external: true,
      },
      {
        id: 1,
        label: "All Tickets",
        icon: <CollectionsBookmarkIcon sx={{ fontSize: "medium" }} />,
        path: "/tickets/alltickets",
        external: true,
      },
      {
        id: 2,
        label: "Group Tasks",
        icon: <GroupWorkIcon sx={{ fontSize: "medium" }} />,
        path: "",
        external: true,
      },
      {
        id: 3,
        label: "My Tasks",
        icon: <AssignmentIndIcon sx={{ fontSize: "medium" }} />,
        path: "",
        external: true,
      },
      {
        id: 4,
        label: "Ticket SLAs",
        icon: <WorkHistoryIcon sx={{ fontSize: "medium" }} />,
        path: "",
        external: true,
      },
      {
        id: 5,
        label: "Workflow",
        icon: <AccountTreeIcon sx={{ fontSize: "medium" }} />,
        path: "",
        external: true,
      },
      {
        id: 6,
        label: "SLA Configuration",
        icon: <SettingsIcon sx={{ fontSize: "medium" }} />,
        path: "",
        external: true,
      },
    ],
  },
  {
    id: 2,
    label: "Asset",
    icon: <WebAssetOutlinedIcon />,
    path: "#",
    nested: [
      {
        id: 0,
        label: "Asset Register",
        icon: <LibraryBooksIcon sx={{ fontSize: "medium" }} />,
        path: "",
        external: true,
      },
      {
        id: 1,
        label: "Asset Groups",
        icon: <QueueIcon sx={{ fontSize: "medium" }} />,
        path: "",
        external: true,
      },
      {
        id: 2,
        label: "Parent Assets",
        icon: <WebAssetOutlinedIcon sx={{ fontSize: "medium" }} />,
        path: "",
        external: true,
      },
      {
        id: 3,
        label: "Manufacturers",
        icon: <PrecisionManufacturingIcon sx={{ fontSize: "medium" }} />,
        path: "",
        external: true,
      },
    ],
  },
  {
    id: 3,
    label: "Maintenance",
    icon: <EngineeringOutlinedIcon />,
    path: "#",
    nested: [
      {
        id: 0,
        label: "Asset Types",
        icon: <LayersIcon sx={{ fontSize: "medium" }} />,
        path: "",
        external: true,
      },
      {
        id: 1,
        label: "Maintenance Tasks",
        icon: <EngineeringOutlinedIcon sx={{ fontSize: "medium" }} />,
        path: "", // !Note this is temporary, till api is ready.

        external: true,
      },
      {
        id: 2,
        label: "Maintainance Planner",
        icon: <CalendarMonthIcon sx={{ fontSize: "medium" }} />,
        path: "",
        external: true,
      },
      {
        id: 4,
        label: "Fault Codes",
        icon: <AcUnitIcon sx={{ fontSize: "medium" }} />,
        path: "",
        external: true,
      },
      {
        id: 5,
        label: "Vendors",
        icon: <GroupAdd sx={{ fontSize: "medium" }} />,
        path: "",
        external: true,
      },
    ],
  },
  {
    id: 4,
    label: "Telemetry",
    icon: <SettingsOutlinedIcon />,
    path: "#",
    nested: [
      {
        id: 0,
        label: "EndPoints",
        icon: <HubIcon sx={{ fontSize: "medium" }} />,
        path: "",
        external: true,
      },
      {
        id: 1,
        label: "Relations",
        icon: <JoinFullIcon sx={{ fontSize: "medium" }} />,
        path: "",
        external: true,
      },
    ],
  },
  {
    id: 5,
    label: "Reports",
    icon: <AssignmentOutlinedIcon />,
    path: "#",
    nested: [
      {
        id: 0,
        label: "All Reports",
        icon: <ArticleIcon sx={{ fontSize: "medium" }} />,
        path: "",
        external: true,
      },
      {
        id: 1,
        label: "Site Metrics",
        icon: <DonutSmallIcon sx={{ fontSize: "medium" }} />,
        path: "",
        external: true,
      },
      {
        id: 2,
        label: "Widgets",
        icon: <WidgetsIcon sx={{ fontSize: "medium" }} />,
        path: "",
        external: true,
      },
    ],
  },
  {
    id: 6,
    label: "Support",
    icon: <QuizOutlinedIcon />,
    path: "#",
    nested: [
      {
        id: 0,
        label: "Contact",
        icon: <ContactPhoneIcon sx={{ fontSize: "medium" }} />,
        path: "",
        external: true,
      },
      {
        id: 1,
        label: "Glossary",
        icon: <MenuBook sx={{ fontSize: "medium" }} />,
        path: "/support/glossaries",
        external: true,
      },
      {
        id: 2,
        label: "FreezDate",
        icon: <ContactPhoneIcon sx={{ fontSize: "medium" }} />,
        path: "/support/freezDate",
        external: true,
      },
    ],
  },
];
export default data;
