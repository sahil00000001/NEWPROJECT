import { useEffect, useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  Box,
  Button,
  Card,
  Container,
  Drawer,
  Typography,
  styled,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";

import "./MaintenanceTask.scss";
import MaintenanceTaskHandler from "./handlers/MaintenanceTaskHandlers";
import { useMaintenanceTaskStyles } from "./MaintenanceTaskStyles";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import CustomTable from "../../../components/table/CustomTable";
import { CircularActionButton } from "../../../components/table/components/clientTable/ClientTable";
import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup";
import MaintenanceTaskForm from "./components/MaintenanceTaskForms";
import {
  STATUTORY_COMPLIANCE_OPTIONS,
  TASK_TYPE_OPTIONS,
  TestId,
} from "./constants/MaintenanceTaskConstants";
import React from "react";
import { GridColDef } from "@mui/x-data-grid";
import AdvancedFilters from "./components/MaintenanceTaskAdvancedFilters";
import { StatutoryChip } from "../../../components/chips/StatutoryChip";
import FilterDrawer from "../../../components/FilterDrawer"; // ADDED: Import FilterDrawer
import CustomTooltip from "../../../components/Tooltip/portalTooltip";
// import UnauthorizedAccess from "../../../pages/unauthorizedAccess/UnauthorizedAcess";
import { useNavigate } from "react-router-dom";

const MaintenanceTask: React.FC<any> = () => {
  const { t } = useTranslation(["maintenanceTasks", "common"]);

  const CustomDrawer = styled(Drawer)(() => ({
    width: "50%",
    flexShrink: 0,
    zIndex: 1300,
    "& .MuiDrawer-paper": {
      padding: "0px 0px 0px 0px",
      width: "45%",
      borderRadius: "8px",
      top: "64px",
      height: "calc(100vh - 64px - 28px)",
      maxHeight: "calc(100vh - 64px -28px)",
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
    disabled,
    selectedColumn,
    maintenanceAttributes,
    handleDelete,
    setDeleteDialogOpen,
    handleDeleteMaintenance,
    handleAdd,
    handleEdit,
    getMaintenanceList,
    setDrawerOpen,
    advancedFilterValues,
    handleApplyAdvancedFilter,
    handleResetAdvancedFilter,
    setAdvancedFilterValues,
    filterDrawerOpen,
    handleFilterDrawer,
    setFilterDrawerOpen,
    hasMaintenancePermission,
  } = MaintenanceTaskHandler();

  const classes = useMaintenanceTaskStyles();
  const [availableTableColumns, setAvailableTableColumns] = useState<any[]>([]);

  const API_BASE_URL_V2 = import.meta.env.VITE_API_URL;

  console.log("-----------------------URL IS----------------------------");

  console.log(API_BASE_URL_V2);
  const Navigate = useNavigate();
 if (!hasMaintenancePermission?.hasAnyAccess) {
    Navigate("/unauthorized");
  }
  tableInfo.data = tableInfo?.data?.map((row: any) => ({
    ...row,
    actions: (
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        <CircularActionButton icon={EditIcon} onClick={() => handleEdit(row)} />
        <CircularActionButton
          icon={DeleteIcon}
          onClick={() => handleDelete(row)}
        />
      </Box>
    ),
  }));

  const updateColumns = React.useMemo(() => {
    if (!tableInfo.columns || !tableInfo.columns.length) return [];
    return tableInfo.columns.map((column: GridColDef) => {
      const updateColumns = { ...column };
      if (column.field === "statutoryCompliance") {
        updateColumns.renderCell = (params: any) =>
          React.createElement(StatutoryChip, {
            value: params?.value,
          });
      }

      return updateColumns;
    });
  }, [tableInfo.columns]);

  tableInfo.columns = updateColumns;

  const tableColumns = useMemo(() => {
    return [
      ...tableInfo?.columns,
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
        renderCell: (params: any) => params?.value,
      },
    ];
  }, [tableInfo?.columns, t]);

  useEffect(() => {
    const ColumnsWithTooltip = tableColumns.map((column: any) => {
      if (!column.renderCell) {
        return {
          ...column,
          renderCell: (params: any) => (
            <CustomTooltip value={params?.value}>{params?.value}</CustomTooltip>
          ),
        };
      }
      return column;
    });
    setAvailableTableColumns([...ColumnsWithTooltip]);
  }, [tableColumns]);

  return (
    <>
      <Container component="div" className={classes?.maintenanceContainer}>
        <div
          className="maintenance-container"
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <div className="inner-container">
            <Typography className="mt-Header">
              {t("MaintenanceTasks", { ns: ["maintenanceTasks"] })}
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => handleAdd(true)}
              className="add-button"
              data-testid={TestId?.maintenanceaddButton}
            >
              {t("AddTask", { ns: ["maintenanceTasks"] })}
            </Button>
          </div>
          <CustomSeparator data={breadcrumbs} />
          <Card className={classes?.tableContainer}>
            <Box component="div">
              <CustomTable
                tableInfo={{
                  ...tableInfo,
                  columnVisibilityModel: selectedColumn,
                  columns: availableTableColumns,
                  export: true,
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
        handleClose={handleDeleteMaintenance}
        data={selectedRow?.maintenanceTask}
        disabled={disabled}
      />
      <CustomDrawer
        anchor={"right"}
        open={drawerOpen}
        onClose={(_, reason) => {
          if (reason !== "backdropClick") {
            // TODO: write the logic here.
          }
        }}
      >
        <MaintenanceTaskForm
          defaultValues={initialValue}
          maintenanceAttributes={maintenanceAttributes}
          handleDrawerClose={() => setDrawerOpen(false)}
          updateList={() => getMaintenanceList(advancedFilterValues)}
        />
      </CustomDrawer>
      {/* // CHANGED: Replace CustomAdvancedFilterDrawer with FilterDrawer */}
      <FilterDrawer open={filterDrawerOpen} onClose={handleFilterDrawer}>
        <AdvancedFilters
          defaultValues={advancedFilterValues}
          maintenanceAttributes={{
            ...maintenanceAttributes,
            ...STATUTORY_COMPLIANCE_OPTIONS,
            ...TASK_TYPE_OPTIONS,
          }}
          handleDrawerClose={() => setFilterDrawerOpen(false)}
          handleApplyAdvancedFilter={handleApplyAdvancedFilter}
          handleResetAdvancedFilter={handleResetAdvancedFilter}
          setAdvancedFilterValues={setAdvancedFilterValues}
        />
      </FilterDrawer>
    </>
  );
};

export default MaintenanceTask;
