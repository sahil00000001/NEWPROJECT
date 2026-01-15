import { useCallback, useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setCurrentSiteId, setSiteName } from "../../../app/redux/AppRedux";
import { useNavigate, useLocation } from "react-router-dom";
import { RootState } from "../../../store/Store";

/**
 * Enhanced hook to handle navigation blocking in React Router v6
 * @param shouldBlock Boolean flag to determine if navigation should be blocked
 * @returns Object with modal state and handlers
 */
export function useBlockNavigation(shouldBlock: boolean) {
  const [showModal, setShowModal] = useState(false);
  const sitesData = useSelector((store: RootState) => store.appState);
  const [pendingPath, setPendingPath] = useState<string | null>(null);
  const [pendingEvent, setPendingEvent] = useState<any>(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const currentPathRef = useRef(location.pathname);
  const siteName = useRef("");

  const handleSiteChange = (siteName: any) => {
    console.log(sitesData);

    const siteId = sitesData?.allSitesId?.find(
      (site: any) => site.name === siteName
    ).id;
    const newSite = { name: siteName, id: siteId };
    console.log(newSite);

    if (!newSite || !newSite.id || !newSite.name) {
      console.error("Invalid site selection");
      return;
    }

    localStorage.setItem("siteName", newSite.name);
    sessionStorage.setItem("currentSiteId", newSite.id.toString());

    // Update Redux state
    dispatch(setSiteName(newSite.name));
    dispatch(setCurrentSiteId(newSite.id));

    const baseURL = `${window.location.origin}/`;
    const path = window.location.pathname;
    const hasAdministration = path?.includes("administration");
    if (hasAdministration) {
      const updatedPath = path?.replace(/^\//, "");
      window.location.href = baseURL + updatedPath;
    } else {
      const updatedPath = path?.replace(/^\/[^\/]+/, "");
      window.location.href = baseURL + newSite.name + updatedPath;
    }
  };

  // Update the current path ref when location changes
  useEffect(() => {
    currentPathRef.current = location.pathname;
  }, [location.pathname]);

  // Handle browser refresh/close with beforeunload
  // useEffect(() => {
  //   const handleBeforeUnload = (e: BeforeUnloadEvent) => {
  //     if (shouldBlock) {
  //       e.preventDefault();
  //       return 'Changes you made may not be saved.';
  //     }
  //   };

  //   if (shouldBlock) {
  //     window.addEventListener('beforeunload', handleBeforeUnload);
  //   }

  //   return () => {
  //     window.removeEventListener('beforeunload', handleBeforeUnload);
  //   };
  // }, [shouldBlock]);

  // Handle link clicks with a global listener
  useEffect(() => {
    if (!shouldBlock) return;

    const handleClick = (e: any) => {
      // Find if a link was clicked
      let element = e.target as HTMLElement;
      let href: string | null = null;
      let isRedirection = false;

      // Traverse up the DOM to find the closest <a> tag
      while (element && !href) {
        const tag = element.tagName.toLowerCase();
        const purpose = element.getAttribute("purpose");

        const isAnchor =
          tag === "a" && element.hasAttribute("href") && purpose !== "export";

        const isRedirectOrSiteChange =
          tag === "li" &&
          (purpose === "redirection" || purpose === "siteChange");

        if (isAnchor || isRedirectOrSiteChange) {
          href = element.getAttribute("href");

          if (isRedirectOrSiteChange) {
            siteName.current =
              purpose === "siteChange" ? e?.target?.innerText ?? "" : "";
            isRedirection = true;
          }

          break;
        }

        element = element.parentElement as HTMLElement;
      }

      // If no link found or it's an external link or anchor, ignore it
      if (
        !isRedirection &&
        (!href ||
          href.startsWith("http") ||
          href.startsWith("#") ||
          href === currentPathRef.current)
      ) {
        return;
      }

      if (isRedirection)
        setPendingEvent({
          type: e.type,
          target: e.target,
          clientX: e.clientX,
          clientY: e.clientY,
          button: e.button,
          buttons: e.buttons,
        });
      // Internal navigation, prevent default and show confirmation
      e.preventDefault();
      e.stopPropagation();
      setPendingPath(href);
      setShowModal(true);
    };

    document.addEventListener("click", handleClick, true);

    return () => {
      document.removeEventListener("click", handleClick, true);
    };
  }, [shouldBlock]);

  // Set up a history state listener to catch programmatic navigation
  useEffect(() => {
    if (!shouldBlock) return;

    // Create a custom event to trigger when navigation is attempted
    const handlePopState = () => {
      if (shouldBlock) {
        // Prevent the navigation by pushing the current path back to history
        window.history.pushState(null, "", currentPathRef.current);

        // Show the confirmation modal
        setShowModal(true);
        setPendingPath(location.pathname);
      }
    };

    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [location.pathname, shouldBlock]);

  // Handle confirming navigation
  const confirmNavigation = useCallback(() => {
    setShowModal(false);
    if (pendingPath) {
      // Use navigate to go to the pending path
      navigate(pendingPath);
    }
    if (pendingEvent && siteName.current) {
      handleSiteChange(siteName.current);
      siteName.current = "";
    }
    if (pendingEvent) {
      const event = new MouseEvent(pendingEvent.type, {
        bubbles: true,
        cancelable: true,
        clientX: pendingEvent.clientX,
        clientY: pendingEvent.clientY,
        button: pendingEvent.button,
        buttons: pendingEvent.buttons,
      });
      setTimeout(() => {
        pendingEvent.target.dispatchEvent(event);
      }, 100);
    }
  }, [navigate, pendingPath, pendingEvent]);

  // Handle canceling navigation
  const cancelNavigation = useCallback(() => {
    setShowModal(false);
    setPendingPath(null);
  }, []);

  return {
    showModal,
    confirmNavigation,
    cancelNavigation,
  };
}
