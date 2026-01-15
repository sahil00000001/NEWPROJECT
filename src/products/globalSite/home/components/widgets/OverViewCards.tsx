import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  // LinearProgress,
} from "@mui/material";
import CO2_1 from "../../../../../assets/images/flags/GlobalWidgets/CO2_1.png";
import CO2_2 from "../../../../../assets/images/flags/GlobalWidgets/CO2_2.png";
import Globe from "../../../../../assets/images/flags/GlobalWidgets/globe.png";
import WaterConsumed from "../../../../../assets/images/flags/GlobalWidgets/water_drop.png";

export interface OverviewItem {
  label: string;
  value: string;
  JSXValue?: any;
}

interface OverviewCardProps {
  item: OverviewItem;
}

const OverviewCard = ({ item }: OverviewCardProps) => {
  const colors = {
    GlobalWidgets: {
      White: "#FFFFFF",
      Black: "#000000",
    },
    Backgrounds: {
      // "Total Active Sites": "#E8F5E9",
      // "Water Consumed": "#E3F2FD",
      // "Carbon Produced (t) - Market Based": "#FFF8E1",
      // "Carbon Produced (t) - Location Based": "#FFECB3",
      // "Capacity (IT Load)": "#EDE7F6",
      // "Capacity (Site Load)": "#FFEBEE",
      Default: "#FFFFFF",
    },
    Progress: {
      WaterBlue: "#76D7EA",
      Blue: "#3498DB",
    },
  };

  type BackgroundLabels = keyof typeof colors.Backgrounds;
  const getBackgroundColor = (label: string): string => {
    return (
      colors.Backgrounds[label as BackgroundLabels] ||
      colors.Backgrounds.Default
    );
  };

  const getIcon = (label: string) => {
    switch (label) {
      case "Total Active Sites":
        return (
          <img
            src={Globe}
            alt="Globe"
            style={{ maxHeight: "100%", width: "auto" }}
          />
        );
      case "Total Water Consumed":
        return (
          <img
            src={WaterConsumed}
            alt="Water"
            style={{ maxHeight: "100%", width: "auto" }}
          />
        );
      case "Total Carbon Produced Market (t)":
        return (
          <img
            src={CO2_1}
            alt="CO2 Market"
            style={{ maxHeight: "100%", width: "auto" }}
          />
        );
      case "Total Carbon Produced Location (t)":
        return (
          <img
            src={CO2_2}
            alt="CO2 Location"
            style={{ maxHeight: "100%", width: "auto" }}
          />
        );
      case "Total Capacity":
      case "Total IT Load":
        return null;
      default:
        return null;
    }
  };

  return (
    <Grid item xs={12} sm={6} md={4} lg={2}>
      <Card
        sx={{
          backgroundColor: getBackgroundColor(item.label),
          minHeight: { xs: "100px", sm: "125px" },
          borderRadius: "12px",
          boxShadow: "2px 4px 10px rgba(0, 0, 0, 0.1)",
          border: "1px solid rgba(0, 0, 0, 0.12)",
          transition: "transform 0.2s cubic-bezier(.4,2,.6,1), box-shadow 0.2s",
          "&:hover": {
            transform: "translateY(-8px)",
            boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
          },
        }}
      >
        <CardContent>
          <Typography
            sx={{ color: "#555", fontWeight: "bold", fontSize: "11px" }}
          >
            {item.label}
          </Typography>
          {item.label !== "Total Site Load" &&
            item.label !== "Total IT Load" && (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  mt: 1,
                  justifyContent: "space-between",
                  height: "40px",
                  overflow: "hidden",
                  position: "relative",
                }}
              >
                <Typography
                  sx={{
                    color: colors.GlobalWidgets.Black,
                    fontWeight: "medium",
                    fontSize: "15px",
                  }}
                >
                  {item.value}
                </Typography>

                {getIcon(item.label)}
              </Box>
            )}

          {item.JSXValue}
        </CardContent>
      </Card>
    </Grid>
  );
};

export default OverviewCard;
