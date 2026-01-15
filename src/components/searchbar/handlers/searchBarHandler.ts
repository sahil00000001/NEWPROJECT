import { useEffect, useState, useCallback, UIEvent, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { RootState } from "../../../store/Store";

import { useConfig } from "../../../config/ConfigProvider";
import { DisplayTextSplit, LoadMoreResult, SearchItemType, SearchResult } from "../models/searchbarInterface";
import { SearchItemList } from "../providers/searchbarProvider";

const itemsPerPage = 4;
const searchLength = 3;
const delay = 500;

const splitDisplayText = (option: SearchResult): DisplayTextSplit => {
  const name = option.name || "";
  if (option.type === "Ticket") {
    return {
      first: option.id.toString(),
      second: name ? ` - ${name}` : "",
    };
  }
  const [firstPart, ...rest] = name.split(" - ");
  const secondPart = rest.length ? rest.join(" - ") : "";
  return {
    first: firstPart,
    second: secondPart ? ` - ${secondPart}` : "",
  };
};

const loadMoreItems = (
  allResults: SearchResult[],
  type: SearchItemType,
  page: number,
  hasMore: boolean
): LoadMoreResult => {
  if (!hasMore) return { newItems: [], hasMoreItems: false };
  const items = allResults.filter((item) => item.type === type);
  const itemsToReturn = items.slice(page * itemsPerPage, (page + 1) * itemsPerPage);
  return {
    newItems: itemsToReturn,
    hasMoreItems: (page + 1) * itemsPerPage < items.length,
  };
};


export const useSearchbarHandler = () => {
  const { t } = useTranslation(["common", "search"]);
  const currentSiteId = useSelector(
    (state: RootState) => state?.appState?.currentSiteId
  );
  const defaultSite = useSelector((state: RootState) => state.appState);
  const [inputValue, setInputValue] = useState<string>("");
  const [options, setOptions] = useState<SearchResult[]>([]);
  const [ticketPage, setTicketPage] = useState<number>(1);
  const [assetPage, setAssetPage] = useState<number>(1);
  const [hasMoreTickets, setHasMoreTickets] = useState<boolean>(true);
  const [hasMoreAssets, setHasMoreAssets] = useState<boolean>(true);
  const [allResults, setAllResults] = useState<SearchResult[]>([]);
  const [showNoResults, setShowNoResults] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const { config } = useConfig();
  
  // Refs to track scroll positions
  const ticketScrollRef = useRef<number>(0);
  const assetScrollRef = useRef<number>(0);

  const resetSearchState = useCallback(() => {
    setOptions([]);
    setAllResults([]);
    setTicketPage(1);
    setAssetPage(1);
    setHasMoreTickets(true);
    setHasMoreAssets(true);
    setShowNoResults(false);
    ticketScrollRef.current = 0;
    assetScrollRef.current = 0;
  }, []);

  const handleItemSelect = useCallback(
    (option: SearchResult | null) => {
      if (!option) return;
  
      
      const route =
        option.type === "Ticket"
          ? `${option?.isV2Ticket ? config.ticketURL.replace(
              "{defaultsite}",
              defaultSite?.defaultSite || ""
            ) : config.ticketURLV1}/${option.id}?siteName=${defaultSite?.defaultSite}`
          : `${config.assetURL.replace(
              "{defaultsite}",
              defaultSite?.defaultSite || ""
            )}${option.id}&siteName=${defaultSite?.defaultSite}`;
      window.open(route, "_blank");
      setInputValue("");
      setIsOpen(false); 
    },
    [config, defaultSite?.defaultSite]
  );

  const loadInitialResults = useCallback(async (query: string): Promise<void> => {
  const trimmedQuery = query.trim();
  const siteId = Number(currentSiteId);
  if (!siteId || !Number.isInteger(siteId) || siteId <= 0 || trimmedQuery.length < searchLength) {
    return;
  }
  setShowNoResults(false);
  try {
    const result = await SearchItemList({
      SiteId: siteId,
      SearchQuery: trimmedQuery,
    });
    const newItems: SearchResult[] = result?.data || [];
    setAllResults(newItems);
    if (!newItems.length) {
      setOptions([]);
      setShowNoResults(true);
      setIsOpen(true);
      return;
    }

    const byType = (type: SearchItemType) => newItems.filter(item => item.type === type);
    const sliceItems = (items: SearchResult[]) => items.slice(0, itemsPerPage);

    const tickets = byType("Ticket");
    const assets = byType("Asset");

    setOptions([...sliceItems(tickets), ...sliceItems(assets)]);
    setHasMoreTickets(tickets.length > itemsPerPage);
    setHasMoreAssets(assets.length > itemsPerPage);
    setIsOpen(true);
  } catch {
    setOptions([]);
    setAllResults([]);
    setHasMoreTickets(false);
    setHasMoreAssets(false);
    setShowNoResults(true);
    setIsOpen(true);
  }
}, [currentSiteId]);

  const loadMoreTickets = useCallback(() => {
    const { newItems, hasMoreItems } = loadMoreItems(
      allResults,
      "Ticket",
      ticketPage,
      hasMoreTickets
    );

    if (newItems.length > 0) {
      setOptions((prev) => {
        // Find the last ticket index
        let lastTicketIndex = -1;
        for (let i = prev.length - 1; i >= 0; i--) {
          if (prev[i].type === "Ticket") {
            lastTicketIndex = i;
            break;
          }
        }
        
        // Insert new tickets right after the last ticket
        const updated = [...prev];
        updated.splice(lastTicketIndex + 1, 0, ...newItems);
        return updated;
      });
      setTicketPage((prev) => prev + 1);
      setHasMoreTickets(hasMoreItems);
    }
  }, [allResults, ticketPage, hasMoreTickets]);

  const loadMoreAssets = useCallback(() => {
    const { newItems, hasMoreItems } = loadMoreItems(
      allResults,
      "Asset",
      assetPage,
      hasMoreAssets
    );

    if (newItems.length > 0) {
      // Assets are always at the end, so just append
      setOptions((prev) => [...prev, ...newItems]);
      setAssetPage((prev) => prev + 1);
      setHasMoreAssets(hasMoreItems);
    }
  }, [allResults, assetPage, hasMoreAssets]);

  const handleInputChange = useCallback((value: string) => {
    setInputValue(value);
    if (value.trim().length > 0) {
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  }, []);

  const handleBlur = useCallback(() => {
      setIsOpen(false);
  }, []);

  const handleFocus = useCallback(() => {
    if (inputValue.trim().length > 0) {
      setIsOpen(true); 
    }
  }, [inputValue]);

  const handleScroll = useCallback(
    (_event: UIEvent<HTMLUListElement>): void => {},
    []
  );

  const handleGroupScroll = useCallback(
    (isTicketGroup: boolean) => {
      return (e: React.UIEvent<HTMLDivElement>) => {
        const container = e.currentTarget;
        
        // Save scroll position
        if (isTicketGroup) {
          ticketScrollRef.current = container.scrollTop;
        } else {
          assetScrollRef.current = container.scrollTop;
        }
        
        const isAtBottom =
          container.scrollTop + container.clientHeight >=
          container.scrollHeight - 5;

        if (isAtBottom) {
          if (isTicketGroup && hasMoreTickets) {
            loadMoreTickets();
          } else if (!isTicketGroup && hasMoreAssets) {
            loadMoreAssets();
          }
        }
      };
    },
    [hasMoreTickets, hasMoreAssets, loadMoreTickets, loadMoreAssets]
  );

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (inputValue.trim() && inputValue.trim().length >= searchLength) {
        resetSearchState();
        loadInitialResults(inputValue);
      } else {
        setOptions([]);
        setAllResults([]);
        setShowNoResults(false);
      }
    }, delay);

    return () => clearTimeout(delayDebounce);
  }, [inputValue, loadInitialResults, resetSearchState]);

  return {
    inputValue,
    options,
    showNoResults,
    hasMoreTickets,
    hasMoreAssets,
    currentSiteId,
    currentSiteName: defaultSite?.defaultSite,
    isOpen, 
    setInputValue,
    handleInputChange,
    handleItemSelect,
    handleScroll,
    handleGroupScroll,
    handleBlur, 
    handleFocus, 
    splitDisplayText,
    ticketScrollRef,
    assetScrollRef,
    t,
  };
};