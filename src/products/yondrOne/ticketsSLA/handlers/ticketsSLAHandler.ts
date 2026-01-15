import { useEffect, useMemo, useState } from "react";
import { TicketesSLAList } from "../providers/ticketsSLAProviders";
import {
  Column,
  ITableInfo,
  ITicketsSLAData,
} from "../models/ticketsSLAInterface";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import i18n from "../../../../core/i18n/i18n";
import { VISIBLE_COLUMNS } from "../constants/ticketsSLAConstants";
import { palette } from "../../../../theme/palette";

const colors = palette();

const useTicketsSLA = () => {
  const defaultSite = useSelector((store: any) => store.appState);
  const [selectedColumn, _setSelectedColumn] = useState<any>(VISIBLE_COLUMNS);
  const { t } = useTranslation(["AllTickets", "common"]);

  const breadcrumbs = useMemo(
    () => [
      {
        parent: t("Home", { ns: ["home"] }),
        parentPath: defaultSite?.defaultSite
          ? "/" + defaultSite?.defaultSite + "/home"
          : "/home",
        isActive: true,
        children: [
          {
            value: t("tickets", { ns: ["AllTickets"] }),
            path: "#",
            isActive: false,
          },
          {
            value: t("ticketsSLA", { ns: ["AllTickets"] }),
            path: "/tickets/tickets-sla",
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language]
  );

  useEffect(() => {
    if (defaultSite?.defaultSiteID) {
      getTicketesSLAList();
    }
  }, [defaultSite?.defaultSiteID]);

  function getTicketesSLAList() {
    TicketesSLAList(defaultSite?.defaultSiteID).then((res) => {
      const rows: ITicketsSLAData[] = [];
      for (let i = 0; i < res?.data.length; i++) {
        let row = res?.data[i];
        rows.push({
          ...row,
          id: i,
          createdTime: row?.createdTime?.substring(0, 19),
          resolvedTime: row?.resolvedTime?.substring(0, 19),
        });
      }
      setTableInfo((prev) => ({ ...prev, data: rows }));
    });
  }

  const columns: Column[] = useMemo(
    () => [
      {
        field: "ticketId",
        headerName: t("ticketId", { ns: ["AllTickets"] }),
        headerClassName: "super-theme--header",

        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 150,
      },
      {
        field: "owner",
        headerName: t("owner", { ns: ["AllTickets"] }),
        headerClassName: "super-theme--header",

        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 250,
      },
      {
        field: "description",
        headerName: t("Description", { ns: ["AllTickets"] }),
        headerClassName: "super-theme--header",

        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 300,
      },
      {
        field: "createdTime",
        headerName: t("createdTime", { ns: ["AllTickets"] }),
        headerClassName: "super-theme--header",

        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 200,
        date: true,
        dateConfig: {
          showTime: true,
        },
      },
      {
        field: "resolvedTime",
        headerName: t("resolvedTime", { ns: ["AllTickets"] }),
        headerClassName: "super-theme--header",

        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 200,
        date: true,
        dateConfig: {
          showTime: true,
        },
      },
      {
        field: "riskLevelLimit",
        headerName: t("riskLevelLimit", { ns: ["AllTickets"] }),
        headerClassName: "super-theme--header",

        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 150,
      },
      {
        field: "sla",
        headerName: t("sla", { ns: ["AllTickets"] }),
        headerClassName: "super-theme--header",

        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 200,
        unhideable: true,
      },
      {
        field: "timeliness",
        headerName: t("timeliness", { ns: ["AllTickets"] }),
        headerClassName: "super-theme--header",

        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 200,
      },
      {
        field: "slaStatus",
        headerName: t("slaStatus", { ns: ["AllTickets"] }),
        headerClassName: "super-theme--header",

        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        width: 100,
        chip: true,
        options: {
          OK: {
            name: "PASS",
            color: colors.chipColor.success,
          },
          FAIL: {
            name: "FAIL",
            color: colors.chipColor.fail,
          },
          OPEN: {
            name: "OPEN",
            color: colors.chipColor.warning,
          },
        },
      },
      {
        field: "hseIncident",
        headerName: t("hseIncident", { ns: ["AllTickets"] }),
        headerClassName: "super-theme--header",
        flex: 1,
        filterable: false,
        sortable: true,
        disableColumnMenu: true,
        minWidth: 150,
        resizable: false,
      },
    ],
    [t, i18n.language]
  );

  const [tableInfo, setTableInfo] = useState<ITableInfo>({
    data: [],
    columns: columns,
    id: "id",
    groupBy: "sla",
    searchConfig: {
      search: true,
    },
    manageColumnConfig: {
      manageColumn: true,
      type: "ticketsSLA",
    },
    sort: true,
    initialSort: { field: "createdTime", sort: "desc" },
    exportConfig: {
      export: false,
    },
    pagination: true,
    paginationOptions: {
      size: [10, 20, 50, 100],
      currentPage: 0,
      pageSize: 50,
    },
    columnVisibilityModel: selectedColumn,
  });

  useEffect(() => {
    setTableInfo((prev) => ({
      ...prev,
      columns: columns,
    }));
  }, [columns]);

  return {
    tableInfo,
    breadcrumbs,
  };
};

export default useTicketsSLA;
