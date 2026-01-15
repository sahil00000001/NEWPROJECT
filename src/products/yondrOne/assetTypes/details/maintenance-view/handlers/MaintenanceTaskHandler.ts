import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import i18n from "../../../../../../core/i18n/i18n";
import { TASKLIST } from "../constants/ManagementConstant";

import React from "react";
import { TaskGroupData } from "../../task-group/model/TaskGroupInterface";
import { MAINTENANCE_TASK_PAYLOAD } from "../../task-list/constants/TaskListConstants";
import { useSelector } from "react-redux";

const MaintenanceTaskHandler = () => {
  const defaultSite = useSelector((store: any) => store.appState);
  const { t } = useTranslation(["common", "glossary", "support"]);
  const breadcrumbs = useMemo(
    () => [
      {
        parent: t("Home", { ns: ["home"] }),
        parentPath: defaultSite?.defaultSite ? "/"+defaultSite?.defaultSite + "/home" : "/home",
        isActive: true,
        children: [
          {
            value: t("Maintenance", { ns: ["maintenanceTasks"] }),
            path: "#",
            isActive: false,
          },
          {
            value: t("MaintenanceTasks", { ns: ["maintenanceTasks"] }),
            path: "/support/glossaries",
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language]
  );
  const [selectedTab, setSelectedTab] = useState(TASKLIST);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [initialValue, setInitialValue] = useState<TaskGroupData | {}>({});
  const handleChange = (_event: React.SyntheticEvent, newValue: string) => {
    setSelectedTab(newValue);
  };
  const handleAdd = (expand: boolean) => {
    let initialUserFormState = MAINTENANCE_TASK_PAYLOAD;
    setInitialValue(initialUserFormState);
    setDrawerOpen(expand);
  };

  return {
    initialValue,
    drawerOpen,
    setDrawerOpen,
    handleAdd,
    selectedTab,
    handleChange,
    breadcrumbs,
  };
};

export default MaintenanceTaskHandler;
