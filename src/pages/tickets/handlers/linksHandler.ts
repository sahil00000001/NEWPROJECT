import { useEffect, useState } from "react";
import { GetLinks, DeleteLink, EditLink } from "../providers/TicketsProvider";
import {
  EditLinkPayload,
  LinkDataItem,
  LinkItem,
} from "../model/TicketsInterface";
import { useDispatch, useSelector } from "react-redux";
import { setRefreshLink } from "../redux/TicketsRedux";
import { showToast } from "../../../components/toast/Toast";
import { SUCCESS } from "../constants/TicketsConstants";
import { RootState } from "../../../store/Store";
import { t } from "i18next";

const linksHandler = ({
  id,
  initialFormData,
}: {
  id: string;
  initialFormData: FormData;
}) => {
  const [LinkData, setLinkData] = useState<LinkDataItem[]>();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [linkToDelete, setLinkToDelete] = useState<string | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editData, setEditData] = useState<LinkDataItem | null>(null);
  const [selectedRow, setSelectedRow] = useState<any>(null);

  const [dialogDeleteContent] = useState({
    title: "Confirmation",
    content: t("deleteconfirm", { ns: ["AllTickets"] }),
    cancel: t("Cancel", { ns: ["AllTickets"] }),
    ok: t("Yes", { ns: ["AllTickets"] }),
  });

  const refreshLink = useSelector(
    (store: RootState) => store.TicketsState.RefreshLink
  );
  const dispatch = useDispatch();

  const fetchLinks = () => {
    const payload = {
      id: id,
      field: "taskId",
    };

    GetLinks(payload)
      .then((res) => {
        setLinkData(
          res?.data.sort((a: LinkItem, b: LinkItem) => {
            return (
              new Date(b.createdOn).getTime() - new Date(a.createdOn).getTime()
            );
          })
        );
        dispatch(setRefreshLink(false));
      })
      .catch((err) => {
        console.log(err);
      });
  };

  const handleDeleteLink = async (
    linkId: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!linkId) {
      return { success: false, error: "Invalid link ID" };
    }

    try {
      setDeletingId(linkId);

      const numericId = parseInt(linkId, 10);

      if (isNaN(numericId)) {
        throw new Error("Invalid link ID format");
      }

      setLinkData((prevData) =>
        prevData ? prevData.filter((link) => link.id !== numericId) : prevData
      );

      const response = await DeleteLink(numericId);

      if (response?.status === 200 || response?.status === 204) {
        showToast(
          t("Link deleted successfully", { ns: ["AllTickets"] }),
          SUCCESS
        );
        return { success: true };
      } else {
        throw new Error(`Unexpected response status: ${response?.status}`);
      }
    } catch (error: any) {
      showToast("Error deleting link. Please try again.", "error");
      fetchLinks();
      return {
        success: false,
        error: error.message || "Failed to delete link",
      };
    } finally {
      setDeletingId(null);
    }
  };

  const handleEditLink = async (
    payload: EditLinkPayload
  ): Promise<{ success: boolean; error?: string }> => {
    if (!payload || !payload.id) {
      return { success: false, error: "Invalid payload or link ID" };
    }

    try {
      setEditingId(payload.id.toString());

      setLinkData((prevData) =>
        prevData
          ? prevData.map((link) =>
              link.id === payload.id ? { ...link, ...payload } : link
            )
          : prevData
      );

      const response = await EditLink(payload);

      if (response?.status === 200 || response?.status === 204) {
        return { success: true };
      } else {
        throw new Error(`Unexpected response status: ${response?.status}`);
      }
    } catch (error: any) {
      fetchLinks();
      return { success: false, error: error.message || "Failed to edit link" };
    } finally {
      setEditingId(null);
    }
  };

  const handleDelete = (row: LinkItem) => {
    setSelectedRow(row);
    setLinkToDelete(row.id.toString());
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!linkToDelete) {
      return;
    }
    try {
      setDeleteDialogOpen(false);

      const result = await handleDeleteLink(linkToDelete);

      if (!result.success) {
        console.error("Delete failed:", result.error);
      }
    } finally {
      setLinkToDelete(null);
      setSelectedRow(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false);
    setLinkToDelete(null);
    setSelectedRow(null);
  };

  const handleEdit = (row: LinkItem) => {
    const rawLink = LinkData?.find(
      (item: any) =>
        item.Id?.toString() === row.id || item.id?.toString() === row.id
    );

    if (rawLink) {
      setSelectedRow(rawLink);
      setEditData(rawLink);
      setEditModalOpen(true);
    }
  };

  const handleEditModalClose = () => {
    setEditModalOpen(false);
    setEditData(null);
    setSelectedRow(null);
  };

  const actions = {
    edit: (row: any) => {
      const linkId = row.id;
      const isEditing = editingId === linkId;
      const isDeleting = deletingId === linkId;

      if (!isEditing && !isDeleting && linkId) {
        handleEdit(row);
      }
    },
    delete: (row: any) => {
      const linkId = row.id;
      const isEditing = editingId === linkId;
      const isDeleting = deletingId === linkId;

      if (!isEditing && !isDeleting && linkId) {
        handleDelete(row);
      }
    },
  };

  const columns = [
    {
      id: "linkDisplay",
      label: t("Links", { ns: ["AllTickets"] }),
    },
    {
      id: "descriptionDisplay",
      label: t("Description", { ns: ["AllTickets"] }),
    },
    {
      id: "actions",
      label: t("Actions", { ns: ["AllTickets"] }),
      align: "center",
    },
  ];

  const transformedData =
    LinkData?.map((link: any, index: number) => ({
      id: (link.Id || link.id || index).toString(),
      linkRaw: link.Link || link.link || link.detail || "",
      descriptionRaw:
        link.Description || link.description || link.createdBy || "",
      linkDisplay: link.Link || link.link || link.detail || "",
      descriptionDisplay:
        link.Description || link.description || link.createdBy || "",
    })) || [];

  const tableConfig = {
    data: transformedData,
    columns: columns,
    showFooter: false,
    currencySymbol: "",
    actions: {
      edit: true,
      delete: true,
    },
  };

  const tableInfo: any = {
    data: LinkData,
    columns: columns,
    pagination: true,
    paginationOptions: {
      size: [10, 20, 50, 100],
      currentPage: 0,
      pageSize: 10,
    },
    checkBox: false,
    actions: true,
    actionsType: {},
    search: false,
    filters: true,
    sort: true,
    tableType: "client",
    export: false,
    deleteAll: false,
  };

  useEffect(() => {
    fetchLinks();
  }, [initialFormData]);

  useEffect(() => {
    if (refreshLink) {
      fetchLinks();
    }
  }, [refreshLink]);

  return {
    fetchLinks,
    LinkData: transformedData,
    tableInfo,
    tableConfig,
    handleDeleteLink,
    handleEditLink,
    deletingId,
    editingId,
    columns,
    rawLinkData: LinkData,
    deleteDialogOpen,
    linkToDelete,
    selectedRow,
    dialogDeleteContent,
    handleDelete,
    handleDeleteConfirm,
    handleDeleteCancel,
    editModalOpen,
    editData,
    handleEdit,
    handleEditModalClose,
    actions,
    setDeleteDialogOpen,
  };
};

export default linksHandler;
