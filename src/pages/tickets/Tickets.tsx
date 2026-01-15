import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import {
  Box,
  Container,
  IconButton,
  Typography,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import "./components/Tickets.scss";
import { useAllTicketsStyles } from "./TicketsStyles";
import AllTicketsHandler from "./handlers/TicketsHandler";
import CustomSeparator from "../../components/BreadCrumbs/Breadcrumbs";
import DeleteConfirmationPopup from "../../components/popup/DeleteConfirmationPopup";
import TicketSystem from "./components/TicketSystem";
import { TicketsRow } from "./model/TicketsInterface";
import "./components/Tickets.scss";
import AdvancedFiltersTickets from "./components/AdvancedFiltersTickets";
import AdvancedFilterClientTicket from "./components/AdvancedFilterClient";
import { getSiteTimeZone } from "../../core/utilities/localizationUtils";
import FilterDrawer from "../../components/FilterDrawer";
import { useSearchParams } from "react-router-dom";

interface AllTicketsProps {
  ticketType?: string;
}

const AllTickets: React.FC<AllTicketsProps> = ({ticketType: propTicketType = "ALLTICKETS"}) => {
  const { t } = useTranslation(["AllTickets", "common"]);
  const [searchParams] = useSearchParams();
  const queryTicketType = searchParams.get('type');
  const ticketType = queryTicketType || propTicketType;

  const defaultSite = useSelector((store: any) => store.appState);
  const siteTimeZone = getSiteTimeZone(defaultSite);

  const {
    tableInfo,
    dialogDeleteContent,
    selectedRow,
    deleteDialogOpen,
    filterDrawerOpen,
    advancedFilterValues,
    TicketsOptions,
    userList,
    ticketsTypeList,
    setAdvancedFilterValues,
    setFilterDrawerOpen,
    handleApplyAdvancedFilter,
    handleResetAdvancedFilter,
    handleDelete,
    setDeleteDialogOpen,
    handleDeleteSite,
    handleEdit,
    handleTicketDetails,
    onHandleTicketType,
  } = AllTicketsHandler(siteTimeZone, ticketType);

  const classes = useAllTicketsStyles();

  const pageTitle =
    ticketType === "HISTORICALTICKETS"
      ? t("Historical Tickets", { ns: ["AllTickets"] })
      : t("All-Tickets", { ns: ["AllTickets"] });

  const dynamicBreadcrumbs = [
    {
      parent: t("Home", { ns: ["home"] }),
      parentPath: defaultSite?.defaultSite
        ? "/" + defaultSite?.defaultSite + "/home"
        : "/home",
      isActive: true,
      children: [
        {
          value: t("Ticket", { ns: ["AllTickets"] }),
          path: "#",
          isActive: false,
        },
        {
          value: pageTitle, 
          path: "#",
          isActive: false,
        },
      ],
    },
  ];


  tableInfo.data = tableInfo?.data.map((row: TicketsRow) => ({
    ...row,
    ticketId: (
      <Box
        sx={{
          cursor: "pointer",
        }}
        onClick={(_e) => {
          handleTicketDetails(row.ticketId);
        }}
      >
        {row.ticketId}
      </Box>
    ),
    Actions: (
      <div>
        <IconButton
          onClick={(e) => {
            e.stopPropagation();
            handleEdit(row);
          }}
        >
          <EditIcon sx={{ fontSize: "18px" }} />
        </IconButton>

        <IconButton onClick={() => handleDelete(row)}>
          <DeleteIcon sx={{ fontSize: "18px" }} />
        </IconButton>
      </div>
    ),
  }));

  tableInfo.columns = [
    ...tableInfo.columns,

    {
      field: "closed",
      headerName: t("closed", { ns: ["AllTickets"] }),
      headerClassName: "super-theme--header",

      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 200,
    },
    {
      field: "createdOn",
      headerName: t("createdOn", { ns: ["AllTickets"] }),
      headerClassName: "super-theme--header",
      width: 200,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      flex: 1,
      resizable: true,
    },
    {
      field: "lastLogDate",
      headerName: t("lastLogDate", { ns: ["AllTickets"] }),
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 200,
    },
    {
      field: "hseIncident",
      headerName: t("hseIncident", { ns: ["AllTickets"] }),
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 150,
    },
    {
      field: "loadImpact",
      headerName: t("loadImpact", { ns: ["AllTickets"] }),
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      width: 150,
    },
    // {
    //   field: "Actions",
    //   headerName: t("actions", { ns: ["common"] }),
    //   headerClassName: "super-theme--header",
    //   width: 150,
    //   filterable: false,
    //   sortable: false,
    //   disableColumnMenu: false,
    //   flex: 1,
    //   resizable: false,
    //   renderCell: (params: any) => params.value,
    // },
  ];

  return (
    <Box sx={{  display: "flex", flexDirection: "column" }}>
      <Container component="div" className={classes.usercontainer}>
        <div
          className="site-container"
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <div className="inner-container">
            <Typography className="usertitle">
              {pageTitle}
            </Typography>
          </div>
          <CustomSeparator data={dynamicBreadcrumbs} />
          <Box className={classes.tableContainer}>
            <Box component="div">
              <TicketSystem
                tableInfo={tableInfo}
                handleTicketType={onHandleTicketType}
                ticketsTypeList={ticketsTypeList}
                siteTimeZone={siteTimeZone}
                ticketType={ticketType}
              />
            </Box>
          </Box>
        </div>
      </Container>
      <DeleteConfirmationPopup
        open={deleteDialogOpen}
        dialogCancelContent={dialogDeleteContent}
        handleCancel={() => setDeleteDialogOpen(false)}
        handleClose={handleDeleteSite}
        data={
          selectedRow
            ? `${selectedRow.firstName} ${
                selectedRow.lastName ? selectedRow.lastName : ""
              } (${selectedRow.email})`
            : ""
        }
      />{" "}
            <FilterDrawer
        open={filterDrawerOpen}
        onClose={(open) => setFilterDrawerOpen(open)}
      >
        {import.meta.env.VITE_APP_NAME === "ClientPortal" ? (
          <AdvancedFilterClientTicket
            defaultValues={advancedFilterValues}
            assetOptions={TicketsOptions}
            setAdvancedFilterValues={setAdvancedFilterValues}
            handleDrawerClose={() => setFilterDrawerOpen(false)}
            handleApplyAdvancedFilter={handleApplyAdvancedFilter}
            handleResetAdvancedFilter={handleResetAdvancedFilter}
          />
        ) : (
          <AdvancedFiltersTickets
            defaultValues={advancedFilterValues}
            assetOptions={TicketsOptions}
            setAdvancedFilterValues={setAdvancedFilterValues}
            handleDrawerClose={() => setFilterDrawerOpen(false)}
            handleApplyAdvancedFilter={handleApplyAdvancedFilter}
            handleResetAdvancedFilter={handleResetAdvancedFilter}
            userList={userList}
          />
        )}
      </FilterDrawer>

    </Box>
  );
};

export default AllTickets;
