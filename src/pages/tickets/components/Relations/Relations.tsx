import { useTranslation } from "react-i18next";
import { palette } from "../../../../theme/palette";
import { Box, Button, Card, Drawer, styled } from "@mui/material";
import DeleteConfirmationPopup from "../../../../components/popup/DeleteConfirmationPopup";
import AddIcon from "@mui/icons-material/Add";

import RelationForm from "./RelationForm";
import { CostStyles } from "../CostStyles";
import RelationHandler from "../../handlers/Relations/RelationHandler";
import CostStaticTable from "../costs/CostTable";
import { useSelector } from "react-redux";

const Relations: React.FC<any> = ({ ticketId, taskId }) => {
  const { t } = useTranslation(["AllTickets", "common"]);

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
      "@media (max-width: 600px)": {
        borderRadius: "0px",
      },
    },
  }));
  const {
    dialogDeleteContent,
    selectedRow,
    deleteDialogOpen,
    initialValue,
    drawerOpen,
    relationList,
    columns,
    currencySymbol,
    handleDelete,
    setDeleteDialogOpen,
    handleDeleteSite,
    handleAdd,
    getRelationList,
    setDrawerOpen,
  } = RelationHandler({ ticketId });
  const classes = CostStyles();
  const cardDatamainState = useSelector(
    (store: any) => store.TicketsState.cardDatamainState
  );
  const isActionDisabled =
    cardDatamainState?.status === "Resolved" ||
    cardDatamainState?.status === "Deferred" ||
    cardDatamainState?.status === "Cancelled";

  const tableInfo = {
    data: relationList,
    columns: isActionDisabled
      ? columns.filter((col) => col.id !== "actions") // Remove actions column if disabled
      : columns,
    footer: false,
  };
  const actions = isActionDisabled
    ? null // No actions if disabled
    : {
        delete: handleDelete,
      };
  return (
    <>
      <Box component="div">
        <div
          className=""
          onClick={(e) => {
            e.stopPropagation();
          }}
        >
          <div
            style={{
              textAlign: "right",
              marginBottom: "12px",
              marginTop: "-10px",
            }}
          >
            <Button
              disabled={isActionDisabled}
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
                "@media (max-width: 600px)": {
                  fontSize: "12px",
                  padding: "5px 10px",
                },
                textTransform: "capitalize",
              }}
            >
              {t("addRelation", { ns: ["AllTickets"] })}
            </Button>
          </div>

          <Card className={classes.tableContainer}>
            <Box component="div">
              <CostStaticTable
                data={tableInfo?.data}
                columns={tableInfo?.columns}
                currencySymbol={currencySymbol}
                actions={actions}
                showFooter={tableInfo?.footer}
              />
            </Box>
          </Card>
        </div>
      </Box>

      <DeleteConfirmationPopup
        open={deleteDialogOpen}
        dialogCancelContent={dialogDeleteContent}
        handleCancel={() => setDeleteDialogOpen(false)}
        handleClose={handleDeleteSite}
        data={selectedRow?.title}
      />
      <CustomDrawer
        anchor={"right"}
        open={drawerOpen}
        onClose={(_, reason) => {
          if (reason !== "backdropClick") {
          }
        }}
      >
        <RelationForm
          defaultValues={initialValue}
          handleDrawerClose={() => setDrawerOpen(false)}
          updateList={() => getRelationList()}
          ticketId={ticketId}
          taskId={taskId}
        />
      </CustomDrawer>
    </>
  );
};

export default Relations;
