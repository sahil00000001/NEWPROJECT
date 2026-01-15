import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import {
  updateUserPreferences,
  fetchUserPreferences,
} from "../provider/ManageColumnProvider";

const useManageColumnsHandler = ({
  manageColumnConfig: { setColumnPreferences, columns, preferenceType },
}: any) => {
  const [searchColumnQuery, setSearchColumnQuery] = useState("");
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const popperRef = useRef<HTMLDivElement>(null);
  const [columnStates, setColumnStates] = useState<any>([]);
  const [initialColumnStates, setInitialColumnStates] = useState(columnStates);
  const [isSaveDisabled, setIsSaveDisabled] = useState(true);
  const currentSite = useSelector((store: any) => store?.appState);

  useEffect(() => {
    if (currentSite.defaultSiteID && currentSite.defaultSite) {
      getUserPreferences();
    }
  }, [currentSite.defaultSiteID]);

  useEffect(() => {
    const hasChanges =
      JSON.stringify(columnStates) !== JSON.stringify(initialColumnStates);
    setIsSaveDisabled(!hasChanges);
  }, [columnStates, initialColumnStates]);

  const handleToggleList = (event: any) => {
    event?.stopPropagation();
    setAnchorEl(anchorEl ? null : event?.currentTarget);
  };

  const handleClickAway = (event: MouseEvent | TouchEvent) => {
    if (!(event?.target instanceof Element)) return;
    const isAppsIconClick = event?.target?.closest(".icon-custom");
    if (isAppsIconClick) {
      return;
    }
    setSearchColumnQuery("");
    setAnchorEl(null);
  };
  const handleSelectedColumnToggle = (field: string) => {
    const unhideable =
      columns?.filter((column: any) => column?.field === field)[0]
        ?.unhideable ?? false;

    const updatedColumnStates = {
      ...columnStates,
      [field]: unhideable || !columnStates?.[field],
    };
    const checkedColumns = Object.keys(updatedColumnStates)?.filter(
      (key) => updatedColumnStates[key]
    );
    if (checkedColumns?.length === 0) {
      updatedColumnStates[field] = true;
    }
    setColumnStates(updatedColumnStates);
  };
  const handleColumnSave = () => {
    setColumnPreferences(columnStates);
    setInitialColumnStates(columnStates);
    setSearchColumnQuery("");
    handleClickAway(new MouseEvent("click"));

    saveUserPreferences();
  };
  const handleReset = () => {
    setColumnStates(initialColumnStates);
  };

  const saveUserPreferences = () => {
    const payload = {
      siteName: currentSite.defaultSite,
      type: preferenceType,
      columnJson: JSON.stringify(columnStates),
    };
    updateUserPreferences(payload);
  };

  const getUserPreferences = () => {
    const siteName = currentSite.defaultSite;
    const type = preferenceType;
    fetchUserPreferences(siteName, type).then((res) => {
      let parsedColumns = JSON.parse(res?.data ?? "");
      const filteredColumns = getColumnPreferences(parsedColumns);
      if (!filteredColumns.isSame) {
        const payload = {
          siteName: currentSite.defaultSite,
          type: preferenceType,
          columnJson: JSON.stringify(filteredColumns.columnsEnabled),
        };
        updateUserPreferences(payload);
      }
      setColumnStates(filteredColumns.columnsEnabled);
      setInitialColumnStates(filteredColumns.columnsEnabled);
      setColumnPreferences(filteredColumns.columnsEnabled);
    });
  };

  function getColumnPreferences(columnPreference: any) {
    let Newcolumns = columns.reduce(
      (acc: any, column: any) => {
        if (
          !acc.isSame ||
          typeof columnPreference?.[column.field] !== "boolean"
        ) {
          acc.isSame = false;
        } else acc.isSame = true;
        if (!column?.unhideable) {
          let val = columnPreference?.[column.field];
          acc.columnsEnabled[column.field] = val !== false;
        } else {
          acc.columnsEnabled[column.field] = true;
        }
        return acc;
      },
      { columnsEnabled: {}, isSame: true }
    );
    if (!Object.values(Newcolumns.columnsEnabled).includes(true)) {
      var keys = Object.keys(Newcolumns.columnsEnabled);
      Newcolumns.columnsEnabled[keys[keys.length - 1]] = true;
    }
    return Newcolumns;
  }

  return {
    searchColumnQuery,
    setSearchColumnQuery,
    popperRef,
    anchorEl,
    handleToggleList,
    handleClickAway,
    handleReset,
    handleColumnSave,
    isSaveDisabled,
    columnStates,
    handleSelectedColumnToggle,
  };
};

export default useManageColumnsHandler;
