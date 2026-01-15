import React from "react";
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
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import Loader from "../../../components/loader/Loader";
import { useTranslation } from "react-i18next";
import "../../../index.css";
import "./contacts.scss";
import ContactsHandler from "./handlers/ContactsHandler";
import CustomSeparator from "../../../components/BreadCrumbs/Breadcrumbs";
import ContactForm from "./components/ContactForm";
import AddIcon from "@mui/icons-material/Add";
import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup";
import { usecontactStyles } from "./contactStyles";
import { TestId } from "./constants/ContactsConstant";
import { useNavigate } from "react-router-dom";

const Contacts: React.FC = () => {
  const { t } = useTranslation(["common", "contacts"]);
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
    contactsTableInfo,
    showLoader,
    breadcrumbs,
    handleDelete,
    handleContactDelete,
    confirmationOpen,
    dialogContent,
    selectedRow,
    disabled,
    drawerOpen,
    handleAdd,
    handleCancel,
    setConfirmationOpen,
    contactValues,
    hasContactPermission,
    handleEdit,
    getContactList,
  } = ContactsHandler();
  const classes = usecontactStyles();
  const Navigate = useNavigate();
  if (!hasContactPermission.View) {
    Navigate("/unauthorized");
  }
  const tableData = React.useMemo(() => {
    return contactsTableInfo.data.map((row: any) => ({
      ...row,
      actions: (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          {!(
            row.className?.toLowerCase().includes("contactsid") ||
            row.roleName?.toLowerCase().includes("super user")
          ) && (
            <>
              {hasContactPermission.Edit && (
                <CircularActionButton
                  icon={EditIcon}
                  onClick={() => handleEdit(row)}
                />
              )}
              {hasContactPermission.Delete && (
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
  }, [contactsTableInfo.data, handleDelete, handleEdit, hasContactPermission.Edit, hasContactPermission.Delete]);

  const tableColumns = React.useMemo(() => {
    return [
      ...contactsTableInfo.columns,
      ...(hasContactPermission.Edit || hasContactPermission.Delete
        ? [
            {
              field: "actions",
              headerName: t("actions", { ns: ["common", "contacts"] }),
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
  }, [contactsTableInfo.columns, t, hasContactPermission.Edit, hasContactPermission.Delete]);

  return (
    <>
      {showLoader && <Loader />}
      <Container component="div" className={classes.contactContainer}>
        <div className="site-container">
          <div className="inner-container">
            <Typography className="title">
              {t("Contacts", { ns: ["common", "contacts"] })}
            </Typography>
            {hasContactPermission.Create && (
              <Button
                className="customcontactbutton"
                variant="contained"
                startIcon={<AddIcon />}
                data-testId={TestId.customcontactbutton}
                onClick={handleAdd}
              >
                {t("addNewContact", { ns: ["common", "contacts"] })}
              </Button>
            )}
          </div>
          <Box>
            <CustomSeparator data={breadcrumbs} />
            <Card className={classes.contactdiv}>
              <Box component="div">
                <CustomTable
                  tableInfo={{
                    ...contactsTableInfo,
                    data: tableData,
                    columns: tableColumns,
                  }}
                />
              </Box>
            </Card>
          </Box>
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
        <ContactForm
          formData={contactValues}
          handleCancelNew={handleCancel}
          onSubmitSuccess={getContactList}
        />
      </CustomDrawer>
      <DeleteConfirmationPopup
        open={confirmationOpen}
        dialogCancelContent={dialogContent}
        handleCancel={() => setConfirmationOpen(false)}
        handleClose={handleContactDelete}
        data={
          selectedRow
            ? `${selectedRow.firstName} ${selectedRow.lastName} (${selectedRow.email})`
            : ""
        }
        disabled={disabled}
      />
    </>
  );
};

export default Contacts;
