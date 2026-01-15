import React from "react";
import {
  Box,
  Card,
  Container,
  Typography,
  Drawer,
  Button,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete"; 
import { styled } from "@mui/system";
import { useTranslation } from "react-i18next";
import { TestId, INITIAL_REFRIGERANT_LOG } from "./constants/RefrigerantLogConstants";
import "./RefrigerantLog.scss";
import "../../../index.css";
import RefrigerantLogHandler from "./handlers/RefrigerantLogHandler";
import CustomTable from "../../../components/table/CustomTable";
import { CircularActionButton } from "../../../components/table/components/clientTable/ClientTable";
import { palette } from "../../../theme/palette";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import ErrorBoundary from "../../../components/utils/ErrorBoundary";
import RefrigerantLogForm from "./components/RefrigerantLogForm";
import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup"; 
import { useNavigate } from "react-router-dom";
import FilterDrawer from "../../../components/FilterDrawer";
import RefrigerantLogAdvancedFilters from "./components/RefrigerantLogAdvancedFilters";

const RefrigerantLog: React.FC = () => {
  const { t } = useTranslation(["common", "refrigerantlog", "assetregister"]);
  const colors = palette();

  const CustomDrawer = styled(Drawer)(() => ({
    width: "50%",
    flexShrink: 0,
    zIndex: 1300,
    "& .MuiDrawer-paper": {
      width: "50%",
      top: "64px",
      borderRadius: "8px",
      height: "calc(100vh - 64px - 28px)",
      maxHeight: "calc(100vh - 64px - 28px)",
    },
  }));

  const {
    breadcrumbs,
    refrigerantLogTableInfo,
    drawerOpen,
    initialRow,
    selectedRowForEdit,
    totalCount,
    payload,
    paginationOptions,

    hasRefrigerantLogPermission,
    selectedColumn,
    confirmationOpen, 
    dialogContent, 
    selectedRow, 
    disabled,  
    handleTableChanges,
    handleEdit,
    handleAdd,
    handleDelete, 
    setDrawerOpen,
    getRefrigerantLogList,
    handleDialogCancel, 
    handleRefrigerantLogDelete, 
    filterDrawerOpen,
    setFilterDrawerOpen,
    advancedFilterValues,
    setAdvancedFilterValues,
      advancedFilterOptions,  
    handleApplyAdvancedFilter,
    handleResetAdvancedFilter,
  } = RefrigerantLogHandler();

  const Navigate = useNavigate();
  if (!hasRefrigerantLogPermission.View) {
    Navigate("/unauthorized");
  }
const tableData = React.useMemo(() => {
  return refrigerantLogTableInfo?.data?.map((row: any) => ({
    ...row,
    actions: (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        {hasRefrigerantLogPermission.Edit && (
          <CircularActionButton
            icon={EditIcon}
            onClick={() => handleEdit(row)}
          />
        )}
        {hasRefrigerantLogPermission.Delete && (
          <CircularActionButton
            icon={DeleteIcon}
            onClick={() => handleDelete(row)}
          />
        )}
      </Box>
    ),
  }));
}, [
  refrigerantLogTableInfo.data,
  hasRefrigerantLogPermission.Edit,
  hasRefrigerantLogPermission.Delete,
  handleEdit,
  handleDelete,
]);
  
const tableColumns = React.useMemo(() => {
  const columns = refrigerantLogTableInfo.columns;
  if (
    hasRefrigerantLogPermission.Edit ||
    hasRefrigerantLogPermission.Delete
  ) {
    return columns.concat({
      field: "actions",
      headerName: t("Actions", { ns: ["common"] }),
      headerClassName: "super-theme--header",
      minWidth: 100,
      width: 120,
      filterable: false,
      sortable: false,
      disableColumnMenu: true,
      resizable: false,
      flex: 1,
      renderCell: (params: any) => params.value,
    });
  } else {
    return columns;
  }
}, [
  refrigerantLogTableInfo.columns,
  t,
  hasRefrigerantLogPermission.Edit,
  hasRefrigerantLogPermission.Delete,
]);

  return (
    <>
      <Container
        component="div"
        sx={{
          backgroundColor: "#f5f5f5",
          height: "100%",
          width: "100%",
          paddingTop: "15px",
        }}
      >
        <div className="site-container">
          <div className="inner-container">
            <Typography
              className="title"
              sx={{
                color: colors.common.main,
              }}
            >
              {t("RefrigerantLog", { ns: ["refrigerantlog"] })}
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleAdd(true)}
              data-testId={TestId.AddRefrigerantLog}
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
              {t("AddNewRefrigerantLog", { ns: ["refrigerantlog"] })}
            </Button>
          </div>

          <CustomSeparator data={breadcrumbs} />
          <Card className="table-container">
            <Box component="div">
              <ErrorBoundary>
                <CustomTable
                  tableInfo={{
                    ...refrigerantLogTableInfo,
                    columnVisibilityModel: selectedColumn,
                    data: tableData,
                     columns: tableColumns,
                    totalCount: totalCount,
                    paginationOptions: paginationOptions,
                    sortOptions: undefined, 
                    export: hasRefrigerantLogPermission.Export,
                    exportEndpoint: "asset/refrigerant-logs/export-to-excel",
                    exportName: t("RefrigerantLog", { ns: ["refrigerantlog"] }),
                    disableExport: tableData.length === 0 ? 0 : 1,
                    disableColumnMenu: true,
  }}
  handleTableChanges={handleTableChanges}
/>
              </ErrorBoundary>
            </Box>
          </Card>
        </div>
      </Container>
    {/* Add/Edit Drawer */}
      <CustomDrawer
        anchor={"right"}
        open={drawerOpen}
        onClose={(reason) => {
          if (reason !== "backdropClick") {
            return;
          }
          setDrawerOpen(false);
        }}
      >
        <ErrorBoundary>
          <RefrigerantLogForm
            defaultValues={initialRow === 0 ? INITIAL_REFRIGERANT_LOG : selectedRowForEdit}
            handleDrawerClose={() => setDrawerOpen(false)}
            updateList={() => getRefrigerantLogList(payload , advancedFilterValues)}
          />
        </ErrorBoundary>
      </CustomDrawer>

    {/* Delete Confirmation Popup */}
      <DeleteConfirmationPopup
        open={confirmationOpen}
        dialogCancelContent={dialogContent}
        handleCancel={handleDialogCancel}
        handleClose={handleRefrigerantLogDelete}
        data={selectedRow?.assetName}
        disabled={disabled}
      />
 <FilterDrawer
  open={filterDrawerOpen}
  onClose={() => setFilterDrawerOpen(false)}
  anchor="right"
  width="25%"
  minWidth="450px"
  maxWidth="600px"
  zIndex={1400}
  disableBackdropClick={true}
>
  <RefrigerantLogAdvancedFilters
    advancedFilterOptions={advancedFilterOptions}
    handleDrawerClose={() => setFilterDrawerOpen(false)}
    defaultValues={advancedFilterValues}
    handleApplyAdvancedFilter={handleApplyAdvancedFilter}
    handleResetAdvancedFilter={handleResetAdvancedFilter}
    setAdvancedFilterValues={setAdvancedFilterValues}
  />
</FilterDrawer>
    </>  
  );
};

export default RefrigerantLog;