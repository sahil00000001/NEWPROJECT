import { useTranslation } from "react-i18next";
import { palette } from "../../../theme/palette";
import {
  Box,
  Button,
  Card,
  Container,
  Drawer,
  IconButton,
  Typography,
  styled,
} from "@mui/material";
import CustomTable from "../../../components/table/CustomTable";
import { CircularActionButton } from "../../../components/table/components/clientTable/ClientTable";
import LaunchRoundedIcon from '@mui/icons-material/LaunchRounded';
import { useDashboardStyles } from "./DashboardStyles";
import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DashboardForm from "./components/Form";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import DashboardsHandler from "./handlers/DashboardsHandlers";
import { useMemo } from "react";
import { FormattedDateTimeGrid } from "../../../components/DateDropDown/DateDropDown";
import ViewDashboards from "./components/ViewDashboards";
import { TestId } from "./constants/DashboardsConstants";
import CustomTooltip from "../../../components/Tooltip/portalTooltip";
import { useNavigate } from "react-router-dom";

const Dashboards: React.FC<any> = () => {
  const { t } = useTranslation(["dashboard", "common"]);

  const colors = palette();
  const CustomDrawer = styled(Drawer)(() => ({
    width: "50%",
    flexShrink: 0,
    zIndex: 1300,
    "& .MuiDrawer-paper": {
      padding: "0px 0px 0px 0px",
      width: "45%",
      top: "64px",
      borderRadius: "8px",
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
    hasDashboardPermission,
    userList,
    layoutData,
    openView,
    handleDelete,
    setDeleteDialogOpen,
    handleDeleteSite,
    handleAdd,
    handleEdit,
    getDashboardsList,
    setDrawerOpen,
    handleCloseModal,
    handleDashboard,
  } = DashboardsHandler();
  const classes = useDashboardStyles();
  const Navigate = useNavigate();
    if (!hasDashboardPermission.View) {
      Navigate("/unauthorized");
    }
  const tableData = tableInfo?.data.map((row: any) => ({
    ...row,
    actions: (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        {hasDashboardPermission.Edit && (
          <CircularActionButton
            icon={EditIcon}
            onClick={() => handleEdit(row)}
          />
        )}
        {hasDashboardPermission.Delete && (
          <CircularActionButton
            icon={DeleteIcon}
            onClick={() => handleDelete(row)}
          />
        )}
      </Box>
    ),
  }));
//  updated version:
const tableColumns = useMemo(() => {
  return [
    ...tableInfo.columns.map((column: any) => {
      if (column.field === "name") {
        return {
          ...column,
          renderCell: (params: any) => (
            <CustomTooltip value={params.value}>
            <div style={{ display: 'flex', alignItems: 'center' }}>
             <span
  style={{
    textWrap: "nowrap",
    whiteSpace: "nowrap",
    textOverflow: "ellipsis",
    overflow: "hidden",
  }}
>
  {params.value}
</span>
              {params?.row?.id && (
                <IconButton 
                  size="small" 
                  onClick={() => handleDashboard({ id: params.row.id })}
                  sx={{ marginLeft: 1, padding: '2px' }}
                >
                  <LaunchRoundedIcon sx={{ fontSize: "14px !important", color: colors.orange.main }} />
                </IconButton>
              )}
            </div>
            </CustomTooltip>
          ),
        };
      }
      return column;
    }),
    ...(hasDashboardPermission.Delete || hasDashboardPermission.Edit
      ? [
          {
            field: "modifiedOn",
            headerName: t("lastModifiedOn", { ns: ["dashboard"] }),
            headerClassName: "super-theme--header",
            width: 170,
            filterable: false,
            sortable: true,
            disableColumnMenu: true,
            resizable: true,
            renderCell: (params: any) => {
              if (params?.value === null) {
                return null;
              } else {
                return (
                  <FormattedDateTimeGrid
                    date={params.value}
                    showTime={true}
                  />
                );
              }
            },
          },
          {
            field: "createdOn",
            headerName: t("createdOn", { ns: ["dashboard"] }),
            headerClassName: "super-theme--header",
            width: 170,
            filterable: false,
            sortable: true,
            disableColumnMenu: true,
            resizable: true,
            renderCell: (params: any) => {
              if (params?.value === null) {
                return null;
              } else {
                return (
                  <FormattedDateTimeGrid
                    date={params.value}
                    showTime={true}
                  />
                );
              }
            },
          },
          {
            field: "actions",
            headerName: t("actions", { ns: ["common"] }),
            headerClassName: "super-theme--header",
            minWidth: 150,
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
}, [tableInfo.columns, t, colors.orange.main, hasDashboardPermission.Delete, hasDashboardPermission.Edit]);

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
              {t("dashboards", { ns: ["dashboard"] })}
            </Typography>
            {hasDashboardPermission.Create && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleAdd(true)}
                data-testId={TestId.createDashboard}
                sx={{
                  borderRadius: "10px",
                  color: colors.common.white,
                  backgroundColor: colors.orange.main,
                  "&:hover": {
                    backgroundColor: colors.orange.main,
                  },
                  textTransform: "capitalize",
                }}
              >
                {t("createDashboard", { ns: ["dashboard"] })}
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
        open={drawerOpen}
        onClose={(_, reason) => {
          if (reason !== "backdropClick") {
          }
        }}
      >
        <DashboardForm
          defaultValues={initialValue}
          handleDrawerClose={() => setDrawerOpen(false)}
          updateList={() => getDashboardsList()}
          userList={userList}
        />
      </CustomDrawer>
      <ViewDashboards
        selectedRow={selectedRow}
        layoutData={layoutData}
        openView={openView}
        handleClose={handleCloseModal}
        navigateToManage={() => handleDashboard({ id: selectedRow?.id })}
      />
    </>
  );
};

export default Dashboards;
