import React from "react";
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
import EditIcon from "@mui/icons-material/Edit";
import LaunchRoundedIcon from '@mui/icons-material/LaunchRounded';
import DeleteIcon from "@mui/icons-material/Delete";
import { useTranslation } from "react-i18next";
import { TestId } from "../constants/SitesConstants";
import { palette } from "../../../theme/palette";
import Loader from "../../../components/loader/Loader";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import CustomTable from "../../../components/table/CustomTable";
import { CircularActionButton } from "../../../components/table/components/clientTable/ClientTable";
import BuildingsHandler from "../handler/BuildingsHandler";
import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup";
import AddIcon from "@mui/icons-material/Add";
import BuildingForm from "./formComponents/BuildingForm";
import CustomTooltip from "../../../components/Tooltip/portalTooltip";
const Sites: React.FC = () => {
  const { t } = useTranslation(["common", "sites"]);
  const colors = palette();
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
      maxHeight: "calc(100vh - 64px - 28px)",
    },
  }));
  const {
    buildingsTableInfo,
    showLoader,
    breadcrumbs,
    selectedRow,
    dialogDeleteContent,
    deleteDialogOpen,
    disabled,
    siteId,
    siteIdParam,
    initialValue,
    drawerOpen,
    hasReadFloorPermission,
    hasBuildingPermission,
    siteName,
    handleDelete,
    setDeleteDialogOpen,
    handleDeleteBuilding,
    handleAdd,
    setDrawerOpen,
    getBuildingsBySitename,
    handleEdit,
    handleBuildingClick,
  } = BuildingsHandler({ runEffects: true });
  const tableData = React.useMemo(() => {
    return buildingsTableInfo.data.map((row: any) => ({
      ...row,
      actions: (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          {!row.className?.toLowerCase().includes("siteswithId") && (
            <>
              {hasBuildingPermission.Edit && (
                <CircularActionButton
                  icon={EditIcon}
                  onClick={() => handleEdit(row)}
                />
              )}
              {hasBuildingPermission.Delete && (
                <CircularActionButton
                  icon={DeleteIcon}
                  onClick={() => handleDelete(row)}
                />
              )}
            </>
          )}
        </Box>
      ),
    }));
  }, [buildingsTableInfo.data, hasBuildingPermission.Edit, hasBuildingPermission.Delete, handleEdit, handleDelete]);

 //updated version:
const tableColumns = React.useMemo(() => {
  return [
    ...buildingsTableInfo.columns.map((column: any) => {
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
              {hasReadFloorPermission && params?.row?.buildingId && params?.row?.name && (
                <IconButton 
                  size="small" 
                  onClick={() => handleBuildingClick(params.row.buildingId, params.row.name)}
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
    ...(hasBuildingPermission.Edit || hasBuildingPermission.Delete
      ? [
          {
            field: "actions",
            headerName: t("actions", { ns: ["common"] }),
            headerClassName: "super-theme--header",
            minWidth: 100,
            filterable: false,
            sortable: false,
            disableColumnMenu: true,
            flex: 2,
            renderCell: (params: any) => params.value,
          },
        ]
      : []),
  ];
}, [buildingsTableInfo.columns, t, colors.orange.main, hasReadFloorPermission, hasBuildingPermission.Edit, hasBuildingPermission.Delete]);
  return (
    <>
      {showLoader && <Loader />}
      <Container
        component="div"
        sx={{
          backgroundColor: "#f5f5f5",
          height: "100vh",
          minWidth: "100%",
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
              {t("buildings", { ns: ["sites"] })}
            </Typography>
            {hasBuildingPermission.Create && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                data-testId={TestId.addbuildingbtn}
                onClick={() => handleAdd(true)}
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
                {t("addNewBuilding", { ns: ["buildings"] })}
              </Button>
            )}
          </div>
          <Box>
            <CustomSeparator data={breadcrumbs} />
            <Card sx={{ paddingTop: "15px" }}>
              <Box component="div">
                <CustomTable
                  tableInfo={{
                    ...buildingsTableInfo,
                    data: tableData,
                    columns: tableColumns,
                  }}
                />
              </Box>
            </Card>
          </Box>
          <DeleteConfirmationPopup
            open={deleteDialogOpen}
            disabled={disabled}
            dialogCancelContent={dialogDeleteContent}
            handleCancel={() => setDeleteDialogOpen(false)}
            handleClose={handleDeleteBuilding}
            data={selectedRow?.name}
          />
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
        <BuildingForm
          defaultValues={initialValue}
          handleDrawerClose={() => setDrawerOpen(false)}
          updateList={() => getBuildingsBySitename(siteIdParam)}
          siteId={siteId}
          siteName={siteName}
        />
      </CustomDrawer>
    </>
  );
};

export default Sites;
