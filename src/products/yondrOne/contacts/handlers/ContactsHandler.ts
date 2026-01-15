import React, { useEffect, useMemo, useState, useCallback } from "react";
import { GridColDef } from "@mui/x-data-grid";
import { useTranslation } from "react-i18next";
import {
  ContactColumn,
  ContactList,
  DeleteContact,
  UpdateContactColumn,
} from "../providers/ContactsProvider";
import { showToast } from "../../../../components/toast/Toast";
import { useSelector } from "react-redux";
import { RootState } from "../../../../store/Store";
import { LIST_PAYLOAD } from "../constants/ContactsConstant";
import { ERROR, SUCCESS } from "../../../../core/constants/AppConstants";
import i18n from "../../../../core/i18n/i18n";

const ContactsHandler = () => {
  const { t } = useTranslation(["common", "contacts"]);
  const [items, setItems] = useState([]);
  const [confirmationOpen, setConfirmationOpen] = useState<boolean>(false);
  const [showLoader, setShowLoader] = useState<boolean>(false);
  const [selectedRow, setSelectedRow] = useState<any>({});
  const [disabled, setDisabled] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [contactValues, setContactValues] = useState<any>({
    id: 0,
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    company: "",
    notes: "",
  });
  const defaultSite = useSelector((store: RootState) => store?.appState);
  const [selectedColumn, setSelectedColumn] = useState<any>([]);

  const getContactList = useCallback(() => {
    if (!defaultSite?.defaultSite) return;
    let payload = LIST_PAYLOAD;
    payload.siteName = defaultSite?.defaultSite;
    setShowLoader(true);
    ContactList(payload).then((res: any) => {
      console.log("res", res);
      if (
        res &&
        res.data &&
        Array.isArray(res.data.contacts) &&
        res.data.contacts.length > 0
      ) {
        const contactWithId = res.data.contacts.map(
          (data: any, index: number) => ({
            ...data,
            id: data.id,
            fieldId: index + 1,
          })
        );
        setItems(contactWithId);
      } else {
        setItems([]);
      }
      setShowLoader(false);
    });
  }, [defaultSite?.defaultSite]);

  useEffect(() => {
    if (!defaultSite?.defaultSiteID) return;
    ContactColumn(defaultSite?.defaultSite, {
      showToastOn404: false,
      showToastOn403: false,
      showLoader: false,
    }).then((res: any) => {
      setSelectedColumn(JSON.parse(res?.data));
    });
    getContactList();
  }, [defaultSite?.defaultSiteID, getContactList]);

  const handleUserColumn = (data: any) => {
    const payload = {
      type: "Contacts",
      siteName: defaultSite?.defaultSite,
      columnJson: JSON.stringify(data),
    };
    UpdateContactColumn(payload, {
      showLoader: false,
      showToastOn404: false,
    }).then((_res: any) => {
      setSelectedColumn(data);
    });
  };

  const columns: GridColDef[] = useMemo(
    () => [
      {
        field: "firstName",
        headerName: t("FirstName", { ns: ["common", "contacts"] }),
        headerClassName: "super-theme--header",
        flex: 2,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 135,
      },
      {
        field: "lastName",
        headerName: t("LastName", { ns: ["common", "contacts"] }),
        headerClassName: "super-theme--header",
        flex: 2,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 135,
      },
      {
        field: "company",
        headerName: t("Company", { ns: ["common", "contacts"] }),
        headerClassName: "super-theme--header",
        flex: 2,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 130,
      },
      {
        field: "email",
        headerName: t("Email", { ns: ["common", "contacts"] }),
        headerClassName: "super-theme--header",
        flex: 2,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 130,
      },
      {
        field: "phone",
        headerName: t("ContactNumber", { ns: ["common", "contacts"] }),
        headerClassName: "super-theme--header",
        flex: 2,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 130,
      },
      {
        field: "notes",
        headerName: t("Notes", { ns: ["common", "contacts"] }),
        headerClassName: "super-theme--header",
        flex: 2,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 135,
      },
    ],
    [t, i18n]
  );

  const actions = useMemo(
    () => ({ edit: true, delete: true, view: false, add: true }),
    []
  );

  const breadcrumbs = useMemo(
    () => [
      {
        parent: t("Home", { ns: ["home"] }),
        isActive: true,
        parentPath: defaultSite?.defaultSite
          ? "/" + defaultSite?.defaultSite + "/home"
          : "/home",
        children: [
          {
            value: t("Support", { ns: ["contacts"] }),
            path: "#",
            isActive: false,
          },
          {
            value: t("Contacts", { ns: ["contacts"] }),
            path: "/support/contacts",
            isActive: false,
          },
        ],
      },
    ],
    [t]
  );

  const handleDelete = useCallback((row: any) => {
    setSelectedRow(row);
    setConfirmationOpen(true);
  }, []);

  const handleContactDelete = useCallback(() => {
    setDisabled(true);
    setConfirmationOpen(false);
    DeleteContact(selectedRow?.id).then((res: any) => {
      if (res?.status === 204) {
        getContactList();
        showToast(t("contactDeleted", { ns: ["contacts"] }), SUCCESS);
        setDisabled(false);
      } else {
        setDisabled(false);
        showToast(t("wrong", { ns: ["users"] }), ERROR);
      }
    });
  }, [selectedRow, getContactList]);

  const handleAdd = useCallback(() => {
    const emptyForm = {
      id: 0,
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      notes: "",
      company: "",
    };
    setContactValues(emptyForm);
    setDrawerOpen(true);
  }, []);

  const handleEdit = useCallback((row: any) => {
    const editForm = {
      id: row.id,
      firstName: row.firstName,
      lastName: row.lastName,
      email: row.email,
      phone: row.phone,
      notes: row.notes,
      company: row.company,
    };
    setContactValues(editForm);
    setDrawerOpen(true);
  }, []);

  const handleCancel = useCallback(() => {
    setDrawerOpen(false);
  }, []);

  const contactsTableInfo = {
    data: items,
    columns: columns,
    pagination: true,
    paginationOptions: {
      size: [10, 20, 50, 100],
      currentPage: 0,
      pageSize: 50,
    },
    checkBox: false,
    actions: true,
    actionsType: actions,
    search: true,
    filters: true,
    sort: true,
    tableType: "client",
    export: false,
    deleteAll: false,
    columnVisibilityModel: selectedColumn,
    manageColumn: {
      selectedColumn: selectedColumn,
      updateColumns: handleUserColumn,
    },
    exportName: "Contacts",
  };

  const dialogContent = useMemo(
    () => ({
      title: t("deleteTitle", { ns: ["common"] }),
      content: t("deleteContent", { ns: ["common"] }),
      cancel: t("deleteCancel", { ns: ["common"] }),
      ok: t("deleteOk", { ns: ["common"] }),
    }),
    [t]
  );
  const permissions = useSelector((state: any) => state.appState.permissions);
  const hasContactPermission = React.useMemo(() => {
    return {
      Create: permissions.contacts?.create,
      Delete: permissions.contacts?.delete,
      Edit: permissions.contacts?.edit,
      View: permissions.contacts?.read,
    };
  }, [permissions]);
  return {
    breadcrumbs,
    contactsTableInfo,
    confirmationOpen,
    showLoader,
    handleDelete,
    handleContactDelete,
    disabled,
    dialogContent,
    selectedRow,
    handleCancel,
    handleAdd,
    drawerOpen,
    setConfirmationOpen,
    setDrawerOpen,
    contactValues,
    hasContactPermission,
    handleEdit,
    getContactList,
  };
};

export default ContactsHandler;
