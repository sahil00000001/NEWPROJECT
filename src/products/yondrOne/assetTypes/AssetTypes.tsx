import {
  Box,
  Button,
  Card,
  Container,
  Drawer,
  IconButton,
  styled,
  Typography,
  colors,
} from "@mui/material";
import CustomTable from "../../../components/table/CustomTable";
import { CircularActionButton } from "../../../components/table/components/clientTable/ClientTable";
import AssetTypesHandler from "./handlers/AssetTypesHandler";
import { useAssetTypeStyle } from "./AssetTypeStyles";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import LaunchRoundedIcon from '@mui/icons-material/LaunchRounded';
import { palette } from "../../../theme/palette";
import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup";
import AssetTypeForm from "./components/AssetTypeForm";
import EditIcon from "@mui/icons-material/Edit";
import React from "react";
import CTooltip from "../../../components/formComponents/CTooltip";
import { GridColDef } from "@mui/x-data-grid";
import AdvancedFilterAssetTypes from "./components/AssetTypeAdvancedFilter";
import { BusinessCriticalChip } from "../../../components/chips/businessCriticalChip";
import FilterDrawer from "../../../components/FilterDrawer";
import CustomTooltip from "../../../components/Tooltip/portalTooltip";
import { useNavigate } from "react-router-dom";

const AssetTypes = () => {
  const {
    dialogDeleteContent,
    drawerOpen,
    initialValue,
    hasAssetTypePermission,
    deleteDialogOpen,
    tableInfo,
    breadcrumbs,
    selectedRow,
    disciplineOptions,
    selectedColumn,
    handleEdit,
    handleAdd,
    handleCancel,
    getAssetTypesList,
    setDrawerOpen,
    handleAssetTypeDetails,
    handleDelete,
    setDeleteDialogOpen,
    handleDeleteSite,
    filterDrawerOpen,
    handleFilterDrawer,
    setFilterDrawerOpen,
    advancedFilterValues,
    handleApplyAdvancedFilter,
    handleResetAdvancedFilter,
    setAdvancedFilterValues,
  } = AssetTypesHandler();
  const { t, i18n } = useTranslation(["common", "assetTypes"]);
  const classes = useAssetTypeStyle();
  const colors = palette();
  const Navigate = useNavigate();
  if (!hasAssetTypePermission?.View) {
    Navigate("/unauthorized");
  }
  useEffect(() => {}, [i18n.language]);
  const CustomerDrawer = styled(Drawer)(() => ({
    width: "50%",
    flexShrink: 0,
    zIndex: 1300,
    "& .MuiDrawer-paper": {
      padding: "0px 0px 0px 0px",
      width: "45%",
      top: "64px",
      borderRadius: "8px",
      "@media(max-width:600px)": {
        borderRadius: "0px",
      },
         height: "calc(100vh - 64px - 28px)", 
    maxHeight: "calc(100vh - 64px - 28px)",
    },
  }));

  tableInfo.data = tableInfo?.data.map((row: any) => ({
    ...row,
    actions: (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        {hasAssetTypePermission.Edit && (
          <CircularActionButton
            icon={EditIcon}
            onClick={() => handleEdit(row)}
          />
        )}
        {hasAssetTypePermission.Delete && (
          <CircularActionButton
            icon={DeleteIcon}
            onClick={() => handleDelete(row)}
          />
        )}
      </Box>
    ),
  }));

  const updateColumns = React.useMemo(() => {
    if (!tableInfo.columns || !tableInfo.columns.length) return [];
    return tableInfo.columns.map((column: GridColDef) => {
      const updateColumns = { ...column };
      switch (column.field) {
case "assetType":
  updateColumns.renderCell = (params: any) => (
    <CustomTooltip value={params.value}>
      <div style={{ 
        display: 'flex', 
        alignItems: 'center',
        
      }}>
        <span
          style={{
            textWrap: "nowrap",
            whiteSpace: "nowrap",
            textOverflow: "ellipsis",
            overflow: "hidden",
          }}
        >
          {params?.value}
        </span>
        <IconButton 
          size="small" 
          onClick={() => handleAssetTypeDetails(params?.row?.id)}
          sx={{ 
            marginLeft: 1, 
            padding: '2px',
            flexShrink: 0
          }}
        >
          <LaunchRoundedIcon sx={{ fontSize: "14px !important", color: colors.orange.main }} />
        </IconButton>
      </div>
    </CustomTooltip>
  );
  break;
        case "businessCritical":
          updateColumns.renderCell = (params: any) =>
          React.createElement(CTooltip, {},
          React.createElement(BusinessCriticalChip, {
          value: params?.value,
          })
        );
          break;
        case "actions":
          if (hasAssetTypePermission.Edit || hasAssetTypePermission.Delete) {
            updateColumns.renderCell = (params: any) => params.value;
          } else {
            // Return null so we can later filter it out
            updateColumns.renderCell = (_params: any) => <div></div>;
          }
          break;
        default:
          break;
      }
      return updateColumns;
    });
  }, [
    tableInfo.columns,
    hasAssetTypePermission.Edit,
    hasAssetTypePermission.Delete,
    i18n.language,
    t,
    handleAssetTypeDetails,
  ]);
  tableInfo.columns = updateColumns;

  return (
    <>
      <Container component="div" className={classes.assetTypesContainer}>
        <div className="site-container">
          <div className="inner-container">
            <Typography className="title">
              {t("assetTypes", { ns: ["assetTypes"] })}
            </Typography>
            {hasAssetTypePermission.Create && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleAdd}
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
                {t("addNewAssetTypeDate", { ns: ["assetTypes"] })}
              </Button>
            )}
          </div>
          <CustomSeparator data={breadcrumbs} />
          <Card className={classes.tableContainer}>
            <Box component="div">
              <CustomTable
                tableInfo={{
                  ...tableInfo,
                  columnVisibilityModel: selectedColumn,
                  export: hasAssetTypePermission.Export,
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
        data={selectedRow?.assetType}
      />
      <CustomerDrawer
        anchor={"right"}
        open={drawerOpen}
        onClose={(_, reason) => {
          if (reason !== "backdropClick") {
          }
        }}
      >
        <AssetTypeForm
          defaultValues={initialValue}
          disciplines={disciplineOptions}
          handleDrawerClose={() => setDrawerOpen(false)}
          handleCancelNew={handleCancel}
          updateList={() => getAssetTypesList(advancedFilterValues)}
        />
      </CustomerDrawer>

   
      <FilterDrawer
        open={filterDrawerOpen}
        onClose={handleFilterDrawer}
      >
        <AdvancedFilterAssetTypes
          assetOptions={[]}
          assetTypeDisciplineOptions={disciplineOptions}
          defaultValues={advancedFilterValues}
          handleDrawerClose={() => setFilterDrawerOpen(false)}
          handleApplyAdvancedFilter={handleApplyAdvancedFilter}
          handleResetAdvancedFilter={handleResetAdvancedFilter}
          setAdvancedFilterValues={setAdvancedFilterValues}
        />
      </FilterDrawer>
    </>
  );
};
export default AssetTypes;