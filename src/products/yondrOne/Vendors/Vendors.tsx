import { useTranslation } from "react-i18next";
import {
  Box,
  Button,
  Card,
  Container,
  Drawer,
  IconButton,
  styled,
  Typography,
} from "@mui/material";
import { useVendorsStyles } from "./VendorsStyle";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import VendorsHandler from "./handlers/VendorsHandler";
import CustomTable from "../../../components/table/CustomTable";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import AddIcon from "@mui/icons-material/Add";
import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup";
import { palette } from "../../../theme/palette";
import VendorForm from "./components/VendorForm";
import { useNavigate } from "react-router-dom";

const Vendors: React.FC<any> = () => {
  const { t } = useTranslation(["vendors"]);
  const classes = useVendorsStyles();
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
         height: "calc(100vh - 64px - 28px)", 
    maxHeight: "calc(100vh - 64px - 28px)",
    },
  }));

  const {
    breadcrumbs,
    tableInfo,
    handleDelete,
    hasVendorPermission,
    deleteDialogOpen,
    dialogDeleteContent,
    setDeleteDialogOpen,
    selectedRow,
    handleDeleteVendor,
    drawerOpen,
    setDrawerOpen,
    handleAdd,
    initialValue,
    handleEdit,
    getVendorsList,
  } = VendorsHandler();

  const Navigate = useNavigate();
  if (!hasVendorPermission.View) {
    Navigate("/unauthorized");
  }
  tableInfo.data = tableInfo?.data.map((row: any) => ({
    ...row,
    actions: (
      <div>
        <>
          {hasVendorPermission.Edit && (
            <IconButton onClick={() => handleEdit(row)}>
              <EditIcon />
            </IconButton>
          )}
          {hasVendorPermission.Delete && (
            <IconButton
              onClick={() => {
                handleDelete(row);
              }}
            >
              <DeleteIcon />
            </IconButton>
          )}
        </>
      </div>
    ),
  }));
  tableInfo.columns = tableInfo?.columns.map((column: any) => {
    return column;
  });
  let tableColumns = [...tableInfo.columns];
  if (hasVendorPermission.Edit || hasVendorPermission.Delete) {
    tableColumns.push({
      field: "actions",
      headerName: t("actions", { ns: ["common"] }),
      headerClassName: "super-theme--header",
      minWidth: 100,
      filterable: false,
      sortable: false,
      disableColumnMenu: true,
      flex: 1,
      resizable: false,
      renderCell: (params: any) => params.value,
    });
  }

  tableInfo.columns = tableColumns;

  return (
    <>
      <Container component="div" className={classes.VendorsContainer}>
        <div
          className="site-container"
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <div className="inner-container">
            <Typography className="title">
              {t("vendors", { ns: ["vendors"] })}
            </Typography>
            {hasVendorPermission.Create && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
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
                {t("addNewVendor", { ns: ["vendors"] })}
              </Button>
            )}
          </div>
          <CustomSeparator data={breadcrumbs} />
          <Card className={classes.tableContainer}>
            <Box component="div">
              <CustomTable tableInfo={tableInfo} />
            </Box>
          </Card>
        </div>
      </Container>
      <DeleteConfirmationPopup
        open={deleteDialogOpen}
        dialogCancelContent={dialogDeleteContent}
        handleCancel={() => setDeleteDialogOpen(false)}
        handleClose={handleDeleteVendor}
        data={selectedRow?.name}
      />
      <CustomDrawer
        anchor={"right"}
        open={drawerOpen}
        onClose={(_, reason) => {
          if (reason !== "backdropClick") {
          }
        }}
      >
        <VendorForm
          handleDrawerClose={() => setDrawerOpen(false)}
          updateList={() => getVendorsList()}
          defaultValues={initialValue}
        />
      </CustomDrawer>
    </>
  );
};
export default Vendors;
