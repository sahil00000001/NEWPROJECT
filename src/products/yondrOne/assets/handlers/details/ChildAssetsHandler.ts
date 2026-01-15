import { useCallback, useEffect, useState } from "react";
import { ChildAssetsList } from "./../../providers/AssetRegisterProviders";
import {
  ITableInfo,
  IData,
  IAsset,
  ParentAssetList,
  ISortOption,
} from "./../../modal/AssetsInterface";
import { GridColDef } from "@mui/x-data-grid";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { PayloadType } from "./../../modal/AssetsInterface";
import { useLocation } from "react-router-dom";

const ChildAssetsHandler = ({ runEffects = false }) => {
  const { t } = useTranslation(["common", "assetregister"]);
  const defaultSite = useSelector((store: any) => store.appState);
  const urlLocation = useLocation();
  const currentLocation = urlLocation.pathname?.split("/")[1];
  const [payload, setPayload] = useState<any>({
    siteName:
      localStorage.getItem("siteName") ||
      currentLocation ||
      defaultSite?.defaultSite,
    pageNumber: 1,
    pageSize: 10,
    sortOrder: "asc",
    sortColumn: "assetName",
    searchQuery: "",
  });
  const searchParams = new URLSearchParams(window.location.search);
  const [items, setItems] = useState<IData[]>([]);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [parentAssetList] = useState<ParentAssetList[]>([]);
  const [childAssetCount, setChildAssetCount] = useState<number>(0);
  const [paginationOptions, setPaginationOptions] = useState({
    size: [10, 20, 50, 100],
    currentPage: 0,
    pageSize: 10,
  });

  const [sorting, setSorting] = useState({
    sortOrder: "asc",
    sortColumn: "assetName",
  });

  const columns: GridColDef[] = [
    {
      field: "assetName",
      headerName: t("assetName", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 2.5,
      filterable: false,
      disableColumnMenu: true,
    },
    {
      field: "assetCondition",
      headerName: t("assetCondition", { ns: ["assetregister"] }),
      headerClassName: "super-theme--header",
      sortable: true,
      flex: 2.5,
      filterable: false,
      disableColumnMenu: true,
    },
  ];

  const actions = {
    edit: true,
    delete: true,
    view: false,
    add: true,
  };

  const [assetsTableInfo, setAssetsTableInfo] = useState<ITableInfo>({
    data: items,
    totalCount: 0,
    columns: columns,
    pagination: true,
    paginationOptions: {
      size: [10, 20, 50, 100],
      currentPage: 0,
      pageSize: 10,
    },
    checkBox: false,
    actions: false,
    actionsType: actions,
    search: true,
    filters: true,
    sort: true,
    sortOptions: <ISortOption>{
      sortOrder: "asc",
      sortColumn: "assetName",
    },
    tableType: "server",
    export: false,
    deleteAll: false,
  });

  const getAssetsList = useCallback((fetchPayload: PayloadType) => {
    ChildAssetsList(fetchPayload)
      .then((res: any) => {
        setTotalCount(res?.data?.totalCount || 0);

        if (res?.data?.assetDetails) {
          const assetWithId = res.data.assetDetails.map(
            (asset: IAsset, index: number) => ({
              ...asset,
              fieldId: index + 1,
            })
          );
          setItems(assetWithId);
          setChildAssetCount(res?.data?.totalCount || 0);
          setAssetsTableInfo((prev) => ({
            ...prev,
            data: assetWithId,
            totalCount: res.data.totalCount || 0,
          }));
        } else {
          setItems([]);
          setAssetsTableInfo((prev) => ({
            ...prev,
            data: [],
            totalCount: 0,
          }));
        }
      })
      .catch((_error) => {
        setItems([]);
        setTotalCount(0);
      });
  }, []);

  const handleTableChanges = (tableChanges: any, event: string) => {
    if (event === "sort") {
      const sortOrder = tableChanges?.field
        ? tableChanges?.sort || "asc"
        : payload?.sortOrder;
      const sortColumn = tableChanges?.field || payload?.sortColumn;

      setSorting((prev: any) => ({
        ...prev,
        sortOrder,
        sortColumn,
      }));

      setPayload((prev: any) => ({
        ...prev,
        sortOrder,
        sortColumn,
      }));
    }

    if (event === "pagination" && tableChanges?.pageSize) {
      // Handle pagination changes
      setPayload((prev: any) => ({
        ...prev,
        pageNumber: tableChanges?.page + 1,
        pageSize: tableChanges?.pageSize,
      }));
      setPaginationOptions((prev: any) => ({
        ...prev,
        currentPage: tableChanges?.page,
        pageSize: tableChanges?.pageSize,
      }));
    }

    if (event === "search") {
      // Handle search changes
      setPayload((prev: any) => ({
        ...prev,
        searchQuery:
          typeof tableChanges === "string" ? tableChanges?.trim() : "",
        pageNumber: 1,
      }));
    }

    // Construct final payload for API call
    const assetId = Number(searchParams.get("assetId"));
    const payloadData = {
      siteName: localStorage.getItem("siteName") || defaultSite?.defaultSite,
      pageNumber:
        event === "search"
          ? 1
          : tableChanges?.page !== undefined
          ? tableChanges.page + 1
          : payload.pageNumber,
      pageSize: tableChanges?.pageSize || payload.pageSize,
      sortOrder:
        event === "sort" ? tableChanges?.sort || "asc" : payload.sortOrder,
      sortColumn:
        event === "sort"
          ? tableChanges?.field || payload.sortColumn
          : payload.sortColumn,
      searchQuery:
        typeof tableChanges === "string"
          ? tableChanges?.trim()
          : payload?.searchQuery?.trim(),
      assetId: assetId,
    };
    // Call API based on event type
    if (event === "sort" || event === "pagination" || event === "search") {
      getAssetsList(payloadData);
    } else if (runEffects) {
      getAssetsList(payload);
    }
  };

  useEffect(() => {
    const assetId = Number(searchParams.get("assetId"));
    const initialPayload = {
      ...payload,
      assetId,
      siteName: defaultSite?.defaultSite,
    };
    getAssetsList(initialPayload);
  }, [defaultSite?.defaultSite]);

  return {
    items,
    assetsTableInfo,
    parentAssetList,
    totalCount,
    payload,
    paginationOptions,
    sorting,
    childAssetCount,
    handleTableChanges,
  };
};

export default ChildAssetsHandler;
