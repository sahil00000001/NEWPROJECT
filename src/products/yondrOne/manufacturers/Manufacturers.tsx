import { useTranslation } from "react-i18next";
import { palette } from "../../../theme/palette";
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
import { useManufacturerStyles } from "./ManufacturersStyles";
import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import ManufacturersForm from "./components/ManufacturersForm";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import ManufacturerHandler from "./handlers/ManufacturerHandler";
import { TestId } from "./constants/FormConstants";
import { useNavigate } from "react-router-dom";

const Manufacturers: React.FC<any> = () => {
  const { t } = useTranslation(["manufacturers", "common"]);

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
    tableInfo,
    dialogDeleteContent,
    selectedRow,
    deleteDialogOpen,
    initialValue,
    drawerOpen,
    breadcrumbs,
    hasManufacturersPermission,
    handleDelete,
    setDeleteDialogOpen,
    handleDeleteSite,
    handleAdd,
    handleEdit,
    getManufacturerList,
    setDrawerOpen,
  } = ManufacturerHandler();
  const classes = useManufacturerStyles();
  const Navigate = useNavigate();
    if (!hasManufacturersPermission.View) {
      Navigate("/unauthorized");
    }
  tableInfo.data = tableInfo?.data.map((row: any) => ({
    ...row,
    actions: (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        {hasManufacturersPermission.Edit && (
          <CircularActionButton
            icon={EditIcon}
            onClick={() => handleEdit(row)}
          />
        )}
        {hasManufacturersPermission.Delete && (
          <CircularActionButton
            icon={DeleteIcon}
            onClick={() => handleDelete(row)}
          />
        )}
      </Box>
    ),
  }));

  tableInfo.columns = [
    ...tableInfo.columns,
    ...(hasManufacturersPermission.Edit || hasManufacturersPermission.Delete
      ? [
          {
            field: "actions",
            headerName: t("actions", { ns: ["common"] }),
            headerClassName: "super-theme--header",

            filterable: false,
            flex : 1 ,
            sortable: false,
            disableColumnMenu: true,

            resizable: false,
            renderCell: (params: any) => params.value,
          },
        ]
      : []),
  ];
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
              {t("Manufacturers", { ns: ["manufacturers"] })}
            </Typography>
            {hasManufacturersPermission.Create && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                data-testId={TestId.addNewManufacturer}
                onClick={() => handleAdd(true)}
                sx={{
                  borderRadius: "10px",
                  color: colors.common.white,
                  backgroundColor: colors.orange.main,
                  "&:hover": {
                    backgroundColor: colors.orange.main,
                  },
                  "@media (max-width: 600px)": {
                    fontSize: "12px",
                    padding: "5px 10px",
                  },
                  textTransform: "capitalize",
                }}
              >
                {t("addNewManufacturer", { ns: ["manufacturers"] })}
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
        handleClose={handleDeleteSite}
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
        <ManufacturersForm
          defaultValues={initialValue}
          handleDrawerClose={() => setDrawerOpen(false)}
          updateList={() => getManufacturerList()}
        />
      </CustomDrawer>
    </>
  );
};

export default Manufacturers;
