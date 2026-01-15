import { useTranslation } from "react-i18next";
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
import AllTicketsHandler from "./handlers/TicketsHandler";
import CustomSeparator from "../../components/BreadCrumbs/Breadcrumbs";
import DeleteConfirmationPopup from "../../components/popup/DeleteConfirmationPopup";
import TicketSystem from "./components/TicketSystem";
import { TicketsRow } from "./model/TicketsInterface";
// import TicketsDetailshandlers from "./handlers/TicketsDetailshandlers";
import AdvancedFiltersTickets from "./components/AdvancedFiltersTickets";
import AdvancedFilterClientTicket from "./components/AdvancedFilterClient";


const MyTask: React.FC<any> = () => {
  const { t } = useTranslation(["MyTask", "common"]);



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

    setAdvancedFilterValues,
    setFilterDrawerOpen,
    handleApplyAdvancedFilter,
    handleResetAdvancedFilter,
    handleDelete,
    setDeleteDialogOpen,
    handleDeleteSite,
    handleEdit,
    handleTicketDetails,
  } = AllTicketsHandler();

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
      field: "targetStart",
      headerName: t("targetStart", { ns: ["MyTask"] }),
      headerClassName: "super-theme--header",
      minWidth: 170,
      filterable: false,
      sortable: true,
      disableColumnMenu: false,
      flex: 1,
      resizable: true,
    },
    {
      field: "closed",
      headerName: t("Closed", { ns: ["MyTask"] }),
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      disableColumnMenu: false,
      minWidth: 200,
    },
    {
      field: "targetFinish",
      headerName: t("targetFinish", { ns: ["MyTask"] }),
      headerClassName: "super-theme--header",
      minWidth: 170,
      filterable: false,
      sortable: true,
      disableColumnMenu: false,
      flex: 1,
      resizable: true,
    },
    {
      field: "createdOn",
      headerName: t("createdOn", { ns: ["MyTask"] }),
      headerClassName: "super-theme--header",
      minWidth: 170,
      filterable: false,
      sortable: true,
      disableColumnMenu: false,
      flex: 1,
      resizable: true,
    },
    {
      field: "lastLogDate",
      headerName: t("lastLogDate", { ns: ["MyTask"] }),
      headerClassName: "super-theme--header",
      flex: 1,
      filterable: false,
      sortable: true,
      disableColumnMenu: false,
      minWidth: 200,
    },
    // {
    //   field: "Actions",
    //   headerName: t("actions", { ns: ["common"] }),
    //   headerClassName: "super-theme--header",
    //   minWidth: 150,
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
              {t("All-Tickets", { ns: ["MyTask"] })}
            </Typography>
          </div>
          <CustomSeparator data={breadcrumbs} />
          <Box className={classes.tableContainer}>
            <Box component="div">
              <TicketSystem tableInfo={tableInfo} />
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

export default MyTask;
