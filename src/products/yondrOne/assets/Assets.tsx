import React, { useEffect, useState } from "react";
import {
  Box,
  Card,
  Container,
  Typography,
  Drawer,
  Button,
  IconButton,
  Chip,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import LaunchRoundedIcon from "@mui/icons-material/LaunchRounded";
import DeleteIcon from "@mui/icons-material/Delete";
import { styled } from "@mui/system";
import EditIcon from "@mui/icons-material/Edit";
import { useTranslation } from "react-i18next";
import { ADVANCED_FILTER, TestId } from "./constants/AssetsConstants";
import "./Assets.scss";
import "../../../index.css";
import AssetRegisterHandler from "./handlers/AssetsHandler";
import CustomTable from "../../../components/table/CustomTable";
import { CircularActionButton } from "../../../components/table/components/clientTable/ClientTable";
import { chips, palette } from "../../../theme/palette";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import AssetForm from "./components/AssetForm";
import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup";
import ErrorBoundary from "../../../components/utils/ErrorBoundary";
import { ACTIVE } from "./constants/AssetsConstants";
import { useSelector } from "react-redux";
import { RootState } from "../../../store/Store";
import AdvancedFilters from "./components/AdvancedFilters";
import FilterDrawer from "../../../components/FilterDrawer"; // ADDED: Import FilterDrawer
import ViewLifeCycleGraph from "./components/ViewLifeCycleGraph";
import { BusinessCriticalChip } from "../../../components/chips/businessCriticalChip";
import { StatutoryChip } from "../../../components/chips/StatutoryChip";
import CustomTooltip from "../../../components/Tooltip/portalTooltip";
import { useNavigate } from "react-router-dom";

const Assets: React.FC = () => {
  const { t } = useTranslation(["common", "assetregister"]);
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

  // REMOVED: CustomAdvancedFilterDrawer - no longer needed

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
    location,
    paginationOptions,
    sorting,
    hasAssetsPermission,
    selectedColumn,
    parentAsset,
    filterDrawerOpen,
    advancedFilterValues,
    openView,
    chartOption,
    validationWarnings,
    handleDelete,
    handleTableChanges,
    handleEdit,
    handleAdd,
    setDrawerOpen,
    getAssetsList,
    handleDialogCancel,
    handleAssetDelete,
    handleAssetDetails,
    //handleFilterDrawer,
    setFilterDrawerOpen,
    handleApplyAdvancedFilter,
    handleResetAdvancedFilter,
    setAdvancedFilterValues,
    handleCloseModal,
  } = AssetRegisterHandler({ runEffects: true });
  
  const Navigate = useNavigate();

  if (!hasAssetsPermission.View) {
    Navigate("/unauthorized");
  }
  const [currentColumns, setCurrentColumns] = useState<any[]>([]);
  const [currentCurrencySymbol, setCurrentCurrencySymbol] =
    useState<string>("");

  const currencySymbol = useSelector(
    (store: RootState) => store.appState.currencySymbol
  );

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

  const tableColumns = React.useMemo(
    () => [
      // In your tableColumns useMemo, replace the assetName field with this:
      {
        field: "assetName",
        headerName: t("assetName", { ns: ["assetregister"] }),
        headerClassName: "super-theme--header",
        sortable: true,
        filterable: true,
        disableColumnMenu: false,
        width: 300,
        resizable: true,
        renderCell: (params: any) => (
          <CustomTooltip value={params?.value}>
            <div style={{ display: "flex", alignItems: "center" }}>
              <Typography
                className=""
                sx={{
                  textWrap: "nowrap",
                  whiteSpace: "nowrap",
                  textOverflow: "ellipsis",
                  overflow: "hidden",
                }}
              >
                {params?.value}
              </Typography>
              {params?.row?.assetId && (
                <IconButton
                  size="small"
                  onClick={() => handleAssetDetails(params.row.assetId)}
                  sx={{ marginLeft: 1, padding: "2px" }}
                >
                  <LaunchRoundedIcon
                    sx={{
                      fontSize: "14px !important",
                      color: colors.orange.main,
                    }}
                  />
                </IconButton>
              )}
            </div>
          </CustomTooltip>
        ),
      },
      {
        field: "description",
        headerName: t("description", { ns: ["assetregister"] }),
        headerClassName: "super-theme--header",

        sortable: true,
        filterable: true,
        disableColumnMenu: false,
        width: 300,
        resizable: true,
      },
      {
        field: "category",
        headerName: t("category", { ns: ["assetregister"] }),
        headerClassName: "super-theme--header",

        sortable: true,
        width: 200,
        filterable: true,
        disableColumnMenu: false,
      },
      {
        field: "businessCritical",
        headerName: t("businessCritical", { ns: ["assetregister"] }),
        headerClassName: "super-theme--header",
        width: 150,
        sortable: true,
        filterable: true,
        disableColumnMenu: false,
        renderCell: (params: any) =>
          React.createElement(BusinessCriticalChip, {
            value: params.row.businessCritical,
          }),
      },
      {
        field: "statutoryCompliance",
        headerName: t("statutoryCompliance", { ns: ["assetregister"] }),
        headerClassName: "super-theme--header",

        width: 150,
        sortable: true,
        filterable: true,
        disableColumnMenu: false,
        renderCell: (params: any) =>
          React.createElement(StatutoryChip, { value: params.row.statutoryCompliance }),
      },
      {
        field: "parentAsset",
        headerName: t("parentAsset", { ns: ["assetregister"] }),
        headerClassName: "super-theme--header",

        sortable: true,
        filterable: true,
        disableColumnMenu: false,
        width: 200,
        resizable: true,
        renderCell: (params: any) => (
          <CustomTooltip value={params.value}>
            <Typography
              className="cursor-pointer color-orange"
              sx={{
                textWrap: "nowrap",
                whiteSpace: "nowrap",
                textOverflow: "ellipsis",
                overflow: "hidden",
              }}
              onClick={() => handleAssetDetails(params.row.parentAssetId)}
            >
              {params.value}
            </Typography>
          </CustomTooltip>
        ),
      },
      ...assetsTableInfo?.columns,
      {
        field: "isClientAsset",
        headerName: t("ClientAsset", { ns: ["assetregister"] }),
        headerClassName: "super-theme--header",

        sortable: true,
        filterable: true,
        disableColumnMenu: false,
        width: 160,
        renderCell: (params: any) => (
          <CustomTooltip
            value={
              params.value
                ? t("yes", { ns: ["assetregister"] })
                : t("no", { ns: ["assetregister"] })
            }
            children={
              params.value
                ? t("yes", { ns: ["assetregister"] })
                : t("no", { ns: ["assetregister"] })
            }
          />
        ),
      },
      {
        field: "qRCode",
        headerName: t("qRCode", { ns: ["assetregister"] }),
        headerClassName: "super-theme--header",

        sortable: true,
        filterable: true,
        disableColumnMenu: false,
        width: 160,
        renderCell: (params: any) => (
          <CustomTooltip
            value={
              params.value
                ? t("yes", { ns: ["assetregister"] })
                : t("no", { ns: ["assetregister"] })
            }
            children={
              params.value
                ? t("yes", { ns: ["assetregister"] })
                : t("no", { ns: ["assetregister"] })
            }
          />
        ),
      },
      {
        field: "hasRefrigerant",
        headerName: t("hasRefrigerant", { ns: ["assetregister"] }),
        headerClassName: "super-theme--header",
        sortable: true,
        filterable: true,
        disableColumnMenu: false,
        width: 160,
        renderCell: (params: any) => (
          <CustomTooltip
            value={
              params.value
                ? t("yes", { ns: ["assetregister"] })
                : t("no", { ns: ["assetregister"] })
            }
            children={
              params.value
                ? t("yes", { ns: ["assetregister"] })
                : t("no", { ns: ["assetregister"] })
            }
          />
        ),
      },
      ...(hasAssetsPermission.Edit || hasAssetsPermission.Delete
        ? [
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
                  value={t(
                    `${params?.value === ACTIVE ? "Active" : "Inactive"}`,
                    { ns: ["assetregister"] }
                  )}
                  isText={false}
                >
                  <Chip
                    label={t(
                      `${params?.value === ACTIVE ? "Active" : "Inactive"}`,
                      { ns: ["assetregister"] }
                    )}
                    sx={{
                      backgroundColor:
                        params?.value === ACTIVE
                          ? chips.successBg
                          : chips.errorBg,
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
            {
              field: "actions",
              headerName: t("actions", { ns: ["common"] }),
              headerClassName: "super-theme--header",
              flex: 2,
              minHeight: 160,
              minWidth: 200,
              filterable: true,
              sortable: false,
              disableColumnMenu: true,
              resizable: false,
              renderCell: (params: any) => params.value,
            },
          ]
        : [
            {
              field: "status",
              headerName: t("status", { ns: ["assetregister"] }),
              headerClassName: "super-theme--header",
              flex: 2,
              width: 140,
              sortable: true,
              filterable: true,
              disableColumnMenu: false,
              renderCell: (params: any) => (
                <CustomTooltip value={params?.value} children={params?.value} />
              ),
            },
          ]),
    ],
    [
      assetsTableInfo.columns,
      t,
      colors.orange.main,
      hasAssetsPermission.Edit,
      hasAssetsPermission.Delete,
      currentColumns,
    ]
  );

  useEffect(() => {
    if (assetsTableInfo?.columns) {
      const columns = assetsTableInfo?.columns
        ?.filter(
          (column: any) =>
            column.field !== "annualisedFailureRate" &&
            column.field !== "sku" &&
            column.field !== "refrigerantQtyKg" &&
            column.field !== "siteLocationAlias" &&
            column.field !== "clientLocationAlias"
        )
        .map((column: any) => {
          if (!column.renderCell) {
            if (column.field === "assetPurchasePrice") {
              return {
                ...column,
                headerName: `${t("assetPurchasePrice", {
                  ns: ["assetregister"],
                })} (${currentCurrencySymbol ?? ""})`,
              };
            }
          }
          return column;
        });
      setCurrentColumns(columns);
    }
  }, [currentCurrencySymbol, assetsTableInfo.columns]);

  useEffect(() => {
    setCurrentCurrencySymbol(currencySymbol);
  }, [currencySymbol]);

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
        <div style={{ height: "100%" }} className="site-container">
          <div className="inner-container">
            <Typography
              className="title"
              sx={{
                color: colors.common.main,
              }}
            >
              {t("Assets", { ns: ["assetregister"] })}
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
                {t("AddNewAsset", { ns: ["assetregister"] })}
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
                    columnVisibilityModel: selectedColumn,
                    data: tableData,
                    columns: tableColumns,
                    totalCount: totalCount,
                    paginationOptions: paginationOptions,
                    sortOptions: sorting,
                    export: hasAssetsPermission.Export,
                    exportEndpoint: "asset/export-to-excel",
                    exportName: t("Assets", { ns: ["assetregister"] }),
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
            location={location}
            parentAsset={parentAsset}
          />
        </ErrorBoundary>
      </CustomDrawer>

      {/* CHANGED: Replace CustomAdvancedFilterDrawer with FilterDrawer */}
      <FilterDrawer
        open={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
      >
        <AdvancedFilters
          defaultValues={advancedFilterValues}
          assetOptions={assetOptions}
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
      <ViewLifeCycleGraph
        selectedRow={selectedRow}
        openView={openView}
        handleClose={handleCloseModal}
        chartOption={chartOption}
        validationWarnings={validationWarnings}
      />
    </>
  );
};

export default Assets;
