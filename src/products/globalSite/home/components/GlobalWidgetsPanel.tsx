import React, { useState, useEffect } from "react";
import {
  Grid,
  Card,
  CardContent,
  Box,
  LinearProgress,
  Typography,
  styled,
  Tooltip,
} from "@mui/material";
import MapWidget from "./widgets/mapWidget/MapWidget";
import RecentIncident from "./widgets/RecentIncident";
import MaintenanceCompliance from "./widgets/MaintenanceCompliance";
import LeagueTable from "./widgets/LeagueTable";
import { palette } from "../../../../theme/palette";
import NotificationsPanel from "./widgets/NotificationComponent";
import OverviewCard, { OverviewItem } from "./widgets/OverViewCards";
import HomeLayoutHandler from "../handlers/HomeLayoutHandler";
import Footer from "../../../../components/footer/Footer";
import {
  ActiveSite,
  Dashboard_Summary,
} from "../providers/HomeProviders";
import { progressColors } from "../constants/HomeConstants";
import DCIMChatbot from "./DCIMChatbot";

const dummyData: { overview: OverviewItem[] } = {
  overview: [
    { label: "Total Active Sites", value: "..." },
    { label: "Cooling Load", value: "..." },
    { label: "Total Carbon Produced Market (t)", value: "..." },
    { label: "Total Carbon Produced Location (t)", value: "..." },
    { label: "Total Site Load", value: "..." },
    { label: "Total IT Load", value: "..." },
  ],
};

type ProgressColor = "success" | "warning" | "error";

// Custom LinearProgress component for styling both filled and unfilled parts
const CustomLinearProgress = styled(LinearProgress)(
  ({ color }: { color: ProgressColor }) => ({
    height: 10,
    borderRadius: 5,
    [`&.${LinearProgress.name}-colorPrimary`]: {
      backgroundColor: progressColors.track,
    },
    [`& .${LinearProgress.name}-bar`]: {
      borderRadius: 5,
      backgroundColor: progressColors[color] || progressColors.success,
    },
  })
);

