import {
  Box,
  Card,
  Container,
  Typography,
  IconButton,
  styled,
  Drawer,
  Button,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import AddIcon from "@mui/icons-material/Add";
import LaunchRoundedIcon from "@mui/icons-material/LaunchRounded";
import "../maintenanceTask/MaintenanceTask.scss";
import { useMaintenanceTaskStyles } from "../maintenanceTask/MaintenanceTaskStyles";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import React from "react";
import useFaultCodesHandler from "./handler/faultCodesHandler";
import { useTranslation } from "react-i18next";
import CustomTable from "../../../components/table/CustomTable";
import { CircularActionButton } from "../../../components/table/components/clientTable/ClientTable";
import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup";
import FaultCodesForm from "./components/faultCodesForm";
import { TestId } from "./constants/faultCodesConstants";
import { palette } from "../../../theme/palette";
import { GridColDef } from "@mui/x-data-grid";
import CustomTooltip from "../../../components/Tooltip/portalTooltip";
import { useNavigate } from "react-router-dom";

const CustomDrawerForForm = styled(Drawer)(() => ({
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

const FaultCodes: React.FC<any> = () => {
  const { t } = useTranslation(["faultCodes", "common"]);
  const colors = palette();

  const {
    tableInfo,
    breadcrumbs,
    userPermissions,
    deleteConfigProps,
    faultCodesFormProps,
    formDrawerOpen,
    handleFaultCodeDetails,
    handleDeleteBtnClick,
    handleEdit,
    handleAdd,
  } = useFaultCodesHandler();
  const Navigate = useNavigate();
  if (!userPermissions.view) {
    Navigate("/unauthorized");
  }
  tableInfo.data = tableInfo?.data?.map((row: any) => ({
    ...row,
    ...((userPermissions?.edit || userPermissions?.delete) && {
      actions: (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          {userPermissions?.edit && (
            <CircularActionButton
              icon={EditIcon}
              onClick={() => handleEdit(row)}
            />
          )}
          {userPermissions?.delete && (
            <CircularActionButton
              icon={DeleteIcon}
              onClick={() => handleDeleteBtnClick(row)}
            />
          )}
        </Box>
      ),
    }),
  }));

  tableInfo.columns = tableInfo?.columns?.map((column: GridColDef) => {
    if (column.field === "faultCode") {
      return {
        ...column,
        renderCell: (params: any) => (
          <>
            <CustomTooltip value={params?.value}>
              <div
                style={{
                  display: "flex",
                  flexDirection: "row",
                  flexWrap: "nowrap",
                  alignItems: "center",
                }}
              >
                <Typography
                  style={{
                    overflow: "hidden",
                    whiteSpace: "nowrap",
                    textOverflow: "ellipsis",
                  }}
                >
                  {params?.value}
                </Typography>
                <IconButton
                  size="small"
                  onClick={() => handleFaultCodeDetails(params?.row?.id)}
                  sx={{ marginLeft: 1, padding: "2px" }}
                >
                  <LaunchRoundedIcon
                    sx={{
                      fontSize: "14px !important",
                      color: colors.orange.main,
                    }}
                  />
                </IconButton>
              </div>
            </CustomTooltip>
          </>
        ),
      };
    }
    return column;
  });

  const classes = useMaintenanceTaskStyles();

  return (
    <>
      <Container
        component="div"
        sx={{
          backgroundColor: "#f5f5f5",
          height: "100%",
          minWidth: "100%",
          paddingTop: "15px",
        }}
      >
        <div
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <div className="inner-container">
            <Typography className="mt-Header">
              {t("FaultCodes", {
                ns: ["faultCodes"],
              })}
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleAdd}
              className="add-button"
              data-testid={TestId?.faultCodesAddBtn}
            >
              {t("AddFaultCode", { ns: ["faultCodes"] })}
            </Button>
          </div>
          <CustomSeparator data={breadcrumbs} />
          <Card
            className={classes?.tableContainer}
            sx={{
              backgroundColor: "#f4f6f8",
            }}
          >
            <Box component="div">
              <CustomTable tableInfo={tableInfo} />
            </Box>
          </Card>
        </div>
      </Container>
      <DeleteConfirmationPopup
        open={deleteConfigProps.open}
        dialogCancelContent={deleteConfigProps.dialogCancelContent}
        handleCancel={deleteConfigProps.handleCancel}
        handleClose={deleteConfigProps.handleClose}
        data={deleteConfigProps.data}
      />
      <CustomDrawerForForm
        anchor={"right"}
        open={formDrawerOpen}
        onClose={(_, reason) => {
          if (reason !== "backdropClick") {
          }
        }}
      >
        <FaultCodesForm
          defaultValues={faultCodesFormProps?.initialValues}
          disciplineAttributes={faultCodesFormProps?.disciplineAttributes}
          handleDrawerClose={faultCodesFormProps?.handleDrawerClose}
          updateList={faultCodesFormProps?.updateList}
        />
      </CustomDrawerForForm>
    </>
  );
};

export default FaultCodes;
