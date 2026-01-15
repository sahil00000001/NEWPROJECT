import { useEffect, useState } from "react";
import { ComparisonMetricKey, Site } from "../../../model/HomeInterface";
import { CompareSite, GetSites } from "../../../providers/HomeProviders";
import { SelectChangeEvent } from "@mui/material";

const SiteComparisonHandler = (sites: any) => {
  const [selectedSites, setSelectedSites] = useState<Site[]>([]);
  const [availableSites, setAvailableSites] = useState<any>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [loader, setLoader] = useState<boolean>(true);

  useEffect(() => {
    const fetchSites = async () => {
      try {
        const response = await GetSites();
        if (response?.data?.length == 0) {
          return null;
        } else {
          setAvailableSites(response?.data);
        }
      } catch (error) {
        console.error("Error fetching sites:", error);
      }
    };

    fetchSites();
  }, []);

  useEffect(() => {
    setSelectedSites(sites);
    setLoader(false);
  }, [sites]);

  const handleSiteSelection = (
    event: SelectChangeEvent<unknown>,
    index: number
  ) => {
    const updatedSites = [...selectedSites];
    updatedSites[index].siteName = event.target.value as string;
    let selectedCompareSites: string[] = updatedSites.map(
      (site) => site.siteName
    );
    const updatedSitesString = selectedCompareSites.join(",");
    CompareSite(updatedSitesString).then((res: any) => {
      if (res?.data) {
        setLoader(false);
        setSelectedSites(res?.data);
      }
    });
  };

  const formatValue = (
    value: number | string | undefined,
    key: ComparisonMetricKey
  ): string => {
    if (value === null || value === undefined) return "N/A";

    switch (key) {
      case "temperature":
        return `${value}°C`;
      case "humidity":
        return `${value}%`;
      case "currentPUE":
      case "currentDCIE":
        return Number(value).toFixed(2);
      default:
        return value.toString();
    }
  };

  const metrics = [
    { key: "pue", label: "PUE", chip: false },
    { key: "utilityAverage", label: "Utility Average (kW)", chip: false },
    { key: "itLoadAverage", label: "IT Load Average (kW)", chip: false },
    {
      key: "maintenanceTicketCurrentMonth",
      label: "Maintenance Ticket Current Month",
      chip: false,
    },
    {
      key: "maintenanceTicketLastMonth",
      label: "Maintenance Ticket Last Month ",
      chip: false,
    },
    {
      key: "incidentCurrentMonth",
      label: "Incident Current Month",
      chip: false,
    },
    { key: "incidentLastMonth", label: "Incident Last Month", chip: false },
    { key: "outboundAPI", label: "Outbound API", chip: true },
    { key: "pms", label: "PMS", chip: true },
    { key: "bms", label: "BMS", chip: true },
  ];

  const remainingSites = availableSites.filter(
    (site: any) =>
      !selectedSites.some(
        (selectedSite) => selectedSite.siteName === site.siteName
      )
  );

  const handleAddSite = () => {
    if (selectedSites.length < 3) {
      setSelectedSites([
        ...selectedSites,
        {
          siteName: "",
          currentPUE: 0,
          maxMw: 0,
          mwUsage: 0,
          currentDCIE: 0,
          temperature: "",
          humidity: 0,
        },
      ]);
    }
  };
  const handleRemoveSite = () => {
    if (selectedSites.length > 2) {
      setSelectedSites(selectedSites.slice(0, -1));
    }
  };
  const handleSearch = (e: any) => {
    setSearchQuery(e?.target.value);
  };

  return {
    remainingSites,
    metrics,
    searchQuery,
    availableSites,
    selectedSites,
    loader,
    formatValue,
    handleRemoveSite,
    handleSiteSelection,
    setSearchQuery,
    setSelectedSites,
    handleAddSite,
    handleSearch,
  };
};

export default SiteComparisonHandler;
