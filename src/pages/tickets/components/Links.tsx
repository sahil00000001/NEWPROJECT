import { Box, Typography, IconButton } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import linksHandler from "../handlers/linksHandler";
import DeleteConfirmationPopup from "../../../components/popup/DeleteConfirmationPopup";
import AddLinksModal from "./AddLinksModal";
import CostStaticTable from "./costs/CostTable";
// import NoDataFound from "./NoDataFound";
import { Link as LinkIcon } from "@mui/icons-material";
import { useTranslation } from "react-i18next";

export default function Link({
  id,
  initialFormData,
  Greyout,
  hasLinkPermission,
  formatDate,
}: any) {
  const {
    LinkData,
    columns,
    rawLinkData,
    deleteDialogOpen,
    dialogDeleteContent,
    selectedRow,
    handleDeleteConfirm,
    editModalOpen,
    editData,
    handleEditModalClose,
    actions,
    handleDelete,
    handleEdit,
    setDeleteDialogOpen,
  } = linksHandler({
    id,
    initialFormData,
  });
  const { t } = useTranslation();
  const tableData = LinkData || [];

  // Simplified data processing - link handling is now done in CostStaticTable component
  const processedTableData = tableData.map((row: any) => {
    const originalLink = row.linkRaw || row.link || "";
    const originalDescription = row.descriptionRaw || row.description || "";

    return {
      ...row,
      link: originalLink,
      linkRaw: originalLink,
      description: originalDescription,
      descriptionRaw: originalDescription,
      actions: (
        <div>
          {hasLinkPermission?.Edit && (
            <IconButton onClick={() => handleEdit(row)}>
              <EditIcon sx={{ fontSize: "18px" }} />
            </IconButton>
          )}

          {hasLinkPermission?.Delete && (
            <IconButton onClick={() => handleDelete(row)}>
              <DeleteIcon sx={{ fontSize: "18px" }} />
            </IconButton>
          )}
        </div>
      ),
      linkSort: originalLink,
      descriptionSort: originalDescription,
    };
  });

  // if (!rawLinkData || rawLinkData.length === 0) {
  //   return <NoDataFound />;
  // }

  return (
    <>
      {rawLinkData && rawLinkData.length !== 0 && (
        <Box sx={{ padding: "10px 20px 10px 20px" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
            <LinkIcon sx={{ color: "text.primary" }} />
            <Typography sx={{ fontWeight: "bold" }}>
              {t("Links", { ns: ["AllTickets"] })}
            </Typography>
          </Box>
          <Box>
            <Box
              sx={{
                p: 0,
                borderRadius: 4,
                opacity: Greyout ? 0.5 : 1,

                "& .MuiDataGrid-cell:first-of-type, & td:first-child": {
                  color: "#ff6600 !important",
                  cursor: "pointer",
                  "&:hover": {
                    textDecoration: "underline",
                  },
                },
              }}
            >
              <CostStaticTable
                data={processedTableData}
                columns={columns}
                currencySymbol=""
                actions={actions}
                showFooter={false}
                formatDate={formatDate}
              />

              <AddLinksModal
                open={editModalOpen}
                handleClose={handleEditModalClose}
                cardDatamain={initialFormData}
                editData={editData}
                isEdit={true}
              />

              <DeleteConfirmationPopup
                open={deleteDialogOpen}
                dialogCancelContent={dialogDeleteContent}
                handleCancel={() => setDeleteDialogOpen(false)}
                handleClose={handleDeleteConfirm}
                data={selectedRow?.linkRaw || selectedRow?.link}
              />
            </Box>
          </Box>
        </Box>
      )}
    </>
  );
}
