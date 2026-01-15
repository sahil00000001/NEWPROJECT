import { useState, useEffect, useMemo, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { fetchGlossaryTerms } from "../providers/GlossaryProvider";
import { IData } from "../modal/GlossaryInterface";
import i18n from "../../../../core/i18n/i18n";
import { OVERVIEW } from "../constants/GlossaryConstant";
import { useSelector } from "react-redux";
import React from "react";

const useGlossaryHandler = () => {
  const { t } = useTranslation(["common", "glossary", "support"]);
  const defaultSite = useSelector((store: any) => store.appState);

  const breadcrumbs = useMemo(
    () => [
      {
        parent: t("Home", { ns: ["home"] }),
        parentPath: defaultSite?.defaultSite ? "/"+defaultSite?.defaultSite + "/home" : "/home",
        isActive: true,
        children: [
          {
            value: t("support", { ns: ["glossary"] }),
            path: "#",
            isActive: false,
          },
          {
            value: t("glossary", { ns: ["glossary"] }),
            path: "/support/glossaries",
            isActive: false,
          },
        ],
      },
    ],
    [t, i18n.language]
  );
  const [selectedTab, setSelectedTab] = useState(OVERVIEW);
  const [glossaryData, setGlossaryData] = useState([]);

  const fetchTerms = useCallback(async () => {
    const payload = {
      pageNumber: 1,
      pageSize: 1000,
    };
    try {
      const response = await fetchGlossaryTerms(payload);

      if (
        response &&
        response.glossaries &&
        Array.isArray(response.glossaries)
      ) {
        const sortedGlossaries = response.glossaries.sort(
          (a: IData, b: IData) => {
            return a.termName.localeCompare(b.termName);
          }
        );
        setGlossaryData(sortedGlossaries);
      } else {
        setGlossaryData([]);
      }
    } catch (error) {
      setGlossaryData([]);
    }
  }, []);

  useEffect(() => {
    fetchTerms();
  }, [fetchTerms]);

  const handleChange = (_event: React.SyntheticEvent, newValue: string) => {
    setSelectedTab(newValue);
  };
  const permissions = useSelector((state: any) => state.appState.permissions);
  const hasGlossaryPermission = React.useMemo(() => {
    return {
      Create: permissions.glossary?.create,
      View: permissions.glossary?.read,
      Edit: permissions.glossary?.edit,
      Delete: permissions.glossary?.delete,
    };
  }, [permissions]);
  return {
    glossaryData,
    selectedTab,
    handleChange,
    fetchTerms,
    breadcrumbs,
    hasGlossaryPermission,
  };
};

export default useGlossaryHandler;
