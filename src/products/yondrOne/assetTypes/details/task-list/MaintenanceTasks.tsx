import { useTranslation } from "react-i18next";
import {
  Box,
  //Button,
  Card,
  Chip,
  Container,
  Drawer,
  IconButton,
  // Typography,
  styled,
} from "@mui/material";
import DeleteConfirmationPopup from "../../../../../components/popup/DeleteConfirmationPopup";
import DeleteIcon from "@mui/icons-material/Delete";
//import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import "./MaintenanceTasks.scss";
import MaintenanceTasksHandler from "./handlers/MaintenanceTasksHandler";
// import CustomSeparator from "../../../../../components/BreadCrumbs/Breadcrumbs";
//import { useTaskGroupStyles } from "./MaintenanceTasksStyles";
// import MaintenanceTasksForm from "./components/MaintenanceTasks";
import CustomTable from "../../../../../components/table/CustomTable";
import { useTaskGroupStyles } from "./MaintenanceTasksStyles";
import {
  CRITICAL,
  ERROR,
  NON_CRITICAL,
  NON_STATUARY,
  STATUARY,
  SUCCESS,
} from "../../../assets/constants/AssetsConstants";
import { getMaintenanceTaskById, putMaintenanceTask } from "./providers/TaskListProvider";
import { MAINTENANCE_TASK_PAYLOAD} from "./constants/TaskListConstants";
import TaskListForm from "./components/TaskListForm";

const MaintenanceTasks: React.FC<any> = () => {
  const { t } = useTranslation(["maintenanceTasks", "common"]);
  // TODO: Move CustomDrawer to a common file.
  const CustomDrawer = styled(Drawer)(() => ({
    width: "50%",
    flexShrink: 0,
    zIndex: 1300,
    "& .MuiDrawer-paper": {
      padding: "0px 0px 0px 0px",
      width: "45%",
      borderRadius: "8px",
      "@media (max-width: 600px)": {
        borderRadius: "0px",
      },
    },
  }));

  const {
    tableInfo,
    dialogDeleteContent,
    deleteDialogOpen,
    // initialValue,
    drawerOpen,
    selectedRow,
    handleDelete,
    setDeleteDialogOpen,
    //  handleAdd,
    handleEdit,
    setDrawerOpen,
    handleDeleteMaintenance,
  } = MaintenanceTasksHandler();
  const classes = useTaskGroupStyles();

  tableInfo.data = tableInfo?.data.map((row: any) => ({
    ...row,
    actions: (
      <div>
        <IconButton onClick={() => handleEdit(row)}>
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
      field: "statutoryCompliance",
      headerName: t("StatutoryCompliance", { ns: ["maintenanceTasks"] }),
      headerClassName: "super-theme--header",
      flex: 2,
      filterable: false,
      sortable: true,
      disableColumnMenu: true,
      minWidth: 250,
      renderCell: (params: any) => (
        <Chip
          label={params.value ? STATUARY : NON_STATUARY}
          color={params.value ? ERROR : SUCCESS}
        />
      ),
    },
    {
      field: "businessCritical",
      headerName: t("BusinessCritical", { ns: ["maintenanceTasks"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 2,
      filterable: false,
      disableColumnMenu: true,
      minWidth: 200,
      renderCell: (params: any) => (
        <Chip
          label={params.value ? CRITICAL : NON_CRITICAL}
          color={params.value ? ERROR : SUCCESS}
        />
      ),
    },
    {
      field: "actions",
      headerName: t("actions", { ns: ["common"] }),
      headerClassName: "super-theme--header",
      minWidth: 100,
      filterable: false,
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      resizable: false,
      renderCell: (params: any) => params.value,
    },
  ];
  return (
    <>
      <Container component="div">
        <div
          className=""
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <Card className={classes.tableContainer}>
            <Box component="div">
              <CustomTable tableInfo={tableInfo} />
            </Box>
          </Card>
        </div>
      </Container>

      <DeleteConfirmationPopup
        open={deleteDialogOpen}
        dialogCancelContent={dialogDeleteContent}
        handleCancel={() => setDeleteDialogOpen(false)}
        handleClose={handleDeleteMaintenance}
        data={selectedRow?.assetType}
      />
      <CustomDrawer
        anchor={"right"}
        open={drawerOpen}
        onClose={(_, reason) => {
          if (reason !== "backdropClick") {
          }
        }}
      >

        <TaskListForm 
        defaultValues={()=>getMaintenanceTaskById(selectedRow?.id)}
          handleDrawerClose={() => setDrawerOpen(false)}
          updateList={() => {
            let payload = MAINTENANCE_TASK_PAYLOAD;
            putMaintenanceTask(payload);
          }} />
      </CustomDrawer>
    </>
  );
};

export default MaintenanceTasks;
