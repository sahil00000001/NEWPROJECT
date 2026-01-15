import { useTranslation } from "react-i18next";
import {
  Box,
  Card,
  Container,
  Drawer,
  IconButton,
  Typography,
  styled,
} from "@mui/material";
import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup";
import DeleteIcon from "@mui/icons-material/Delete";

import "./components/TaskGroup.scss";
import TaskGroupHandler from "./handlers/TaskGroupHandler";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import { useTaskGroupStyles } from "./TaskGroupStyles";
import TaskGroupForm from "./components/TaskGroupForm";
import CustomTable from "../../../components/table/CustomTable";

const TaskGroup: React.FC<any> = () => {
  const { t } = useTranslation(["TaskGroup", "common"]);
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
    initialValue,
    drawerOpen,
    breadcrumbs,
    selectedRow,
    handleDelete,
    handleDeletTaskGroup,
    setDeleteDialogOpen,

    setDrawerOpen,
  } = TaskGroupHandler();
  const classes = useTaskGroupStyles();

  tableInfo.data = tableInfo?.data.map((row: any) => ({
    ...row,
    actions: (
      <div>
        <IconButton onClick={() => handleDelete(row)}>
          <DeleteIcon sx={{ fontSize: "18px" }} />
        </IconButton>
      </div>
    ),
  }));

  tableInfo.columns = [
    ...tableInfo.columns,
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
      <Container component="div" className={classes.usercontainer}>
        <div
          className="site-container"
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <div className="inner-container">
            <Typography className="TaskGrouptitle">
              {t("TaskGroupTitle", { ns: ["TaskGroup"] })}
            </Typography>
          </div>
          <CustomSeparator data={breadcrumbs} />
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
        handleClose={handleDeletTaskGroup}
        data={
          selectedRow && "name" in selectedRow ? selectedRow.name || "" : ""
        }
      />
      <CustomDrawer
        anchor={"right"}
        open={drawerOpen}
        onClose={(_, reason) => {
          if (reason !== "backdropClick") {
          }
        }}
      >
        <TaskGroupForm
          defaultValues={initialValue}
          handleDrawerClose={() => setDrawerOpen(false)}
          updateList={() => {
            //  getUsersList()
          }}
        />
      </CustomDrawer>
    </>
  );
};

export default TaskGroup;
