import { useTranslation } from "react-i18next";
import {
  Box,
  Button,
  Card,
  Container,
  Drawer,
  Typography,
  styled,
} from "@mui/material";
import CustomTable from "../../components/table/CustomTable";
import { CircularActionButton } from "../../components/table/components/clientTable/ClientTable";
import { TestId } from "./constants/FormConstants";
import { useRolesStyles } from "./RolesStyles";
import DeleteConfirmationPopup from "../../components/popup/DeleteConfirmationPopup";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import CustomSeparator from "../../components/BreadCrumbs/Breadcrumbs";
import RolesForm from "./components/RolesForm";
import RolesHandler from "./handlers/RolesHandler";
import "./components/Roles.scss";
import { palette } from "../../theme/palette";
import { useThemeContext } from "../../theme/ThemeProvider";
import { useNavigate } from "react-router-dom";
const Roles: React.FC<any> = () => {
  const { t } = useTranslation(["roles", "common"]);
  const PREDEFINED_ROLES = import.meta.env.VITE_ROLES
    ? JSON.parse(import.meta.env.VITE_ROLES)
    : [];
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
    tableInfo,
    dialogDeleteContent,
    selectedRow,
    deleteDialogOpen,
    initialValue,
    drawerOpen,
    assignedUnassignedPermissions,
    breadcrumbs,
    disabled,
    hasRolePermission,
    handleDelete,
    setDeleteDialogOpen,
    handleDeleteRole,
    handleAdd,
    handleEdit,
    getRolesList,
    setDrawerOpen,
  } = RolesHandler();
  const classes = useRolesStyles();
  const colors = palette();
  const { mode } = useThemeContext();
  const currentTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;
 
  const Navigate = useNavigate();
  if (!hasRolePermission.View) {
    Navigate("/unauthorized");
  }
  tableInfo.data = tableInfo?.data.map((row: any) => ({
    ...row,
    actions: (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        {hasRolePermission.Edit && (
          <CircularActionButton
            icon={EditIcon}
            onClick={() => handleEdit(row)}
          />
        )}
        {!PREDEFINED_ROLES.includes(row.roleName.toLowerCase()) &&
          hasRolePermission.Delete && (
            <CircularActionButton
              icon={DeleteIcon}
              onClick={() => handleDelete(row)}
            />
          )}
      </Box>
    ),
  }));
  tableInfo.columns = tableInfo?.columns.map((column: any) => {
    return column;
  });
  let tableColumns = [...tableInfo.columns];
  if (hasRolePermission.Edit || hasRolePermission.Delete) {
    tableColumns.push({
      field: "actions",
      headerName: t("actions", { ns: ["common"] }),
      headerClassName: "super-theme--header",

      filterable: false,
      sortable: false,
      flex :1 ,
      disableColumnMenu: true,

      resizable: false,
      renderCell: (params: any) => params.value,
    });
  }

  tableInfo.columns = tableColumns;
  return (
    <>
      <Container component="div" className={classes.rolessiteContainer}>
        <div
          className="site-container"
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <div className="inner-container">
            <Typography className="title">
              {t("roles", { ns: ["roles"] })}
            </Typography>
            {hasRolePermission.Create && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleAdd(true)}
                className="addnewrolebtn"
                sx={{
                  color: `${currentTheme.text} !important`,
                  backgroundColor: `${currentTheme.background} !important`,
                  " &:hover ": {
                    backgroundColor: `${currentTheme.background} !important`,
                  },
                }}
                classes="useraddButton"
                data-testid={TestId.roleaddButton}
              >
                {t("addNewRole", { ns: ["roles"] })}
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
        handleClose={handleDeleteRole}
        data={selectedRow?.roleName}
        disabled={disabled}
      />
      <CustomDrawer
        anchor={"right"}
        open={drawerOpen}
        onClose={(_, reason) => {
          if (reason !== "backdropClick") {
          }
        }}
      >
        <RolesForm
          defaultValues={initialValue}
          handleDrawerClose={() => setDrawerOpen(false)}
          updateList={() => getRolesList()}
          permissionDetails={assignedUnassignedPermissions}
        />
      </CustomDrawer>
    </>
  );
};

export default Roles;
