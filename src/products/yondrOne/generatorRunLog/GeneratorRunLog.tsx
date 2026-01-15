import { useTranslation } from "react-i18next";
import { palette } from "../../../theme/palette";
import GeneratorRunLogHandler from "./handlers/GeneratorRunLogHandler";
import {
  Box,
  Button,
  Card,
  Container,
  Drawer,
  Typography,
  styled,
} from "@mui/material";
import CustomTable from "../../../components/table/CustomTable";
import { CircularActionButton } from "../../../components/table/components/clientTable/ClientTable";
import { useGeneratorRunLogStyles } from "./GeneratorRunLogStyle";
import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import GeneratorRunLogForm from "./components/GeneratorRunLogForm";
import AdvancedFilters from "./components/AdvancedFilters";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import React from "react";
import { TestId } from "./constants/GeneratorRunLogConstants";
import FilterDrawer from "../../../components/FilterDrawer";
import { useNavigate } from "react-router-dom";

const GeneratorRunLog: React.FC<any> = () => {
  const { t } = useTranslation(["generatorRunLog", "common"]);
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
      "@media (max-width: 600px)": {
        borderRadius: "0px",
      },
      height: "calc(100vh - 64px - 28px)",
      maxHeight: "calc(100vh - 64px - 28px)",
    },
  }));

  const {
    runLogTableInfo,
    payload,
    totalCount,
    paginationOptions,
    sorting,
    dialogDeleteContent,
    selectedRow,
    deleteDialogOpen,
    initialValue,
    drawerOpen,
    breadcrumbs,
    hasGeneratorRunLogPermission,
    selectedColumn,
    advancedFilterOpen,
    advancedFilterValues,
     advancedFilterOptions,
    handleDelete,
    setDeleteDialogOpen,
    handleDeleteLog,
    handleAdd,
    handleEdit,
    getGeneratorRunLogList,
    setDrawerOpen,
    handleTableChanges,
    handleCloseAdvancedFilter,
    handleApplyAdvancedFilter,
    handleResetAdvancedFilter,
    setAdvancedFilterValues,
  } = GeneratorRunLogHandler({ runEffects: true });

  const classes = useGeneratorRunLogStyles();
  const Navigate = useNavigate();
  if (!hasGeneratorRunLogPermission.View) {
    Navigate("/unauthorized");
  }
  const tableData = React.useMemo(() => {
    return runLogTableInfo?.data?.map((row: any) => ({
      ...row,
      actions: (
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          {hasGeneratorRunLogPermission.Edit && (
            <CircularActionButton
              icon={EditIcon}
              onClick={() => handleEdit(row)}
            />
          )}
          {hasGeneratorRunLogPermission.Delete && (
            <CircularActionButton
              icon={DeleteIcon}
              onClick={() => handleDelete(row)}
            />
          )}
        </Box>
      ),
    }));
  }, [
    runLogTableInfo.data,
    hasGeneratorRunLogPermission.Edit,
    hasGeneratorRunLogPermission.Delete,
    handleEdit,
    handleDelete,
  ]);

  const tableColumns = React.useMemo(() => {
    const columns = runLogTableInfo.columns;
    if (
      hasGeneratorRunLogPermission.Edit ||
      hasGeneratorRunLogPermission.Delete
    ) {
      return columns.concat({
        field: "actions",
        headerName: t("Actions", { ns: ["common"] }),
        headerClassName: "super-theme--header",
        minWidth: 100,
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
  }, [runLogTableInfo.columns, t, hasGeneratorRunLogPermission]);

  return (
    <>
      <Container
        component="div"
        sx={{
          backgroundColor: "#f5f5f5",
          // height: "100vh",
          minWidth: "100%",
          paddingTop: "15px",
        }}
      >
        <div
          className="generator-run-log-container"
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
              {t("generatorRunLog", { ns: ["generatorRunLog"] })}
            </Typography>
            {hasGeneratorRunLogPermission.Create && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleAdd(true)}
                data-testId={TestId.addGeneratorRunLogBtn}
                sx={{
                  borderRadius: "8px",
                  color: colors.common.white,
                  backgroundColor: colors.orange.main,
                  "&:hover": {
                    backgroundColor: colors.orange.main,
                  },
                  textTransform: "capitalize",
                  "@media (max-width: 768px) ": {
                    padding: "5px 10px",
                    fontSize: "14px",
                  },
                }}
              >
                {t("addNewGeneratorRunLog", { ns: ["generatorRunLog"] })}
              </Button>
            )}
          </div>
          <CustomSeparator data={breadcrumbs} />
          <Card className={classes.tableContainer}>
            <Box component="div">
              <CustomTable
                tableInfo={{
                  ...runLogTableInfo,
                  data: tableData,
                  columnVisibilityModel: selectedColumn,
                  columns: tableColumns,
                  totalCount: totalCount,
                  paginationOptions: paginationOptions,
                  sortOptions: sorting,
                }}
                handleTableChanges={handleTableChanges}
              />
            </Box>
          </Card>
        </div>
      </Container>

      {/* Form Drawer */}
      <CustomDrawer
        anchor={"right"}
        open={drawerOpen}
        onClose={(_, reason) => {
          if (reason !== "backdropClick") {
            // handleCancel();
          }
        }}
      >
        <GeneratorRunLogForm
          defaultValues={initialValue}
          handleDrawerClose={() => setDrawerOpen(false)}
          updateList={() => getGeneratorRunLogList(payload, advancedFilterValues)}
        />
      </CustomDrawer>

      <FilterDrawer
        open={advancedFilterOpen}
        onClose={handleCloseAdvancedFilter}
        anchor="right"
        width="25%"
        minWidth="450px"
        maxWidth="600px"
        zIndex={1400}
        disableBackdropClick={true}
      >
        <AdvancedFilters
         advancedFilterOptions={advancedFilterOptions}
          handleDrawerClose={handleCloseAdvancedFilter}
          defaultValues={advancedFilterValues}
          handleApplyAdvancedFilter={handleApplyAdvancedFilter}
          handleResetAdvancedFilter={handleResetAdvancedFilter}
          setAdvancedFilterValues={setAdvancedFilterValues}
        />
      </FilterDrawer>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationPopup
        open={deleteDialogOpen}
        dialogCancelContent={dialogDeleteContent}
        handleCancel={() => setDeleteDialogOpen(false)}
        handleClose={handleDeleteLog}
        data={selectedRow?.generatorName}
      />
    </>
  );
};

export default GeneratorRunLog;