const GlobalWidgetsPanel: React.FC = () => {
  const [overviewData, setOverviewData] = useState<OverviewItem[]>(
    dummyData.overview
  );

  // const value = 90.75;

  // Choose color based on value
  const getStatusColor = (value: number): ProgressColor => {
    if (value < 50) return "success"; // Green
    if (value < 100) return "warning"; // Amber
    return "error";
  };

  useEffect(() => {
    const LABELS = {
      ACTIVE_SITES: "Total Active Sites",
      WATER: "Cooling Load",
      CARBON_MARKET: "Total Carbon Produced Market (t)",
      CARBON_LOCATION: "Total Carbon Produced Location (t)",
      CAPACITY: "Total Site Load",
      IT_LOAD: "Total IT Load",
      //DASHBOARD_SUMMARY: "Dashboard Summary",
    };

    const getProgressJSX = (
      value: number,
      _label: string,
      color: ProgressColor,
      Sublable: string
    ) => (
      <Box sx={{ mt: 2 }}>
        <Typography
          sx={{
            color: colors.GlobalWidgets.Black,
            fontWeight: "medium",
            fontSize: "15px",
          }}
        >
          {Sublable} ({value?.toFixed(1)}%)
        </Typography>
        <Tooltip title={`${value?.toFixed(2)}%`}>
          <CustomLinearProgress
            variant="determinate"
            value={value > 100 ? 100 : value}
            color={color}
            sx={{ mt: 1 }}
          />
        </Tooltip>
      </Box>
    );

//Commented old code as we are using Dashboard summary API now (since it has all data in one API)

    // const updateOrAdd = (arr: any, label: any, value: any, JSXValue?: any) => {
    //   const idx = arr.findIndex((item: any) => item.label === label);
    //   if (idx !== -1) {
    //     arr[idx].value = value;
    //     if (JSXValue) arr[idx].JSXValue = JSXValue;
    //   } else {
    //     arr.push({ label, value, ...(JSXValue && { JSXValue }) });
    //   }
    // };

    // const fetchData = async () => {
    //   try {
    //     // Fetch all data in parallel
    //     const [
    //       TotalCapacityResponse,
    //       siteCapacityResponse,
    //       siteCarbonFactorResponse,
    //       Active_Site,
    //       Total_it_load,
    //       CoolingLoadWidget,
    //       // DashboardSummaryResponse,

    //     ] = await Promise.all([
    //       TotalCapacity(),
    //       SiteCapacity(),
    //       SiteCarbonFactor(),
    //       ActiveSite(),
    //       Totalitload(),
    //       cooling_load_widget(),
    //       // Dashboard_Summary(),
    //     ]);

    //     const siteCapacityData = siteCapacityResponse.data;
    //     const siteCarbonFactorData = siteCarbonFactorResponse.data;
    //     // const DashboardSummaryData = DashboardSummaryResponse.data;
    //     const itload = Number(Total_it_load.data.itLoad) / Number(1000);
    //     const TotalCapacityData =
    //       Number(TotalCapacityResponse.data.siteLoad) / Number(1000);
        // const SiteLoadCalc = (Number(TotalCapacityData) * 100) /Number(TotalCapacityResponse.data.totalSitesCapacity);
        // const ITLoadCalc = (Number(itload) * 100) / Number(TotalCapacityResponse.data.totalSitesCapacity);
        // const Sitevalue = SiteLoadCalc;

    //     const statusColor = getStatusColor(Sitevalue);
    //     const statusColorITload = getStatusColor(ITLoadCalc);

    //     const SublableSiteLoad = `${TotalCapacityData?.toFixed(1)}MW of ${
    //       TotalCapacityResponse.data.totalSitesCapacity
    //     }MW`;

    //     const SublableITLoad = `${itload?.toFixed(1)}MW of ${
    //       TotalCapacityResponse.data.totalSitesCapacity
    //     }MW`;

    //     const updatedOverviewData = [...dummyData.overview];

    //     updateOrAdd(
    //       updatedOverviewData,
    //       LABELS.ACTIVE_SITES,
    //       Active_Site?.data?.activeSites.toString()
    //     );
    //     updateOrAdd(
    //       updatedOverviewData,
    //       LABELS.CAPACITY,
    //       `${siteCapacityData.totalSitesCapacity} MW`,
    //       getProgressJSX(
    //         Sitevalue,
    //         LABELS.CAPACITY,
    //         statusColor,
    //         SublableSiteLoad
    //       )
    //     );
    //     updateOrAdd(
    //       updatedOverviewData,
    //       LABELS.CARBON_MARKET,
    //       siteCarbonFactorData.todayMarketCarbonFactor.toString()
    //     );
    //     updateOrAdd(
    //       updatedOverviewData,
    //       LABELS.CARBON_LOCATION,
    //       siteCarbonFactorData.todayLocationCarbonFactor.toString()
    //     );
    //     // updateOrAdd(
    //     //   updatedOverviewData,
    //     //   LABELS.DASHBOARD_SUMMARY,
    //     //   DashboardSummaryData.dashboardSummaryDataAll.toString()
    //     // );
    //     updateOrAdd(
    //       updatedOverviewData,
    //       LABELS.WATER,
    //       Number(CoolingLoadWidget.data.coolingLoad) >= 1000
    //         ? `${Number(CoolingLoadWidget.data.coolingLoad) / Number(1000)}MW`
    //         : `${Number(CoolingLoadWidget.data.coolingLoad)}KW`
    //     );
    //     updateOrAdd(
    //       updatedOverviewData,
    //       LABELS.IT_LOAD,
    //       `${itload.toFixed(2)} MW`,
    //       getProgressJSX(
    //         ITLoadCalc,
    //         LABELS.IT_LOAD,
    //         statusColorITload,
    //         SublableITLoad
    //       )
    //     );
        

    //     setOverviewData(updatedOverviewData);

    //     const StoreItload = updatedOverviewData.find(
    //       (item: any) => item.label === "Total IT Load"
    //     );
    //     console.log("StoreItloadStoreItload", StoreItload);
    //   } catch (error) {
    //     console.error("Failed to fetch data:", error);
    //   }
    // };

    
  const fetchData = async () => {
    try {
      
      const [activeSiteResponse, dashboardSummaryResponse] = await Promise.all([
        ActiveSite(),
        Dashboard_Summary(),
      ]);

      const activeSites = activeSiteResponse?.data?.activeSites?.toString() ?? "...";
      const data = dashboardSummaryResponse.data;

      const siteLoad = Number(data.siteLoad)/ Number(1000);
      const totalSitesCapacity = Number(data.totalSitesCapacity);
      const itLoad = Number(data.itLoad)/ Number(1000);
      const coolingLoad = Number(data.coolingLoad);
      const todayMarketCarbonFactor = Number(data.todayMarketCarbonFactor);
      const todayLocationCarbonFactor = Number(data.todayLocationCarbonFactor);

      const SiteLoadCalc = totalSitesCapacity ? (siteLoad * 100) / totalSitesCapacity : 0;
      const ITLoadCalc = totalSitesCapacity ? (itLoad * 100) / totalSitesCapacity : 0;

      const statusColor = getStatusColor(SiteLoadCalc);
      const statusColorITload = getStatusColor(ITLoadCalc);

      const SublableSiteLoad = `${siteLoad?.toFixed(1)}MW of ${totalSitesCapacity}MW`;
      const SublableITLoad = `${itLoad?.toFixed(1)}MW of ${totalSitesCapacity}MW`;

      const updatedOverviewData: OverviewItem[] = [
          { label: LABELS.ACTIVE_SITES, value: activeSites },
          { label: LABELS.WATER, value: coolingLoad >= 1000 ? `${(coolingLoad / 1000).toFixed(2)}MW` : `${coolingLoad.toFixed(2)}KW` },
          { label: LABELS.CARBON_MARKET, value: todayMarketCarbonFactor.toString() },
          { label: LABELS.CARBON_LOCATION, value: todayLocationCarbonFactor.toString() },
          {
            label: LABELS.CAPACITY,
            value: `${siteLoad.toFixed(2)} MW`,
            JSXValue: getProgressJSX(SiteLoadCalc, LABELS.CAPACITY, statusColor, SublableSiteLoad),
          },
          {
            label: LABELS.IT_LOAD,
            value: `${itLoad.toFixed(2)} MW`,
            JSXValue: getProgressJSX(ITLoadCalc, LABELS.IT_LOAD, statusColorITload, SublableITLoad),
          },
        ];

      setOverviewData(updatedOverviewData);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    }
  };

    fetchData();
  }, []);

  const colors = palette();
  const { elementRef, heightInVH } = HomeLayoutHandler({});

  const CardStyle = {
    backgroundColor: colors.GlobalWidgets.White,
    borderRadius: "12px",
    boxShadow: "2px 4px 10px rgba(0, 0, 0, 0.1)",
    border: "1px solid rgba(0, 0, 0, 0.12)",
    height: "400px",
    padding: 0,
  };

  const CardContentStyle = {
    padding: 0,
    "&:last-child": {
      paddingBottom: 0,
    },
    height: "100%",
  };

  return (
    <>
      <Box
        sx={{
          width: "100%",
          height: "100vh",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          backgroundColor: colors.GlobalWidgets.GhostWhite,
          boxSizing: "border-box",
        }}
      >
        <Box
          sx={{
            flexGrow: 1,
            overflowY: "auto",
            padding: 2,
            paddingRight: 2,
            marginBottom: 8,
          }}
        >
          <Grid container spacing={2} sx={{ marginBottom: 2 }}>
            {overviewData.map((item, index) => (
              <OverviewCard key={index} item={item} />
            ))}
          </Grid>

          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", lg: "row" },
              gap: 2,
            }}
          >
            <Box
              ref={elementRef}
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 2,
                width: { xs: "100%", lg: "40%" },
              }}
            >
              <Card sx={CardStyle}>
                <CardContent sx={CardContentStyle}>
                  <MapWidget />
                </CardContent>
              </Card>
              <Card sx={CardStyle}>
                <CardContent sx={CardContentStyle}>
                  <MaintenanceCompliance />
                </CardContent>
              </Card>
            </Box>
            <Box
              sx={{
                width: { xs: "100%", lg: "40%" },
                backgroundColor: colors.common.white,
              }}
            >
              <NotificationsPanel heightInVH={heightInVH} />
            </Box>
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 2,
                width: { xs: "100%", lg: "40%" },
              }}
            >
              <Card sx={CardStyle}>
                <CardContent sx={CardContentStyle}>
                  <LeagueTable />
                </CardContent>
              </Card>
              <Card sx={CardStyle}>
                <CardContent sx={CardContentStyle}>
                  <RecentIncident />
                </CardContent>
              </Card>
            </Box>
          </Box>
          <Footer />
        </Box>
      </Box>
      <DCIMChatbot />
    </>
  );
};

export default GlobalWidgetsPanel;
