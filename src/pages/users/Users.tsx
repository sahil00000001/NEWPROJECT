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
import { useUserStyles } from "./UserStyles";
import DeleteConfirmationPopup from "../../components/popup/DeleteConfirmationPopup";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import UsersForm from "./components/UserForm";
import CustomSeparator from "../../components/BreadCrumbs/Breadcrumbs";
import UsersHandler from "./handlers/UsersHandler";
import "./components/Users.scss";
import RenderSites from "./components/RenderSites";
import { TestId } from "./constants/FormConstants";
import Loader from "../../components/loader/Loader";
import { useThemeContext } from "../../theme/ThemeProvider";
import { palette } from "../../theme/palette";
import { useNavigate } from "react-router-dom";

const User: React.FC<any> = () => {
  const { t } = useTranslation(["users", "common"]);
  const CustomDrawer = styled(Drawer)(() => ({
    width: "50%",
    flexShrink: 0,
    zIndex: 1300,
    "& .MuiDrawer-paper": {
      padding: "0px 0px 0px 0px",
      width: "45%",
      top: "64px",
      height: "calc(100vh - 64px - 28px)", 
    maxHeight: "calc(100vh - 64px - 28px)",
      borderRadius: "8px",
      "@media (max-width: 600px)": {
        borderRadius: "0px",
      },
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
    userOptions,
    userEmail,
    hasUsersPermission,
    handleDelete,
    setDeleteDialogOpen,
    handleDeleteSite,
    handleAdd,
    handleEdit,
    getUsersList,
    setDrawerOpen,
    showLoader,
  } = UsersHandler();
  
  const Navigate = useNavigate();
  if (!hasUsersPermission.View) {
    Navigate("/unauthorized");
  }
  const classes = useUserStyles();
  const { mode } = useThemeContext();
  const colors = palette();
  const currentTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;

  // Apply CSS variables directly to the Sidebar component

  tableInfo.data = tableInfo?.data.map((row: any) => ({
    ...row,
    actions: (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        {hasUsersPermission.Edit && (
          <CircularActionButton
            icon={EditIcon}
            onClick={() => handleEdit(row)}
            testId={TestId.editbtn}
          />
        )}
        {userEmail !== row?.email && hasUsersPermission.Delete && (
          <CircularActionButton
            icon={DeleteIcon}
            onClick={() => handleDelete(row)}
            testId={TestId.deletebtn}
          />
        )}
      </Box>
    ),
  }));
  tableInfo.columns = tableInfo?.columns.map((column: any) => {
    if (column.field === "siteName") {
      return {
        ...column,
        renderCell: (params: any) => {
          return (
            params?.row?.siteName?.length > 0 && (
              <RenderSites
                value={params?.value
                  ?.split(",")
                  .map((item: any) => item.trim())}
              />
            )
          );
        },
      };
    }
    return column;
  });

  tableInfo.columns = [
    ...tableInfo.columns,
    ...(hasUsersPermission.Edit || hasUsersPermission.Delete
      ? [
          {
            field: "actions",
            headerName: t("actions", { ns: ["common"] }),
            headerClassName: "super-theme--header",

            minWidth: 150,
            flex:1 ,
            filterable: false,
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
      {showLoader && <Loader />}
      <Container component="div" className={classes.usercontainer}>
        <div
          className="site-container"
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <div className="inner-container">
            <Typography className="usertitle">
              {t("users", { ns: ["users"] })}
            </Typography>
            {hasUsersPermission.Create && (
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleAdd(true)}
                className="useraddButton"
                sx={{
                  color: `${currentTheme.text} !important`,
                  backgroundColor: `${currentTheme.background} !important`,
                  " &:hover ": {
                    backgroundColor: `${currentTheme.background} !important`,
                  },
                }}
                data-testid={TestId.useraddButton}
              >
                {t("addNewUser", { ns: ["users"] })}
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
        data={
          selectedRow
            ? `${selectedRow.firstName} ${
                selectedRow.lastName ? selectedRow.lastName : ""
              } (${selectedRow.email})`
            : ""
        }
      />
      <CustomDrawer
        anchor={"right"}
        open={drawerOpen}
        onClose={(_, reason) => {
          if (reason !== "backdropClick") {
          }
        }}
      >
        <UsersForm
          defaultValues={initialValue}
          userOptions={userOptions}
          handleDrawerClose={() => setDrawerOpen(false)}
          updateList={() => getUsersList()}
        />
      </CustomDrawer>
    </>
  );
};

export default User;
