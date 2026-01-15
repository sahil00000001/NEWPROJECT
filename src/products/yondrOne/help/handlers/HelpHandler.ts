import { useEffect, useMemo, useState } from "react";
import { GridColDef } from "@mui/x-data-grid";
import { useTranslation } from "react-i18next";
import { HelpList } from "../providers/HelpProvider";
import { useSelector } from "react-redux";
import React from "react";

const HelpHandler = () => {
  const defaultSite = useSelector((store: any) => store.appState);
  const { t } = useTranslation(["common", "Help"]);
  const [items, setItems] = useState([]);
  const [showLoader, setShowLoader] = useState(false);
  const helpPermission = useSelector((store: any) => store.appState)
    ?.permissions;
  const hasHelpPermission = React.useMemo(() => {
    return {
      view: helpPermission.help?.read,
    };
  }, [helpPermission]);
  useEffect(() => {
    getHelpList();
  }, []);

  const getHelpList = async () => {
    setShowLoader(true);
    try {
      const res = await HelpList();
      const contactWithData = res?.data?.map((data: any) => ({
        ...data,
        id: data.id,
      }));
      setItems(contactWithData);
    } catch (error) {
      console.log(error);
    } finally {
      setShowLoader(false);
    }
  };

  const columns: GridColDef[] = useMemo(
    () => [
      {
        field: "what",
        headerName: t("DocumentName", { ns: "helps" }),
        headerClassName: "super-theme--header",
        flex: 2,
        disableColumnMenu: true,
        width: 135,
      },
    ],
    [t]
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
            value: t("Support", { ns: ["helps"] }),
            path: "#",
            isActive: false,
          },
          {
            value: t("Help", { ns: ["helps"] }),
            path: "/support/help",
            isActive: false,
          },
        ],
      },
    ],
    [t]
  );

  const helpTableInfo = {
    data: items,
    columns: columns,
    pagination: true,
    paginationOptions: {
      size: [10, 20, 50, 100],
      currentPage: 0,
      pageSize: 50,
    },
    checkBox: false,
    search: true,
    filters: false,
    sort: true,
    tableType: "client",
    export: false,
    deleteAll: false,
    exportName: "Contacts",
  };

  return {
    breadcrumbs,
    helpTableInfo,
    showLoader,
    getHelpList,
    hasHelpPermission,
  };
};

export default HelpHandler;
