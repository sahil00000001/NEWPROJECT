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
import DeleteIcon from "@mui/icons-material/Delete";
import { useTranslation } from "react-i18next";
import { palette } from "../../../theme/palette";
import Loader from "../../../components/loader/Loader";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import CustomTable from "../../../components/table/CustomTable";
import LocationsHandler from "../handler/LocationsHandler";
import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup";
import LocationForm from "./formComponents/LocationForm";
import AddIcon from "@mui/icons-material/Add";
const Sites: React.FC = () => {
  const { t } = useTranslation(["common", "sites", "locations"]);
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
    locationsTableInfo,
    showLoader,
    breadcrumbs,
    disabled,
    deleteDialogOpen,
    selectedRow,
    dialogDeleteContent,
    initialValue,
    drawerOpen,
    roomId,
    hasLocationPermission,
    handleEdit,
    setDrawerOpen,
    getLocationsByRoomId,
    handleAdd,
    handleDeleteLocation,
    setDeleteDialogOpen,
    handleDelete,
  } = LocationsHandler({ runEffects: true });

  const tableData = React.useMemo(() => {
    return locationsTableInfo.data.map((row: any) => ({
      ...row,
      actions: (
        <div>
          {!row.className?.toLowerCase().includes("siteswithId") && (
            <>
              {hasLocationPermission.Edit && (
                <IconButton onClick={() => handleEdit(row)}>
                  <EditIcon sx={{ fontSize: "18px" }} />
                </IconButton>
              )}
              {hasLocationPermission.Delete && (
                <IconButton onClick={() => handleDelete(row)}>
                  <DeleteIcon sx={{ fontSize: "18px" }} />
                </IconButton>
              )}
            </>
          )}
        </div>
      ),
    }));
  }, [locationsTableInfo.data]);

  const tableColumns = React.useMemo(() => {
    return [
      ...locationsTableInfo.columns.map((column: any) => {
        if (column.field === "name") {
          return {
            ...column,
            renderCell: (params: any) => (
              <span style={{ color: colors.common.black }}>{params.value}</span>
            ),
          };
        }
        return column;
      }),
      ...(hasLocationPermission.Edit || hasLocationPermission.Delete
        ? [
            {
              field: "actions",
              headerName: t("actions", { ns: ["common"] }),
              headerClassName: "super-theme--header",
              width: 400,
              filterable: false,
              sortable: false,
              disableColumnMenu: true,
              flex: 2,
              renderCell: (params: any) => params.value,
            },
          ]
        : []),
    ];
  }, [locationsTableInfo.columns, t]);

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
              {t("locations", { ns: ["sites"] })}
            </Typography>
            {hasLocationPermission.Create && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                data-testId="locationAdd-btn"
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
                {t("addNewLocation", { ns: ["locations"] })}
              </Button>
            )}
          </div>
          <Box>
            <CustomSeparator data={breadcrumbs} />
            <Card sx={{ paddingTop: "15px" }}>
              <Box component="div">
                <CustomTable
                  tableInfo={{
                    ...locationsTableInfo,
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
            handleClose={handleDeleteLocation}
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
        <LocationForm
          defaultValues={initialValue}
          handleDrawerClose={() => setDrawerOpen(false)}
          updateList={() => getLocationsByRoomId(roomId)}
          roomId={roomId}
        />
      </CustomDrawer>
    </>
  );
};

export default Sites;
