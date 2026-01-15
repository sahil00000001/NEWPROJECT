import React, { useMemo } from "react";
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
import { palette } from "../../../theme/palette";
import Loader from "../../../components/loader/Loader";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import CustomTable from "../../../components/table/CustomTable";
import { CircularActionButton } from "../../../components/table/components/clientTable/ClientTable";
import FloorsHandler from "../handler/FloorsHandler";
import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup";
import AddIcon from "@mui/icons-material/Add";
import FloorForm from "./formComponents/FloorForm";
import CustomTooltip from "../../../components/Tooltip/portalTooltip";

const Floors: React.FC = () => {
  const { t } = useTranslation(["common", "sites", "floors"]);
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
    floorsTableInfo,
    showLoader,
    breadcrumbs,
    buildingId,
    initialValue,
    drawerOpen,
    dialogDeleteContent,
    disabled,
    deleteDialogOpen,
    selectedRow,
    items,
    hasReadRoomPermission,
    hasFloorPermission,
    handleFloorClick,
    handleDelete,
    handleDeleteFloor,
    setDeleteDialogOpen,
    handleAdd,
    setDrawerOpen,
    getFloorsByBuildingId,
    handleEdit,
  } = FloorsHandler({ runEffects: true });
  const tableData = useMemo(() => {
    return items.map((row: any) => ({
      ...row,
      actions: (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          {!row.className?.toLowerCase().includes("siteswithId") && (
            <>
              {hasFloorPermission.Edit && (
                <CircularActionButton
                  icon={EditIcon}
                  onClick={() => handleEdit(row)}
                />
              )}
              {hasFloorPermission.Delete && (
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
  }, [items, hasFloorPermission.Edit, hasFloorPermission.Delete, handleEdit, handleDelete]);

// updated version:
const tableColumns = useMemo(() => {
  return [
    ...floorsTableInfo.columns.map((column: any) => {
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
              {hasReadRoomPermission && params?.row?.floorId && params?.row?.name && (
                <IconButton 
                  size="small" 
                  onClick={() => handleFloorClick(params.row.floorId, params.row.name)}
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
    ...(hasFloorPermission.Edit || hasFloorPermission.Delete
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
}, [
  floorsTableInfo.columns,
  colors.orange.main,
  hasReadRoomPermission,
  hasFloorPermission.Edit,
  hasFloorPermission.Delete,
  t,
]);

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
              {t("floors", { ns: ["sites"] })}
            </Typography>
            {hasFloorPermission.Create && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleAdd(true)}
                data-testId="floorAdd-btn"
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
                {t("addNewFloor", { ns: ["floors"] })}
              </Button>
            )}
          </div>
          <Box>
            <CustomSeparator data={breadcrumbs} />
            <Card sx={{ paddingTop: "15px" }}>
              <Box component="div">
                <CustomTable
                  tableInfo={{
                    ...floorsTableInfo,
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
            handleClose={handleDeleteFloor}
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
        <FloorForm
          defaultValues={initialValue}
          handleDrawerClose={() => setDrawerOpen(false)}
          updateList={() => getFloorsByBuildingId(buildingId)}
          buildingId={buildingId}
        />
      </CustomDrawer>
    </>
  );
};

export default Floors;
