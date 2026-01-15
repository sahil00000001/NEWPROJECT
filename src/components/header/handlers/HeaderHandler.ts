import { useMsal } from "@azure/msal-react";
import React, { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useTranslation } from "react-i18next";
import {
  setCurrentSiteId,
  setNativeLogin,
  setSiteName,
} from "../../../app/redux/AppRedux";
import { useNavigate } from "react-router-dom";
import { RootState } from "../../../store/Store";
import { useConfig } from "../../../config/ConfigProvider";
import { URL_SEGMENTS, LOCALSTORAGE } from "../constants/ProfileConstants";

const getSiteFromURL = (allSites: any[]): any | null => {
  const pathname = window.location.pathname;
  const pathAfterCom = pathname.startsWith("/")
    ? pathname.substring(1).split("/")[0]
    : "";

  if (
    pathAfterCom &&
    pathAfterCom !== "" &&
    pathAfterCom !== URL_SEGMENTS.ADMINISTRATION
  ) {
    return allSites?.find((site: any) => site.name === pathAfterCom) || null;
  }

  return null;
};

const HeaderHandler = () => {
  const languageData = [
    { code: "en", name: "English" },
    { code: "es", name: "Spanish" },
    { code: "fr", name: "French" },
    { code: "de", name: "German" },
    { code: "zh", name: "Chinese" },
    { code: "ms", name: "Malay" },
  ];

  const dispatch = useDispatch();
  const Navigate = useNavigate();

  const isAdministration = window.location.pathname.includes("/administration");
  const isManageDashboard = window.location.pathname.includes(
    "/administration/dashboards/manage"
  );
  const isWorkflowManagement = window.location.pathname.includes("/workflow");

  const defaultSite = useSelector(
    (store: RootState) => store?.appState.defaultSite
  );
  const allSites = useSelector((store: RootState) => store.appState.allSitesId);
  const CurrentSiteId = useSelector(
    (store: RootState) => store.appState.currentSiteId
  );

  const [open, setOpen] = React.useState<boolean>(false);
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const { instance } = useMsal();
  const { i18n } = useTranslation();
  const [selectedLanguage, setSelectedLanguage] = React.useState<string>(
    i18n.language
  );
  const { accounts } = useMsal();
  const [userName, setUserName] = React.useState<string>("");
  const [userEmail, setUserEmail] = React.useState<string>("");
  const [userRole, setUserRole] = React.useState<string>("");
  const [selectedSite, setSelectedSite] = React.useState<any>(null);
  const { config } = useConfig();
  const ENV = config.environment;
  const hasInitialized = useRef(false);

  useEffect(() => {
    handleUserName();
  }, []);

  const isNullOrEmpty = (value: any): boolean => {
    return value === null || value === undefined || value === "";
  };

  const selectSite = (currentSiteId: number | null): any => {
    if (!allSites || allSites.length === 0) {
      return null;
    }

    // Priority 1: URL site
    const siteFromURL = getSiteFromURL(allSites);
    if (siteFromURL) {
      return siteFromURL;
    }

    // Priority 2: Redux
    if (currentSiteId && currentSiteId > 0) {
      const siteFromRedux = allSites?.find(
        (site: any) => site.id === currentSiteId
      );
      if (siteFromRedux) {
        return siteFromRedux;
      }
    }

    // Priority 3: localStorage
    const storedSiteName = localStorage.getItem(LOCALSTORAGE.SITENAME);
    if (!isNullOrEmpty(storedSiteName)) {
      const siteFromLocalStorage = allSites.find(
        (site: any) => site.name === storedSiteName
      );
      if (siteFromLocalStorage) {
        return siteFromLocalStorage;
      }
    }

    // Priority 4: Default site (token)
    if (!isNullOrEmpty(defaultSite)) {
      const siteFromDefault = allSites.find(
        (site: any) => site.name === defaultSite
      );
      if (siteFromDefault) {
        return siteFromDefault;
      }
    }

    // Priority 5: First site
    return allSites[0];
  };

  const initializeSiteSelection = () => {
    const site = selectSite(CurrentSiteId);

    if (!site || !site.id || !site.name) {
      console.warn("No valid site available for initialization");
      return;
    }

    setSelectedSite(site);
    dispatch(setCurrentSiteId(site.id));
    dispatch(setSiteName(site.name));
    localStorage.setItem(LOCALSTORAGE.SITENAME, site.name);
    hasInitialized.current = true;
  };

  useEffect(() => {
    if (!allSites || allSites.length === 0) return;
    if (hasInitialized.current) return;

    initializeSiteSelection();
  }, [allSites, defaultSite, dispatch, CurrentSiteId]);

  useEffect(() => {
    if (!allSites || allSites.length === 0) return;

    const syncFromURL = () => {
      const pathname = window.location.pathname;
      const siteInURL = pathname.startsWith("/")
        ? pathname.substring(1).split("/")[0]
        : "";

      if (!siteInURL || siteInURL === URL_SEGMENTS.ADMINISTRATION) return;

      const match = allSites.find((site: any) => site.name === siteInURL);
      if (!match) return;

      const current = localStorage.getItem(LOCALSTORAGE.SITENAME);
      if (current !== siteInURL) {
        localStorage.setItem(LOCALSTORAGE.SITENAME, siteInURL);
        dispatch(setSiteName(match.name));
        dispatch(setCurrentSiteId(match.id));
        setSelectedSite(match);
        console.log(`[Tab Sync] siteName updated to: ${siteInURL}`);
      }
    };

    syncFromURL();

    const onFocus = () => syncFromURL();
    const onVisibility = () => {
      if (document.visibilityState === "visible") syncFromURL();
    };

    window.addEventListener("focus", onFocus); // going back on tab
    document.addEventListener("visibilitychange", onVisibility); // changing the tab

    return () => {
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [allSites, dispatch]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        anchorEl &&
        event.target instanceof Element &&
        !anchorEl.contains(event.target) &&
        !event.target.closest(".MuiMenu-root")
      ) {
        setAnchorEl(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [anchorEl]);

  const useremail = accounts[0]?.username;
  const fullName = accounts[0]?.name;

  const handleLanguageToggle = () => setOpen(!open);

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    if (anchorEl) setAnchorEl(null);
    else setAnchorEl(event.currentTarget);
  };

  const handleClose = (event: MouseEvent | React.MouseEvent<HTMLElement>) => {
    if (event.target instanceof Element && anchorEl?.contains(event.target))
      return;
    setAnchorEl(null);
  };

  const logout = () => {
    console.log("header logout");
    localStorage.clear();
    dispatch(setNativeLogin(false));
    if (instance && instance.logout) {
      instance.logout({ onRedirectNavigate: () => false });
    }
    Navigate("/");
  };

  const handleLanguageChange = (language: string) => {
    i18n.changeLanguage(language);
    setSelectedLanguage(i18n.language);
  };

  const handleUserName = () => {
    const token = localStorage.getItem("token");
    if (token) {
      const decodedPayload = JSON.parse(atob(token.split(".")[1]));
      const UserData = JSON.parse(decodedPayload?.nameid);
      setUserRole(UserData?.RoleName);
      setUserEmail(decodedPayload.unique_name);
      setUserName(fullName ?? "");
    } else {
      setUserEmail(useremail);
      setUserName(fullName ?? "");
    }
  };

  const handleNativeLogout = () => {
    dispatch(setNativeLogin(false));
    localStorage.clear();
    Navigate("/");
  };

  const handleSiteChange = (event: any) => {
    const newSite = event.target.value;
    if (!newSite || !newSite.id || !newSite.name) {
      console.error("Invalid site selection");
      return;
    }

    localStorage.setItem(LOCALSTORAGE.SITENAME, newSite.name);

    // Update Redux
    dispatch(setSiteName(newSite.name));
    dispatch(setCurrentSiteId(newSite.id));

    // Update local state
    setSelectedSite(newSite);

    const baseURL = `${window.location.origin}/`;
    const path = window.location.pathname;
    const hasAdministration = path?.includes(URL_SEGMENTS.ADMINISTRATION);
    if (hasAdministration) {
      const updatedPath = path?.replace(/^\//, "");
      window.location.href = baseURL + updatedPath;
    } else {
      const updatedPath = path?.replace(/^\/[^\/]+/, "");
      window.location.href = baseURL + newSite.name + updatedPath;
    }
  };

  const handleManageDashboard = () => {
    Navigate(`${defaultSite}/my-dashboard`);
  };

  return {
    userRole,
    anchorEl,
    selectedLanguage,
    userName,
    userEmail,
    open,
    languageData,
    selectedSite,
    allSites,
    isAdministration,
    isManageDashboard,
    isWorkflowManagement,
    ENV,
    logout,
    handleMenu,
    handleClose,
    handleLanguageChange,
    handleLanguageToggle,
    handleUserName,
    handleNativeLogout,
    handleSiteChange,
    handleManageDashboard,
  };
};

export default HeaderHandler;
