import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
// import { GridColDef } from "@mui/x-data-grid";
import { showToast } from "../../../components/toast/Toast";
import {
  DeleteMaintenanceCost,
  MaintenanceCostList,
} from "../providers/TicketsProvider";
import { INITIAL_COST_DATA } from "../constants/TicketsConstants";
import { MaintenanceCost } from "../model/TicketsInterface";
import { useSelector } from "react-redux";
import { RootState } from "../../../store/Store";

const CostHandler = ({ ticketId }: { ticketId: number }) => {
  const [CostList, setCostList] = useState<MaintenanceCost[]>([]);
  const [selectedRow, setSelectedRow] = useState<MaintenanceCost>();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [initialValue, setInitialValue] = useState<any>();
  const { t } = useTranslation(["common", "AllTickets"]);
  const currencySymbol = useSelector(
    (store: RootState) => store.appState.currencySymbol
  );

  useEffect(() => {
    getMaintenanceCostList();
  }, []);

  const dialogDeleteContent = {
    title: t("deleteTitle", { ns: ["common"] }),
    content: t("deleteContent", { ns: ["common"] }),
    cancel: t("deleteCancel", { ns: ["common"] }),
    ok: t("deleteOk", { ns: ["common"] }),
  };

  const getMaintenanceCostList = () => {
    MaintenanceCostList(ticketId).then((res: any) => {
      if (res?.data?.length > 0) {
        setCostList(res?.data);
      } else {
        setCostList([]);
      }
    });
  };
  const handleDelete = (row: MaintenanceCost) => {
    setSelectedRow(row);
    setDeleteDialogOpen(true);
  };
  const handleDeleteSite = () => {
    if (selectedRow?.id) {
      DeleteMaintenanceCost(selectedRow.id).then((res: any) => {
        if (res.status === 204) {
          setDeleteDialogOpen(false);
          getMaintenanceCostList();
          showToast(
            t("maintenaceCostDeletedSuccessfully", { ns: ["AllTickets"] }),
            "success"
          );
        } else {
          showToast(t("wrong", { ns: ["common"] }), "error");
        }
      });
    }
  };
  const handleAdd = (expand: boolean) => {
    setInitialValue(INITIAL_COST_DATA);
    setDrawerOpen(expand);
  };

  const handleEdit = (row: MaintenanceCost) => {
    setInitialValue({
      id: row?.id,
      detail: row?.detail,
      additionalCost: row?.additionalCost,
      purchaseOrder: row?.purchaseOrder,
    });
    setDrawerOpen(true);
  };

  const columns = [
    { id: "createdBy", label: t("Creator", {ns:["AllTickets"]}), align: "left" },
    { id: "createdOn", label: t("Date", {ns:["AllTickets"]}), align: "left" },
    { id: "purchaseOrder", label: t("PONumber", {ns:["AllTickets"]}), align: "left" },
    { id: "detail", label: t("Description", {ns:["AllTickets"]}), align: "left" },
    { id: "additionalCost", label: t("Costs", {ns:["AllTickets"]}), align: "right" },
    { id: "actions", label: t("Actions", {ns:["AllTickets"]}), align: "center" },
  ];
  return {
    dialogDeleteContent,
    selectedRow,
    deleteDialogOpen,
    initialValue,
    drawerOpen,
    CostList,
    columns,
    currencySymbol,
    handleDelete,
    setDeleteDialogOpen,
    handleDeleteSite,
    handleAdd,
    handleEdit,
    setDrawerOpen,
    getMaintenanceCostList,
  };
};

export default CostHandler;
