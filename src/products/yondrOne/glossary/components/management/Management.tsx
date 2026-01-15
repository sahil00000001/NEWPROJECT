import React from "react";
import { Box, IconButton, Card, styled, Drawer } from "@mui/material";
import CustomTable from "../../../../../components/table/CustomTable";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { ManagementProps } from "../../modal/GlossaryInterface";
import ManagementHandler from "../../handlers/ManagementHandler";
import GlossaryForm from "../GlossaryForm";
import CommonPopup from "../../../../../components/popup/component/commonPopup";
import { DELETE } from "../../../../../components/popup/contants/PopupContants";
import { t } from "i18next";

const Management: React.FC<ManagementProps> = ({
  glossaryData,
  managementTableInfo,
  confirmationOpen,
  handleDialogDelete,
  handleDialogCancel,
  dialogContent,
  handleDelete,
  isDeleting,
  name,
  handleEdit,
  onSubmit,
  fetchTerms,
}) => {
  const {
    drawerOpen,
    handleCancel,
    glossaryValues,
    schema,
    isSubmitDisabled,
    setGlossaryValues,
    isSubmitting,
    hasGlossaryPermission,
  } = ManagementHandler(glossaryData, fetchTerms);

  const baseColumns = managementTableInfo.columns.filter(
    (col: any) => col.field !== "actions"
  );

  const shouldShowActionsColumn =
    hasGlossaryPermission.Edit || hasGlossaryPermission.Delete;

  const finalColumns = [
    ...baseColumns,
    ...(shouldShowActionsColumn
      ? [
          {
            field: "actions",
            headerName: t("actions", { ns: ["common"] }),
            headerClassName: "super-theme--header",
            width: 100,
            filterable: false,
            sortable: false,
            disableColumnMenu: true,
            flex: 1,
            resizable: false,
            renderCell: (params: any) => params.value,
          },
        ]
      : []),
  ];

  const finalData = managementTableInfo?.data.map((row: any) => {
    if (!shouldShowActionsColumn) {
      return row;
    }

    return {
      ...row,
      actions: (
        <>
          {hasGlossaryPermission.Edit && (
            <IconButton onClick={() => handleEdit(row)}>
              <EditIcon sx={{ fontSize: "18px" }} />
            </IconButton>
          )}
          {hasGlossaryPermission.Delete && (
            <IconButton onClick={() => handleDelete(row)}>
              <DeleteIcon sx={{ fontSize: "18px" }} />
            </IconButton>
          )}
        </>
      ),
    };
  });
  const CustomDrawer = styled(Drawer)(() => ({
    width: "50%",
    flexShrink: 0,
    zIndex: 1300,
    "& .MuiDrawer-paper": {
      padding: "0px 0px 0px 0px",
      width: "40%",
      borderRadius: "8px",
    },
  }));
  const finalTableInfo = {
    ...managementTableInfo,
    columns: finalColumns,
    data: finalData,
  };

  return (
    <>
      <div>
        <Card className="table-container">
          <Box className="combined-container" sx={{
      "& .MuiDataGrid-root": {
        height: "calc(100vh - 350px) !important", // Force table height
        maxHeight: "calc(100vh - 350px) !important",
      }
    }}>
            <CustomTable tableInfo={finalTableInfo} />
          </Box>
        </Card>
      </div>
      <CustomDrawer
        anchor={"right"}
        open={drawerOpen}
        onClose={(reason) => {
          if (reason !== "backdropClick") {
            return;
          }
          handleCancel();
        }}
      >
        <GlossaryForm
          handleCancel={handleCancel}
          formData={glossaryValues}
          onSubmit={onSubmit}
          schema={schema}
          isSubmitDisabled={isSubmitDisabled}
          initialValues={setGlossaryValues}
          isSubmitting={isSubmitting}
        />
      </CustomDrawer>
      <CommonPopup
        data={name}
        displayText={dialogContent}
        open={confirmationOpen}
        handleClose={handleDialogDelete}
        handleCancel={handleDialogCancel}
        isDeleting={isDeleting}
        iconType={DELETE}
      />
    </>
  );
};

export default Management;
