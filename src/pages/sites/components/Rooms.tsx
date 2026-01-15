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
import { palette } from "../../../theme/palette";
import Loader from "../../../components/loader/Loader";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import CustomTable from "../../../components/table/CustomTable";
import { CircularActionButton } from "../../../components/table/components/clientTable/ClientTable";
import RoomsHandler from "../handler/RoomsHandler";
import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup";
import AddIcon from "@mui/icons-material/Add";
import RoomForm from "./formComponents/RoomForm";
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
    roomsTableInfo,
    showLoader,
    breadcrumbs,
    floorId,
    initialValue,
    drawerOpen,
    dialogDeleteContent,
    disabled,
    deleteDialogOpen,
    selectedRow,
    hasReadLocationPermission,
    hasRoomPermission,
    handleEdit,
    handleRoomClick,
    handleDelete,
    handleDeleteRoom,
    setDeleteDialogOpen,
    handleAdd,
    setDrawerOpen,
    getRoomsByFloorId,
  } = RoomsHandler({ runEffects: true });

  const tableData = React.useMemo(() => {
    return roomsTableInfo.data.map((row: any) => ({
      ...row,
      actions: (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          {!row.className?.toLowerCase().includes("siteswithId") && (
            <>
              {hasRoomPermission.Edit && (
                <CircularActionButton
                  icon={EditIcon}
                  onClick={() => handleEdit(row)}
                />
              )}
              {hasRoomPermission.Delete && (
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
  }, [roomsTableInfo.data]);
//  updated version:
const tableColumns = React.useMemo(() => {
  return [
    ...roomsTableInfo.columns.map((column: any) => {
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
              {hasReadLocationPermission && params?.row?.roomId && params?.row?.name && (
                <IconButton 
                  size="small" 
                  onClick={() => handleRoomClick(params.row.roomId, params.row.name)}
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
    ...(hasRoomPermission.Edit || hasRoomPermission.Delete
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
  roomsTableInfo.columns,
  colors.orange.main,
  hasReadLocationPermission,
  hasRoomPermission.Edit,
  hasRoomPermission.Delete,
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
              {t("rooms", { ns: ["sites"] })}
            </Typography>
            {hasRoomPermission.Create && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                data-testId="addRoom-btn"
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
                {t("addNewRoom", { ns: ["rooms"] })}
              </Button>
            )}
          </div>
          <Box>
            <CustomSeparator data={breadcrumbs} />
            <Card sx={{ paddingTop: "15px" }}>
              <Box component="div">
                <CustomTable
                  tableInfo={{
                    ...roomsTableInfo,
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
            handleClose={handleDeleteRoom}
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
        <RoomForm
          defaultValues={initialValue}
          handleDrawerClose={() => setDrawerOpen(false)}
          updateList={() => getRoomsByFloorId(floorId)}
          floorId={floorId}
        />
      </CustomDrawer>
    </>
  );
};

export default Sites;
