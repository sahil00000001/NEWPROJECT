import { Card, Typography, Box, Avatar } from "@mui/material";
import { palette } from "../../../../../theme/palette";
import { useState, useEffect } from "react";
import NotificationsHandler from "../../handlers/widgets/NotificationsHandler";
import { ICONS } from "../../../../../assets/Icons";
import { FormattedDateTime } from "../../../../../components/DateDropDown/DateDropDown";
import { VariableSizeList as List } from "react-window";
import { SitesList } from "../../../../../pages/sites/provider/SitesProvider";
// import { counter } from "@fortawesome/fontawesome-svg-core";


//Commented old hardcoded mapping
// const countryFlags: { [key: string]: string } = {
//   LON1A: UK,
//   NDHR1: Netherland,
//   FRA1: Germany,
//   NOV1A: USA,
//   JHB1S: Malaysia,
// };

const countryFlagMap: { [key: string]: string } = {
  UK: "/image/flags/UK.svg",
  Malaysia: "/image/flags/Malaysia.svg",
  ND: "/image/flags/ND.svg",
  Germany: "/image/flags/Germany.svg",
  USA: "/image/flags/USA.svg",
};


//mapping for dynamic prefix-based mapping, This is scalable and will work for all future variants
const getFlagSrc = (siteCountry: string) => {
  if(!siteCountry) return "/image/flags/UK.svg";
  const normalized = siteCountry.trim();
  return countryFlagMap[normalized] || "/image/flags/UK.svg"; // Default to UK if not found
};
interface NotificationsPanelProps {
  heightInVH: number;
}

const NotificationsPanel = ({ heightInVH }: NotificationsPanelProps) => {
  const colors = palette();
  const [scrolling, setScrolling] = useState<boolean>();
  const handleMouseEnter = () => setScrolling(true);
  const handleMouseLeave = () => setScrolling(false);
  const { feeds, loader, noData } = NotificationsHandler();
  const scrollingAnimation = {
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
    position: "relative",
    width: "100%",
    "@keyframes scroll": {
      "0%": { transform: "translateY(0%)" },
      "100%": { transform: "translateY(-100%)" },
    },
  };
  const [siteUrlMap, setSiteUrlMap] = useState<Record<string, string>>({});
  const [siteCountryMap, setSiteCountryMap] = useState<Record<string, string>>({});

  useEffect(() => {
    return () => {
      setScrolling(false);
    };
  }, []);

  // Fetch site URLs once when the component mounts
  useEffect(() => {
    const fetchSites = async () => {
      try {
        const res = await SitesList({
          siteName: "",
          pageNumber: 1,
          pageSize: 1000,
          sortOrder: "",
          sortColumn: "",
          searchQuery: "",
        });
        if (res && res.data && Array.isArray(res.data.sites)) {
          const map: Record<string, string> = {};
          const countryMap: Record<string, string> = {};
          res.data.sites.forEach((site: any) => {
            map[site.name] = site.siteURL?.replace(/\/$/, "") || "";
            countryMap[site.name] = site.country || "";
          });
          setSiteUrlMap(map);
          setSiteCountryMap(countryMap);
        }
      } catch (err) {
        // handle error if needed
      }
    };
    fetchSites();
  }, []);

  //Extract Ticket Id from the feed description
  const extractTicketId = (description: string) => {
    const match = description.match(/Ticket Id\s*-\s*(\d+)/i);
    return match ? match[1] : null;
  };

  // Helper to format description with hyperlink
  const formatNotificationDescription = (notification: any) => {
    const ticketId = extractTicketId(notification.description);
    const siteUrl = siteUrlMap[notification.siteName];
    const siteName = notification.siteName;

    if (ticketId && siteUrl && siteName) {
      const ticketDetailUrl = `${siteUrl}/Workflows/AllTickets/${ticketId}?siteName=${siteName}`;
      return notification.description.replace(
        /(Ticket Id\s*-\s*)(\d+)/i,
        (
          _: string, 
          prefix: string, 
          id: string
        ) =>
          `${prefix}<a href="${ticketDetailUrl}" target="_blank" rel="noopener noreferrer" style="color:#4FC3F7;text-decoration:underline;">${id}</a>`
      );
    }
    return notification.description;
  };

  return (
    <Card
      sx={{
        width: { xs: "100%", lg: "100%" },
        borderRadius: "12px",
        boxShadow: "0px 0px 0px rgba(0,0,0,0.1)",
        backgroundColor: colors.GlobalWidgets.GhostWhite,
        overflowY: "auto",
        position: "relative",
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 1.5,
          height: `${heightInVH}vh`,
          overflow: "hidden",
          padding: 0,
          paddingBottom: "30px",
        }}
      >
        <Box
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          sx={{
            gap: 2,
            top: 0,
            ...scrollingAnimation,
            overflowY: scrolling ? "auto" : "hidden",
            paddingRight: 0.5,
            paddingBottom: 0,
            height: `${heightInVH}vh`,
          }}
        >
          <>
            {loader && (
              <Box
                sx={{ backgroundColor: colors.common.white }}
                display="flex"
                justifyContent="center"
                alignItems="center"
                height={"850px"}
                width="100%"
                className="alarms-loader"
              >
                <img src={ICONS.LOADING_GIF} alt="loading-gif" />
              </Box>
            )}
            {noData && (
              <Box
                sx={{
                  backgroundColor: colors.common.white,
                  height: "850px",
                  width: "100%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <img src={"/image/generic/no-alarms.svg"} alt="No data available" />
              </Box>
            )}
            {!loader && !noData && (
              <List
                height={850}
                itemCount={feeds.length}
                itemSize={(index: any) => {
                  const notification = feeds[index];

                  const baseHeight = 80;
                  const marginGap = 25;
                  const descriptionLines = Math.ceil(
                    notification.description.length / 50
                  );
                  return (
                    baseHeight +
                    marginGap +
                    (descriptionLines > 1 ? (descriptionLines - 1) * 20 : 0)
                  );
                }}
                width="100%"
              >
                {({ index, style }) => {
                  const notification = feeds[index];
                  const siteCountry = siteCountryMap[notification.siteName] || "";
                  const flagSrc = getFlagSrc(siteCountry);
                  return (
                    <Box
                      style={style}
                      key={notification.id}
                      sx={{ padding: "8px 0" }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 2,
                          padding: 1.5,
                          backgroundColor: colors.GlobalWidgets.White,
                          boxShadow: 1,
                          borderRadius: 2,
                        }}
                      >
                        <Avatar
                          src={flagSrc}
                          alt={`${notification.siteName} Flag`}
                          sx={{
                            // width: 48,
                            height: 48,
                          }}
                        />
                        <Box>
                          <Typography
                            sx={{
                              fontWeight: "bold",
                              color: colors.widgets.red,
                            }}
                          >
                            {notification?.siteName}
                          </Typography>
                          <Typography
                            sx={{
                              color: colors.GlobalWidgets.Monsoon,
                              fontSize: "12px",
                            }}
                          >
                            <FormattedDateTime
                              date={notification?.recordedDate}
                              showTime={true}
                            />
                          </Typography>
                          <Typography
                            sx={{
                              color: colors.GlobalWidgets.DanyGrey,
                              fontSize: "14px",
                            }}
                            component="span"
                            dangerouslySetInnerHTML={{
                              __html:
                                formatNotificationDescription(notification),
                            }}
                          />
                        </Box>
                      </Box>
                    </Box>
                  );
                }}
              </List>
            )}
          </>
        </Box>
      </Box>
    </Card>
  );
};

export default NotificationsPanel;
