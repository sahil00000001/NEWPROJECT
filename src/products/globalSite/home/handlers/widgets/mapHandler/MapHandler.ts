import { useState, useEffect, useMemo } from "react";
import { MarkerData } from "../../../model/HomeInterface";
import { CompareSite, GetSites } from "../../../providers/HomeProviders";

const MapHandler = () => {
  const [markers, setMarkers] = useState<MarkerData[]>([]);
  const [selectedSite, setSelectedSite] = useState<MarkerData | null>(null);
  const [selectedSites, setSelectedSites] = useState<MarkerData[]>([]);
  const [geoJsonData, setGeoJsonData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [date, setDate] = useState(new Date());
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isCompareDialogOpen, setIsCompareDialogOpen] = useState(false);
  const [dialogSelectedSite, setDialogSelectedSite] = useState<any>(null);
  const [sitesToCompare, setSitesToCompare] = useState<any[]>([]);
  const [isMapReady, setIsMapReady] = useState(false);
  const [selectedCompareSites, setSlectedCompareSites] = useState<MarkerData[]>(
    []
  );

  const countryStyles = {
    default: {
      color: "#E3470E",
      weight: 1,
      fillColor: "#E3470E",
      fillOpacity: 0.3,
      opacity: 1,
    },
    selected: {
      color: "#E3470E",
      weight: 1,
      fillColor: "#E3470E",
      fillOpacity: 0.3,
      opacity: 1,
    },
    unselected: {
      fillOpacity: 0,
      weight: 0.5,
      color: "#888",
    },
  };

  useEffect(() => {
    // Load GeoJSON data
    fetch(
      ""
    )
      .then((response) => response.json())
      .then((data) => setGeoJsonData(data))
      .catch((error) => console.error("Error loading GeoJSON:", error));
  }, []);

  useEffect(() => {
    const fetchMarkers = async () => {
      setIsLoading(true);
      try {
        const response = await GetSites();
        const siteData = response.data;
        setMarkers(Array.isArray(siteData) ? siteData : []);
        setSelectedSites(Array.isArray(siteData) ? siteData : []);
        setDate(new Date());
      } catch (error) {
        console.error("Error fetching markers data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMarkers();
  }, []);

  const handleToggleSelection = (site: MarkerData) => {
    setSelectedSites((prevSites) =>
      prevSites.some((s) => s.siteName === site.siteName)
        ? prevSites.filter((s) => s.siteName !== site.siteName)
        : [...prevSites, site]
    );
  };

  const onEachCountry = (feature: any, layer: any) => {
    const countryCode = feature.properties.ISO_A2;
    const marker = markers.find((m) => m.countryCode === countryCode);

    if (marker) {
      const isSelected = selectedSites?.some(
        (s) => s.countryCode === countryCode
      );
      layer.setStyle(
        isSelected ? countryStyles.selected : countryStyles.default
      );
    } else {
      layer.setStyle(countryStyles.unselected);
    }

    layer.on({
      click: () => {
        const relatedMarker = markers.find(
          (m) => m.countryCode === countryCode
        );
        if (relatedMarker) {
          handleToggleSelection(relatedMarker);
        }
      },
    });
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsMapReady(true);
    }, 2000);

    return () => clearTimeout(timer);
  }, [markers, geoJsonData]);

  const handleOpenDialog = () => {
    setIsDialogOpen(true);
    setSelectedSite(null);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setDialogSelectedSite(null);
    setSitesToCompare([]);
  };

  const handleOpenCompareDialog = () => {
    if (sitesToCompare.length >= 2 && sitesToCompare.length <= 3) {
      setIsCompareDialogOpen(true);
      CompareSite(selectedCompareSites).then((res: any) => {
        if (res?.data) {
          setSitesToCompare(res.data);
        } else {
          setSitesToCompare([]);
        }
      });
    }
  };

  const handleCloseCompareDialog = () => {
    setIsCompareDialogOpen(false);
    setSitesToCompare([]);
    setDialogSelectedSite(null);
  };

  const handleToggleCompare = (site: any) => {
    setSitesToCompare((prevSites) => {
      const exists = prevSites.some((s) => s.siteName === site.siteName);
      let updatedSites;

      if (prevSites.length >= 3 && !exists) {
        updatedSites = prevSites;
      } else if (exists) {
        updatedSites = prevSites.filter((s) => s.siteName !== site.siteName);
      } else {
        updatedSites = [...prevSites, site];
      }
      const updatedSitesString = updatedSites.map((s) => s.siteName).join(",");
      setSlectedCompareSites(updatedSitesString as any);

      return updatedSites;
    });
  };

  const geoJsonKey = useMemo(
    () =>
      Array.isArray(selectedSites)
        ? selectedSites.map((s: any) => s.siteName).join(",")
        : "",
    [selectedSites]
  );

  return {
    markers,
    selectedSite,
    selectedSites,
    geoJsonData,
    isLoading,
    countryStyles,
    date,
    geoJsonKey,
    isMapReady,
    dialogSelectedSite,
    isCompareDialogOpen,
    isDialogOpen,
    sitesToCompare,
    selectedCompareSites,
    handleToggleCompare,
    handleCloseCompareDialog,
    handleOpenCompareDialog,
    handleCloseDialog,
    handleOpenDialog,
    setSelectedSite,
    handleToggleSelection,
    onEachCountry,
    setDialogSelectedSite,
  };
};

export default MapHandler;
