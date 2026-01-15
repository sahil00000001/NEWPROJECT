import Checkbox from "@mui/material/Checkbox";
import { GridColDef } from "@mui/x-data-grid";
import React, { useMemo, useRef } from "react";
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import dataPointsSignalHandler from "./DataPointsSignalHandler";
import { FocusAssetEndpoint } from "../../providers/AssetRegisterProviders";
import { showToast } from "../../../../../components/toast/Toast";
import { ERROR } from "../../../../../core/constants/AppConstants";

const dataPointsHandler = (assetId: number) => {
  const siteId = useSelector((store: any) => store.appState).defaultSiteID;
  const assetIdRef = useRef<number>(assetId);
  assetIdRef.current = assetId;

  const { dataPoints } = dataPointsSignalHandler(assetId, siteId);

  const { t } = useTranslation(["common", "assetDetails"]);

  const [dataPointsList, setDataPointsList] = useState<any[]>([]);
  const datapointsList = useRef<any[]>(dataPointsList);
  datapointsList.current = dataPointsList;

  useEffect(() => {
    setDataPointsList(dataPoints);
  }, [dataPoints]);

  const handleToogleFocus = (id: number) => {
    const endpoint = datapointsList.current.filter((ep) => ep.id === id)[0];
    setDataPointsList((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, focus: !item.focus } : item
      )
    );
    FocusAssetEndpoint({
      endpointId: id,
      assetId: assetIdRef.current,
      isFocus: !endpoint.focus,
    })
      .then((res) => {
        if ((!res) || (res?.status !== 200)) {
          throw new Error(`Error Focusing`);
        }
        return res;
      })
      .catch(() => {
        showToast(t("failedFocusEndpoint", { ns: ["assetDetails"] }) + ` - ${endpoint.tag}`, ERROR);
        setDataPointsList((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, focus: endpoint.focus } : item
          )
        );
      });
  };

  const dataPointsColumns: GridColDef[] = useMemo(
    () => [
      {
        field: "endPointName",
        headerName: t("endPointName", { ns: ["assetDetails"] }),
        headerClassName: "super-theme--header",
        sortable: true,
        flex: 3,
        filterable: false,
        disableColumnMenu: true,
      },
      {
        field: "description",
        headerName: t("description", { ns: ["assetDetails"] }),
        headerClassName: "super-theme--header",
        sortable: true,
        flex: 1,
        filterable: false,
        disableColumnMenu: true,
      },
      {
        field: "source",
        headerName: t("source", { ns: ["assetDetails"] }),
        headerClassName: "super-theme--header",
        sortable: true,
        flex: 1,
        filterable: false,
        disableColumnMenu: true,
      },
      {
        field: "currentValue",
        headerName: t("currentValue", { ns: ["assetDetails"] }),
        headerClassName: "super-theme--header",
        sortable: true,
        flex: 1,
        filterable: false,
        disableColumnMenu: true,
      },
      {
        field: "focus",
        headerName: t("focus", { ns: ["assetDetails"] }),
        headerClassName: "super-theme--header",
        sortable: false,
        flex: 1,
        filterable: false,
        disableColumnMenu: true,
        renderCell(params: any) {
          const checked = params?.value;
          return React.createElement(
            "div",
            {
              style: {
                display: "flex",
                alignItems: "center",
                height: "100%",
              },
            },
            React.createElement(Checkbox, {
              checked,
              onChange: () => handleToogleFocus(params?.row?.id),
            })
          );

        },
      },
    ],
    [t]
  );

  const tableInfo = useRef({
    data: dataPointsList,
    columns: dataPointsColumns,
    pagination: true,
    paginationOptions: {
      size: [10, 20, 50, 100],
      currentPage: 0,
      pageSize: 10,
    },
    actions: false,
    search: true,

    sort: true,
    tableType: "client",
    export: false,
    deleteAll: false,
  });
  tableInfo.current.data = dataPointsList;

  return {
    tableInfo,
  };
};

export default dataPointsHandler;
