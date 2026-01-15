import { useTranslation } from "react-i18next";
import { palette } from "../../theme/palette";
import {
  Box,
  Button,
  Card,
  Container,
  Drawer,
  Typography,
  styled,
} from "@mui/material";
import CustomTable from "../../components/table/CustomTable";
import { CircularActionButton } from "../../components/table/components/clientTable/ClientTable";
import { useWorkflowStyles } from "./WorkflowStyles";
import DeleteConfirmationPopup from "../../components/popup/DeleteConfirmationPopup";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import CustomSeparator from "../../components/BreadCrumbs/Breadcrumbs";
import WorkflowHandler from "./handlers/WorkflowHandlers";
import WorkFlowForm from "./components/WorkflowForm";
import { useMemo } from "react";
import { FormattedDateTimeGrid } from "../../components/DateDropDown/DateDropDown";
import { TestId } from "./constants/FormConstants";
import RemoveRedEyeIcon from "@mui/icons-material/RemoveRedEye";
import VersionHistoryPopUp from "../../components/popup/VersionHistoryPopUp";
import { useThemeContext } from "../../theme/ThemeProvider";

const Workflow: React.FC<any> = () => {
  const { t } = useTranslation(["workflow", "common"]);

  const colors = palette();
  const CustomDrawer = styled(Drawer)(() => ({
    width: "80vw",
    flexShrink: 0,
    zIndex: 1300,
    "& .MuiDrawer-paper": {
      padding: "0px 0px 0px 0px",
      width: "50vw",
      maxWidth: "100vw",
      borderRadius: "8px",
      top: "64px",
      height: "calc(100vh - 64px - 28px)",
      maxHeight: "calc(100vh - 64px - 28px)",
    },
  }));
  const {
    tableInfo,
    dialogDeleteContent,
    selectedRow,
    deleteDialogOpen,
    initialValue,
    drawerOpen,
    breadcrumbs,
    hasWorkflowsPermission,
    confirmationOpen,
    handleDelete,
    setDeleteDialogOpen,
    handleDeleteSite,
    handleAdd,
    handleEdit,
    getWorkflowList,
    setDrawerOpen,
    handleViewHistory,
    setConfirmationOpen,
  } = WorkflowHandler();
  const classes = useWorkflowStyles();
  const { mode } = useThemeContext();
  const currentTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;
  const tableData = tableInfo?.data.map((row: any) => ({
    ...row,
    actions: (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        {hasWorkflowsPermission.Delete && (
          <CircularActionButton
            icon={RemoveRedEyeIcon}
            onClick={() => handleViewHistory(row)}
          />
        )}
        {hasWorkflowsPermission.Edit && (
          <CircularActionButton
            icon={EditIcon}
            onClick={() => handleEdit(row)}
          />
        )}
        {hasWorkflowsPermission.Delete && (
          <CircularActionButton
            icon={DeleteIcon}
            onClick={() => handleDelete(row)}
          />
        )}
      </Box>
    ),
  }));

  const tableColumns = useMemo(() => {
    return [
      ...tableInfo.columns,
      ...(hasWorkflowsPermission.Edit && hasWorkflowsPermission.Delete
        ? [
            {
              field: "createdOn",
              headerName: t("createdOn", { ns: ["workflow"] }),
              headerClassName: "super-theme--header",
              width: 280,
              filterable: true,
              sortable: true,
              disableColumnMenu: true,

              resizable: true,
              renderCell: (params: any) => {
                if (params?.value === null) {
                  return null;
                }
                return (
                  <FormattedDateTimeGrid date={params.value} showTime={true} />
                );
              },
            },
            {
            field: "modifiedBy",
            headerName: t("modifiedBy", { ns: ["workflow"] }),
            headerClassName: "super-theme--header",
            width: 200,
            filterable: true,
            sortable: true,
            disableColumnMenu: true,
            resizable: true,
          },
            {
            field: "modifiedOn",
            headerName: t("modifiedOn", { ns: ["workflow"] }),
            headerClassName: "super-theme--header",
            width: 200,
            filterable: true,
            sortable: true,
            disableColumnMenu: true,
            resizable: true,
            renderCell: (params: any) => {
              if (params?.value === null) {
                return null;
              }
              return (
                <FormattedDateTimeGrid date={params.value} showTime={true} />
              );
            },
          },
            {
              field: "actions",
              headerName: t("actions", { ns: ["common"] }),
              headerClassName: "super-theme--header",
              minWidth: 120,
              filterable: false,
              sortable: false,
              disableColumnMenu: true,
              flex: 1,
              resizable: false,
              renderCell: (params: any) => params.value,
            },
          ]
        : []),
    ];
  }, [tableInfo.columns, t, hasWorkflowsPermission.Edit, hasWorkflowsPermission.Delete]);
  return (
    <>
      <Container
        component="div"
        sx={{
          backgroundColor: "#f5f5f5",
          height: "100%",
          minWidth: "100%",
          paddingTop: "15px",
        }}
      >
        <div
          className="site-container"
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <div className="inner-container">
            <Typography
              className="title"
              sx={{
                color: colors.common.main,
              }}
            >
              {t("workflowmngmnt", { ns: ["workflow"] })}
            </Typography>
            {hasWorkflowsPermission.Create && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleAdd(true)}
                data-testId={TestId.addNewWorkflow}
                sx={{
                  borderRadius: "10px",
                  color: currentTheme.text,
                  backgroundColor: currentTheme.background,
                  "&:hover": {
                    backgroundColor: currentTheme.background,
                  },
                  textTransform: "capitalize",
                }}
              >
                {t("addNewWorkflow", { ns: ["workflow"] })}
              </Button>
            )}
          </div>
          <CustomSeparator data={breadcrumbs} />
          <Card className={classes.tableContainer}>
            <Box component="div">
              <CustomTable
                tableInfo={{
                  ...tableInfo,
                  data: tableData,
                  columns: tableColumns,
                }}
              />
            </Box>
          </Card>
        </div>
      </Container>

      <DeleteConfirmationPopup
        open={deleteDialogOpen}
        dialogCancelContent={dialogDeleteContent}
        handleCancel={() => setDeleteDialogOpen(false)}
        handleClose={handleDeleteSite}
        data={selectedRow?.name}
      />
      <CustomDrawer
        anchor={"right"}
        open={confirmationOpen}
        onClose={() => setConfirmationOpen(false)}
      >
        <VersionHistoryPopUp
          open={confirmationOpen}
          data={selectedRow?.id}
          handleCancel={() => setConfirmationOpen(false)}
          newData={selectedRow?.normalisedName}
        />
      </CustomDrawer>
      <CustomDrawer
        anchor={"right"}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
      >
        <WorkFlowForm
          defaultValues={initialValue}
          handleDrawerClose={() => setDrawerOpen(false)}
          updateList={() => getWorkflowList()}
        />
      </CustomDrawer>
    </>
  );
};

export default Workflow;