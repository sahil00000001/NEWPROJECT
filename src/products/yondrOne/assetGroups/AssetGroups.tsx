import { useTranslation } from "react-i18next";
import { palette } from "../../../theme/palette";
import AssetGroupsHandler from "./handlers/AssetGroupsHandler";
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
import RenderAssets from "./components/RenderAssets";
import { useAssetGroupsStyles } from "./AssetGroupsStyles";
import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import AssetGroupForm from "./components/AssetGroupForm";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import React from "react";
import { TestId } from "./constants/FormConstants";
import AssetGroupAdvancedFilter from "./components/AssetGroupsAdvancedFilters";
import FilterDrawer from "../../../components/FilterDrawer"; 
import { useNavigate } from "react-router-dom";

const AssetGroups: React.FC<any> = () => {
  const { t } = useTranslation(["assetGroups", "common"]);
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
    assetsTableInfo,
    payload,
    totalCount,
    paginationOptions,
    sorting,
    dialogDeleteContent,
    selectedRow,
    deleteDialogOpen,
    initialValue,
    drawerOpen,
    associatedUnAssociatedAssets,
    assetType,
    breadcrumbs,
    hasAssetGroupPermission,
    assetLocation,
    selectedColumn,
    handleDelete,
    setDeleteDialogOpen,
    handleDeleteSite,
    handleAdd,
    handleEdit,
    getAssetGroupsList,
    setDrawerOpen,
    handleTableChanges,
    filterDrawerOpen,
    advancedFilterValues,
    //handleFilterDrawer,
    setFilterDrawerOpen,
    handleApplyAdvancedFilter,
    handleResetAdvancedFilter,
    setAdvancedFilterValues,
  } = AssetGroupsHandler({ runEffects: true });
  const classes = useAssetGroupsStyles();
  const Navigate = useNavigate();
  if (!hasAssetGroupPermission.View) {
    Navigate("/unauthorized");
  }
  const tableData = React.useMemo(() => {
    return assetsTableInfo?.data?.map((row: any) => ({
      ...row,
      actions: (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          {hasAssetGroupPermission.Edit && (
            <CircularActionButton
              icon={EditIcon}
              onClick={() => handleEdit(row)}
            />
          )}
          {hasAssetGroupPermission.Delete && (
            <CircularActionButton
              icon={DeleteIcon}
              onClick={() => handleDelete(row)}
            />
          )}
        </Box>
      ),
    }));
  }, [assetsTableInfo.data, hasAssetGroupPermission.Edit, hasAssetGroupPermission.Delete, handleEdit, handleDelete]);

  const tableColumns = React.useMemo(() => {
    const columns = assetsTableInfo.columns.map((column: any) => {
      if (column.field === "assets") {
        return {
          ...column,
          renderCell: (params: any) => (
            <RenderAssets
              assetTypeId={params?.row?.assetTypeId}
              name={params?.row?.name}
              value={params?.value}
            />
          ),
        };
      }
      return column;
    });
    if (hasAssetGroupPermission.Edit || hasAssetGroupPermission.Delete) {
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
  }, [
    assetsTableInfo.columns,
    t,
    hasAssetGroupPermission,
  ]);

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
              {t("assetGroups", { ns: ["assetGroups"] })}
            </Typography>
            {hasAssetGroupPermission.Create && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleAdd(true)}
                data-testId={TestId.addAssetGroupbtn}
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
                    fontsize: "14px",
                  },
                }}
              >
                {t("addNewAssetGroup", { ns: ["assetGroups"] })}
              </Button>
            )}
          </div>
          <CustomSeparator data={breadcrumbs} />
          <Card className={classes.tableContainer}>
            <Box component="div">
              <CustomTable
                tableInfo={{
                  ...assetsTableInfo,
                  data: tableData,
                  columnVisibilityModel: selectedColumn,
                  columns: tableColumns,
                  totalCount: totalCount,
                  paginationOptions: paginationOptions,
                  sortOptions: sorting,
                  export: hasAssetGroupPermission.Export,
                }}
                handleTableChanges={handleTableChanges}
              />
            </Box>
          </Card>
        </div>
      </Container>

      <CustomDrawer
        anchor={"right"}
        open={drawerOpen}
        onClose={(_, reason) => {
          if (reason !== "backdropClick") {
            // handleCancel();
          }
        }}
      >
        <AssetGroupForm
          defaultValues={initialValue}
          handleDrawerClose={() => setDrawerOpen(false)}
          updateList={() => getAssetGroupsList(payload, advancedFilterValues)}
          assetDetails={associatedUnAssociatedAssets}
          assetType={assetType}
          assetLocation={assetLocation}
        />
      </CustomDrawer>

      {/*  Replace CustomAdvancedFilterDrawer with FilterDrawer */}
      <FilterDrawer
        open={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
      >
        <AssetGroupAdvancedFilter
          defaultValues={advancedFilterValues}
          assetOptions={[]}
          handleDrawerClose={() => setFilterDrawerOpen(false)}
          handleApplyAdvancedFilter={handleApplyAdvancedFilter}
          handleResetAdvancedFilter={handleResetAdvancedFilter}
          setAdvancedFilterValues={setAdvancedFilterValues}
        />
      </FilterDrawer>

      <DeleteConfirmationPopup
        open={deleteDialogOpen}
        dialogCancelContent={dialogDeleteContent}
        handleCancel={() => setDeleteDialogOpen(false)}
        handleClose={handleDeleteSite}
        data={selectedRow?.name}
      />
    </>
  );
};

export default AssetGroups;
