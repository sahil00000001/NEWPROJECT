import React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import i18n from "../../../../core/i18n/i18n";
import { useSelector } from "react-redux";
import { RootState } from "../../../../store/Store";
import {
  AssetRegisterChildList,
  AssetRegisterParentList,
} from "../provider/AssetRegisterProvider";
import { ColDef } from "../../../../components/table/components/CollapsibleTable/constants/CollapsibleTableConstants";
import {
  createAssetRegisterColumns, 
  DEFAULT_PAGINATION,
  VISIBLE_COLUMN,
  API_EXPORT_TO_EXCEL,
} from "../constants/assetRegisterConstants";
import { useDebounced } from "../../../../components/table/components/CollapsibleTable/handler/ExecuteWithCooldown";

const useAssetRegisterHandler = () => {
  const { t } = useTranslation(["maintenanceTasks", "common"]);
  const defaultSite = useSelector((store: RootState) => store.appState);

  const columns: ColDef[] = useMemo(() => {
    return createAssetRegisterColumns(t).map((col: { field: string; }) =>
      col.field === "assetPurchasePrice"
        ? { ...col, headerName: t("Purchase Price", { ns: ["maintenanceTasks"] }) + " (" + defaultSite.currencySymbol +")"}
        : col
    );
  }, [t, i18n.language, defaultSite.currencySymbol]);
  
  const [data, setData] = useState([]);
  const totalCount = useRef(0);
  const [showColumns, setShowColumns] = useState(VISIBLE_COLUMN);
  const [searchTerm, setSearchTerm] = useState("");
  const [pagination, setPagination] = useState(DEFAULT_PAGINATION);
  const debouncedSetSearchTerm = useDebounced(setSearchTerm, 500);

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
            value: t("Assets", { ns: ["maintenanceTasks"] }),
            path: "#",
            isActive: false,
          },
          {
            value: t("Asset Register", { ns: ["maintenanceTasks"] }),
            path: "/maintenance/maintenance-task",
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language]
  );
  const permissions = useSelector((state: any) => state?.appState?.permissions);
  // Permission check in handler
    const hasAssetRegisterPermission = React.useMemo(() => {
        return {
          View: permissions.assetRegister?.read,
        };
      }, [permissions]);
    const getParentAssetsList = () => {
    const payload = {
      siteId: defaultSite?.defaultSiteID,
      pageNumber: pagination.page + 1,
      pageSize: pagination.rowsPerPage,
      sortOrder: pagination.sortOrder,
      sortColumn: pagination.sortColumn,
      searchQuery: searchTerm,
    };
    AssetRegisterParentList(payload).then((res: any) => {
      const newData = res?.data?.assetRegister ?? [];
      totalCount.current = res?.data?.totalCount ?? 0;
      setData(newData);
    });
  };

  const getChildAssetsList = async (id: number) => {
    const payload = {
      id: id,
      pageNumber: 1,
      pageSize: 1000,
      sortOrder: "",
      sortColumn: "",
      searchQuery: "",
      siteId: defaultSite?.defaultSiteID,
    };

     try {
      const res: any = await AssetRegisterChildList(payload);
      return res?.data?.assetRegister ?? [];
    } catch (error) {
      console.error("Error fetching assets:", error);
      return [];
    }
  };

  const handleSearchChange = (value: string) => {
  debouncedSetSearchTerm(value);
  setPagination(prev => ({ ...prev, page: 0 }));
};

  const exportPayload = useMemo(() => {
    const payload = {     
        siteId: defaultSite?.defaultSiteID,
        pageNumber: 1,
        pageSize: totalCount.current || 1000, 
        sortOrder: pagination.sortOrder,
        sortColumn: pagination.sortColumn,
        searchQuery: searchTerm,      
    };
    
    return payload;
  }, [defaultSite?.defaultSiteID, pagination.sortOrder, pagination.sortColumn, searchTerm, totalCount.current]);

  const tableInfo = useMemo(() => {
    const info = {
      data: data,
      columns: columns,
      id: "id",
      tableHeaderProps: {
        searchConfig: {
          search: true,
          setSearchTerm: handleSearchChange,
        },
        manageColumnConfig: {
          manageColumn: true,
          columns: columns,
          type: "assetRegister",
          setVisibleColumnPreferences: setShowColumns,
        },
        exportConfig: {
          export: true,
          exportEndpoint: API_EXPORT_TO_EXCEL,
          exportPayload: exportPayload,
          dataLength: data.length,
          exportName: "asset-register",
        }
      },
      paginationProps: {
        paginationData: { ...pagination, totalCount: totalCount.current ?? 0 },
        setPagination: setPagination,
      },
      columnVisibilityModel: showColumns,
    };
    
    return info;
  }, [data, showColumns, pagination, columns, exportPayload]);

  useEffect(() => {
    if (defaultSite?.defaultSiteID) {
      getParentAssetsList();
    }
  }, [defaultSite?.defaultSiteID, searchTerm, pagination]);

  return { tableInfo, breadcrumbs, getChildAssetsList, hasAssetRegisterPermission };
};

export default useAssetRegisterHandler;