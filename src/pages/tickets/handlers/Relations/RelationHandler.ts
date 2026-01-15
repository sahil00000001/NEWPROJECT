import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { DeleteRelation, RelationList } from "../../providers/TicketsProvider";
import { useSelector } from "react-redux";
import { RootState } from "../../../../store/Store";
import { RelationTicket, RelationTickets } from "../../model/TicketsInterface";
import { showToast } from "../../../../components/toast/Toast";
import { INITIAL_RELATION_DATA } from "../../constants/TicketsConstants";

const RelationHandler = ({ ticketId }: { ticketId: number }) => {
  const [relationList, setRelationList] = useState<RelationTickets>([]);
  const [selectedRow, setSelectedRow] = useState<RelationTicket>();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [initialValue, setInitialValue] = useState<any>();
  const { t } = useTranslation(["common", "AllTickets"]);
  const currencySymbol = useSelector(
    (store: RootState) => store.appState.currencySymbol
  );

  useEffect(() => {
    getRelationList();
  }, []);

  const dialogDeleteContent = {
    title: t("deleteTitle", { ns: ["common"] }),
    content: t("deleteContent", { ns: ["common"] }),
    cancel: t("deleteCancel", { ns: ["common"] }),
    ok: t("deleteOk", { ns: ["common"] }),
  };

  const getRelationList = () => {
    RelationList(ticketId).then((res: any) => {
      if (res?.data?.length > 0) {
        setRelationList(res?.data);
      } else {
        setRelationList([]);
      }
    });
  };
  const handleDelete = (row: RelationTicket) => {
    setSelectedRow(row);
    setDeleteDialogOpen(true);
  };
  const handleDeleteSite = () => {
    if (selectedRow?.id) {
      DeleteRelation(selectedRow.id).then((res: any) => {
        if (res.status === 204) {
          setDeleteDialogOpen(false);
          getRelationList();
          showToast(
            t("relationDeletedSuccessfully", { ns: ["AllTickets"] }),
            "success"
          );
        } else {
          showToast(t("wrong", { ns: ["common"] }), "error");
        }
      });
    }
  };
  const handleAdd = (expand: boolean) => {
    setInitialValue(INITIAL_RELATION_DATA);
    setDrawerOpen(expand);
  };

  const columns = [
    { id: "ticketIdRelation", label: t("TicketID", {ns:["AllTickets"]}), align: "left" },
    { id: "title", label: t("Title", {ns:["AllTickets"]}), align: "left" },
    { id: "type", label: t("Type", {ns:["AllTickets"]}), align: "left" },
    { id: "status", label: t("Status", {ns:["AllTickets"]}), align: "left" },
    { id: "actions", label: t("actions", {ns:["AllTickets"]}), align: "center" },
  ];
  return {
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
    setDrawerOpen,
    getRelationList,
  };
};

export default RelationHandler;
