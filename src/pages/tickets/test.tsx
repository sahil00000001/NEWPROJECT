import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import {
  Box,
  Container,
  IconButton,
  Typography,
  styled,
  Drawer,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import "./components/Tickets.scss";
import { useAllTicketsStyles } from "./TicketsStyles";
import AllTicketsHandler from "./handlers/test";
import CustomSeparator from "../../components/BreadCrumbs/Breadcrumbs";
import DeleteConfirmationPopup from "../../components/popup/DeleteConfirmationPopup";
import TicketSystem from "./components/TicketSystem";
import { TicketsRow } from "./model/TicketsInterface";
import "./components/Tickets.scss";
import AdvancedFiltersTickets from "./components/AdvancedFiltersTickets";
import AdvancedFilterClientTicket from "./components/AdvancedFilterClient";
import { getSiteTimeZone } from "../../core/utilities/localizationUtils";

const AllTestTickets: React.FC<any> = () => {
  const { t } = useTranslation(["AllTickets", "common"]);

  const defaultSite = useSelector((store: any) => store.appState);
  const siteTimeZone = getSiteTimeZone(defaultSite);

  const {
    tableInfo,
    dialogDeleteContent,
    selectedRow,
    deleteDialogOpen,
    breadcrumbs,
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
  } = AllTicketsHandler(siteTimeZone);

  const classes = useAllTicketsStyles();

  const CustomAdvancedFilterDrawer = styled(Drawer)(() => ({
    width: "40%",
    flexShrink: 0,
    zIndex: 1300,
    "& .MuiDrawer-paper": {
      width: "30%",
      padding: 15,
      margin: "10px",
      borderRadius: "10px",
      backgroundColor: "white",
    },
  }));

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
    import.meta.env.VITE_APP_NAME === "ClientPortal" && {
      field: "targetDate",
      headerName: t("targetDate", { ns: ["AllTickets"] }),
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      disableColumnMenu:
        import.meta.env.VITE_APP_NAME === "YondrOne" ? false : true,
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
    <Box sx={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      <Container component="div" className={classes.usercontainer}>
        <div
          className="site-container"
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <div className="inner-container">
            <Typography className="usertitle">
              {t("All-Tickets", { ns: ["AllTickets"] })}
            </Typography>
          </div>
          <CustomSeparator data={breadcrumbs} />
          <Box className={classes.tableContainer}>
            <Box component="div">
              <TicketSystem
                tableInfo={tableInfo}
                handleTicketType={onHandleTicketType}
                ticketsTypeList={ticketsTypeList}
                userList={userList}
                siteTimeZone={siteTimeZone}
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
      <CustomAdvancedFilterDrawer
        anchor={"right"}
        open={filterDrawerOpen}
        onClose={(reason: any) => {
          if (reason !== "backdropClick") {
            return;
          }
          tableInfo.manageAdvancedFilter.handleFilterDrawer(false);
        }}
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
      </CustomAdvancedFilterDrawer>
    </Box>
  );
};

export default AllTestTickets;
