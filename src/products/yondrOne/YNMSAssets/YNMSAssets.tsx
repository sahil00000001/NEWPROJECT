import React from "react";
import {
  Box,
  Card,
  Container,
  Typography,
  Drawer,
  Button,
  Chip,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import { styled } from "@mui/system";
import EditIcon from "@mui/icons-material/Edit";
import { useTranslation } from "react-i18next";
import { ADVANCED_FILTER, TestId } from "./constants/YNMSAssetsConstants";
import "./YNMSAssets.scss";
import "../../../index.css";
import AssetRegisterHandler from "./handlers/YNMSAssetsHandler";
import CustomTable from "../../../components/table/CustomTable";
import { CircularActionButton } from "../../../components/table/components/clientTable/ClientTable";
import { chips, palette } from "../../../theme/palette";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import AssetForm from "./components/YNMSAssetsForm";
import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup";
import ErrorBoundary from "../../../components/utils/ErrorBoundary";
import { ACTIVE } from "./constants/YNMSAssetsConstants";
import AdvancedFilters from "./components/AdvancedFilters";
import FilterDrawer from "../../../components/FilterDrawer";
import CustomTooltip from "../../../components/Tooltip/portalTooltip";
import { useNavigate } from "react-router-dom";

const Assets: React.FC = () => {
  const { t } = useTranslation(["common", "assetregister", "ynms"]);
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
    disabled,
    breadcrumbs,
    assetsTableInfo,
    confirmationOpen,
    drawerOpen,
    initialRow,
    selectedRow,
    assetOptions,
    totalCount,
    payload,
    dialogContent,
    paginationOptions,
    sorting,
    hasAssetsPermission,
    filterDrawerOpen,
    advancedFilterValues,
    handleDelete,
    handleTableChanges,
    handleEdit,
    handleAdd,
    setDrawerOpen,
    getAssetsList,
    handleDialogCancel,
    handleAssetDelete,
    setFilterDrawerOpen,
    handleApplyAdvancedFilter,
    handleResetAdvancedFilter,
    setAdvancedFilterValues,
  } = AssetRegisterHandler({ runEffects: true });
  const Navigate = useNavigate();
  if (!hasAssetsPermission.View) {
    Navigate("/unauthorized");
  }
  const tableData = React.useMemo(() => {
    return assetsTableInfo?.data?.map((row: any) => ({
      ...row,
      actions: (
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          {hasAssetsPermission.Edit && (
            <CircularActionButton
              icon={EditIcon}
              onClick={() => handleEdit(row)}
            />
          )}
          {hasAssetsPermission.Delete && (
            <CircularActionButton
              icon={DeleteIcon}
              onClick={() => handleDelete(row)}
            />
          )}
        </Box>
      ),
    }));
  }, [
    assetsTableInfo.data,
    hasAssetsPermission.Edit,
    hasAssetsPermission.Delete,
    handleEdit,
    handleDelete,
  ]);

  // Remove the SKU column from tableColumns array

  const tableColumns = React.useMemo(
    () => [
      {
        field: "assetName",
        headerName: t("assetName", { ns: ["assetregister"] }),
        headerClassName: "super-theme--header",
        sortable: true,
        filterable: true,
        disableColumnMenu: false,
        width: 250,
        resizable: true,
        renderCell: (params: any) => (
          <CustomTooltip value={params?.value}>
            <Typography
              sx={{
                textWrap: "nowrap",
                whiteSpace: "nowrap",
                textOverflow: "ellipsis",
                overflow: "hidden",
              }}
            >
              {params?.value}
            </Typography>
          </CustomTooltip>
        ),
      },
      {
        field: "description",
        headerName: t("description", { ns: ["assetregister"] }),
        headerClassName: "super-theme--header",
        width: 300,
        sortable: true,
        filterable: true,
        disableColumnMenu: false,
        renderCell: (params: any) => (
          <CustomTooltip value={params?.value}>
            <Typography
              sx={{
                textWrap: "nowrap",
                whiteSpace: "nowrap",
                textOverflow: "ellipsis",
                overflow: "hidden",
              }}
            >
              {params?.value || ""}
            </Typography>
          </CustomTooltip>
        ),
      },
      {
        field: "siteAssetAlias",
        headerName: t("siteAssetAlias", { ns: ["assetregister"] }),
        headerClassName: "super-theme--header",
        width: 200,
        sortable: true,
        filterable: true,
        disableColumnMenu: false,
        renderCell: (params: any) => (
          <CustomTooltip value={params?.value}>
            <Typography
              sx={{
                textWrap: "nowrap",
                whiteSpace: "nowrap",
                textOverflow: "ellipsis",
                overflow: "hidden",
              }}
            >
              {params?.value || ""}
            </Typography>
          </CustomTooltip>
        ),
      },
      {
        field: "clientAssetAlias",
        headerName: t("clientAssetAlias", { ns: ["assetregister"] }),
        headerClassName: "super-theme--header",
        width: 200,
        sortable: true,
        filterable: true,
        disableColumnMenu: false,
        renderCell: (params: any) => (
          <CustomTooltip value={params?.value}>
            <Typography
              sx={{
                textWrap: "nowrap",
                whiteSpace: "nowrap",
                textOverflow: "ellipsis",
                overflow: "hidden",
              }}
            >
              {params?.value || ""}
            </Typography>
          </CustomTooltip>
        ),
      },
      {
        field: "assetType",
        headerName: t("assetType", { ns: ["assetregister"] }),
        headerClassName: "super-theme--header",
        width: 200,
        sortable: true,
        filterable: true,
        disableColumnMenu: false,
        renderCell: (params: any) => (
          <CustomTooltip value={params?.value}>
            <Typography
              sx={{
                textWrap: "nowrap",
                whiteSpace: "nowrap",
                textOverflow: "ellipsis",
                overflow: "hidden",
              }}
            >
              {params?.value}
            </Typography>
          </CustomTooltip>
        ),
      },
      {
        field: "comments",
        headerName: t("Comments", { ns: ["assetregister"] }),
        headerClassName: "super-theme--header",
        width: 250,
        sortable: true,
        filterable: true,
        disableColumnMenu: false,
        renderCell: (params: any) => (
          <CustomTooltip value={params?.value}>
            <Typography
              sx={{
                textWrap: "nowrap",
                whiteSpace: "nowrap",
                textOverflow: "ellipsis",
                overflow: "hidden",
              }}
            >
              {params?.value || ""}
            </Typography>
          </CustomTooltip>
        ),
      },
      {
        field: "status",
        headerName: t("status", { ns: ["assetregister"] }),
        headerClassName: "super-theme--header",
        width: 140,
        sortable: true,
        filterable: true,
        disableColumnMenu: false,
        renderCell: (params: any) => (
          <CustomTooltip
            value={t(`${params?.value === ACTIVE ? "Active" : "Inactive"}`, {
              ns: ["assetregister"],
            })}
            isText={false}
          >
            <Chip
              label={t(`${params?.value === ACTIVE ? "Active" : "Inactive"}`, {
                ns: ["assetregister"],
              })}
              sx={{
                backgroundColor:
                  params?.value === ACTIVE ? chips.successBg : chips.errorBg,
                color:
                  params?.value === ACTIVE
                    ? chips.successText
                    : chips.errorText,
                "& .MuiChip-label": {
                  color:
                    params?.value === ACTIVE
                      ? chips.successText
                      : chips.errorText,
                },
              }}
            />
          </CustomTooltip>
        ),
      },
      ...(hasAssetsPermission.Edit || hasAssetsPermission.Delete
        ? [
            {
              field: "actions",
              headerName: t("actions", { ns: ["common"] }),
              headerClassName: "super-theme--header",
              flex: 1,
              minWidth: 120,
              filterable: false,
              sortable: false,
              disableColumnMenu: true,
              resizable: false,
              renderCell: (params: any) => params.value,
            },
          ]
        : []),
    ],
    [t, hasAssetsPermission.Edit, hasAssetsPermission.Delete]
  );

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
              YNMS Assets
            </Typography>
            {hasAssetsPermission.Create && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleAdd(true)}
                data-testId={TestId.AddNewAsset}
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
                {t("addNewAsset", { ns: ["ynms"] })}
              </Button>
            )}
          </div>

          <CustomSeparator data={breadcrumbs} />
          <Card className="table-container">
            <Box component="div">
              <ErrorBoundary>
                <CustomTable
                  tableInfo={{
                    ...assetsTableInfo,
                    // ✅ FIXED: Don't override columnVisibilityModel
                    // It's already in assetsTableInfo from the handler
                    data: tableData,
                    columns: tableColumns,
                    totalCount: totalCount,
                    paginationOptions: paginationOptions,
                    sortOptions: sorting,
                    export: hasAssetsPermission.Export,
                    exportEndpoint: "ynms-asset/export-to-excel",
                    exportName: "YnmsAssets",
                    disableExport: tableData.length === 0 ? 0 : 1,
                    disableColumnMenu: true,
                    exportPayload: {
                      ...payload,
                      advancedFilterDto: { ...advancedFilterValues },
                    },
                  }}
                  handleTableChanges={handleTableChanges}
                />
              </ErrorBoundary>
            </Box>
          </Card>
        </div>
      </Container>
      <CustomDrawer
        anchor={"right"}
        open={drawerOpen}
        onClose={(reason) => {
          if (reason !== "backdropClick") {
            return;
          }
          handleAdd(false);
        }}
      >
        <ErrorBoundary>
          <AssetForm
            rowId={initialRow}
            assetOptions={assetOptions}
            handleDrawerClose={() => setDrawerOpen(false)}
            updateList={() => getAssetsList(payload, ADVANCED_FILTER)}
          />
        </ErrorBoundary>
      </CustomDrawer>

      <FilterDrawer
        open={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
      >
        <AdvancedFilters
          defaultValues={advancedFilterValues}
          handleDrawerClose={() => setFilterDrawerOpen(false)}
          handleApplyAdvancedFilter={handleApplyAdvancedFilter}
          handleResetAdvancedFilter={handleResetAdvancedFilter}
          setAdvancedFilterValues={setAdvancedFilterValues}
        />
      </FilterDrawer>

      <DeleteConfirmationPopup
        open={confirmationOpen}
        dialogCancelContent={dialogContent}
        handleCancel={handleDialogCancel}
        handleClose={handleAssetDelete}
        data={selectedRow.assetName}
        disabled={disabled}
      />
    </>
  );
};

export default Assets;
