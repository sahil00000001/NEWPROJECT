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
import "../maintenanceTask/MaintenanceTask.scss";
import { useMaintenanceTaskStyles } from "../maintenanceTask/MaintenanceTaskStyles";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import React from "react";
import useFaultCodeDetailsHandler from "./handler/faultCodeDetailsHandler";
import { useTranslation } from "react-i18next";
import CustomTable from "../../../components/table/CustomTable";
import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup";
import FaultCauseForm from "./components/faultCauseForm";
import { TestId } from "./constants/faultCodeDetailsConstants";

const CustomDrawerForForm = styled(Drawer)(() => ({
  width: "50%",
  flexShrink: 0,
  zIndex: 1300,
  "& .MuiDrawer-paper": {
    padding: "0px 0px 0px 0px",
    width: "45%",
    borderRadius: "8px",
  },
}));

const FaultCodeDetails: React.FC<any> = () => {
  const { t } = useTranslation(["faultCodes", "common"]);

  const {
    tableInfo,
    breadcrumbs,
    userPermissions,
    deleteConfigProps,
    faultCodesFormProps,
    formDrawerOpen,
    handleDeleteBtnClick,
    handleEdit,
    handleAdd,
  } = useFaultCodeDetailsHandler();

  tableInfo.data = tableInfo?.data?.map((row: any) => ({
    ...row,
    ...((userPermissions?.edit || userPermissions?.delete) && {
      actions: (
        <div>
          {userPermissions?.edit && (
            <IconButton onClick={() => handleEdit(row)}>
              <EditIcon sx={{ fontSize: "18px" }} />
            </IconButton>
          )}
          {userPermissions?.delete && (
            <IconButton onClick={() => handleDeleteBtnClick(row)}>
              <DeleteIcon sx={{ fontSize: "18px" }} />
            </IconButton>
          )}
        </div>
      ),
    }),
  }));

  const classes = useMaintenanceTaskStyles();

  return (
    <>
      <Container
        component="div"
        sx={{
          backgroundColor: "#f5f5f5",
          height: "100vh",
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
              data-testid={TestId?.faultCodeDetailsAddBtn}
            >
              {t("AddFailure", { ns: ["faultCodes"] })}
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
        <FaultCauseForm
          defaultValues={faultCodesFormProps?.initialValues}
          faultCodeId={faultCodesFormProps?.faultCodeId}
          faultCauseTypeAttributes={
            faultCodesFormProps?.faultCauseTypeAttributes
          }
          handleDrawerClose={faultCodesFormProps?.handleDrawerClose}
          updateList={faultCodesFormProps?.updateList}
        />
      </CustomDrawerForForm>
    </>
  );
};

export default FaultCodeDetails;
