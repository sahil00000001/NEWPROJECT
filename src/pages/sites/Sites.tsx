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
import CustomTable from "../../components/table/CustomTable";
import { CircularActionButton } from "../../components/table/components/clientTable/ClientTable";
import LaunchRoundedIcon from '@mui/icons-material/LaunchRounded';
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import Loader from "../../components/loader/Loader";
import { useTranslation } from "react-i18next";
import { palette } from "../../theme/palette";
import "../../index.css";
import CustomSeparator from "../../components/BreadCrumbs/Breadcrumbs";
import SitesHandler from "./handler/SitesHandler";
import AddIcon from "@mui/icons-material/Add";
import SiteForm from "./components/formComponents/SiteForm";
import DeleteConfirmationPopup from "../../components/popup/DeleteConfirmationPopup";
import "./Sites.scss";
import { TestId } from "./constants/SitesConstants";
import { useThemeContext } from "../../theme/ThemeProvider";
import CustomTooltip from "../../components/Tooltip/portalTooltip";
import { useNavigate } from "react-router-dom";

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
    sitesTableInfo,
    showLoader,
    breadcrumbs,
    handleDialogCancel,
    handleSiteDelete,
    confirmationOpen,
    dialogContent,
    disabled,
    handleDelete,
    selectedRow,
    handleSiteClick,
    drawerOpen,
    handleCancel,
    siteValues,
    handleOnSubmitSuccess,
    handleAdd,
    currency,
    SiteStatus,
    handleEdit,
    hasReadBuildingPermission,
    hasSitePermission,
  } = SitesHandler();
  const { mode } = useThemeContext();
  
  const Navigate = useNavigate();
  if (!hasSitePermission.View) {
    Navigate("/unauthorized");
  }
  const currentTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;
  const tableData = React.useMemo(() => {
    return sitesTableInfo.data.map((row: any) => ({
      ...row,
      actions: (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          {!row.className?.toLowerCase().includes("siteswithId") && (
            <>
              {hasSitePermission.Edit && (
                <CircularActionButton
                  icon={EditIcon}
                  onClick={() => handleEdit(row)}
                />
              )}
              {hasSitePermission.Delete && (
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
  }, [sitesTableInfo.data, handleEdit, handleDelete]);
// updated version:
const tableColumns = React.useMemo(() => {
  return [
    ...sitesTableInfo.columns.map((column: any) => {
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
              {hasReadBuildingPermission && params?.row?.id && params?.value && (
                <IconButton 
                size="small" 
                onClick={() => handleSiteClick({ id: params.row.id, name: params.value })}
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
    ...(hasSitePermission.Edit || hasSitePermission.Delete
      ? [
          {
            field: "actions",
            headerName: t("actions", { ns: ["common", "sites"] }),
            headerClassName: "super-theme--header",
            minWidth: 100,
            filterable: false,
            sortable: false,
            disableColumnMenu: true,
            flex: 2,
            resizable: false,
            renderCell: (params: any) => params.value,
          },
        ]
      : []),
  ];
}, [sitesTableInfo.columns, t, colors.orange.main, hasReadBuildingPermission, hasSitePermission.Edit, hasSitePermission.Delete]);
  return (
    <>
      {showLoader && <Loader />}
      <Container
        component="div"
        sx={{
          backgroundColor: "#f5f5f5",
          height: "100%",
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
              {t("sites", { ns: ["common", "sites"] })}
            </Typography>
            {hasSitePermission.Create && (
              <Button
                className="custom-site-button addnewrolebtn"
                variant="contained"
                startIcon={<AddIcon />}
                data-testid={TestId.siteaddButton}
                onClick={handleAdd}
                sx={{
                  color: `${currentTheme.text} !important`,
                  backgroundColor: `${currentTheme.background} !important`,
                  " &:hover ": {
                    backgroundColor: `${currentTheme.background} !important`,
                  },
                  textTransform: "capitalize",
                }}
              >
                {t("addNewSite", { ns: ["common", "sites"] })}
              </Button>
            )}
          </div>
          <Box>
            <CustomSeparator data={breadcrumbs} />
            <Card sx={{ paddingTop: "15px" }}>
              <Box component="div">
                <CustomTable
                  tableInfo={{
                    ...sitesTableInfo,
                    data: tableData,
                    columns: tableColumns,
                  }}
                />
              </Box>
            </Card>
          </Box>
          <DeleteConfirmationPopup
            open={confirmationOpen}
            dialogCancelContent={dialogContent}
            handleCancel={handleDialogCancel}
            handleClose={handleSiteDelete}
            data={selectedRow.name}
            disabled={disabled}
          />
        </div>
      </Container>
      <CustomDrawer
        anchor={"right"}
        open={drawerOpen}
        onClose={(_, reason) => {
          if (reason !== "backdropClick") {
            handleCancel();
          }
        }}
      >
        <SiteForm
          formData={siteValues}
          handleCancelNew={handleCancel}
          onSubmitSuccess={handleOnSubmitSuccess}
          currency={currency}
          SiteStatus={SiteStatus}
        />
      </CustomDrawer>
    </>
  );
};

export default Sites;
