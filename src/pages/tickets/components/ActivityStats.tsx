import {
  Box,
  Typography,
  Stack,
  Card,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";
import {
  CheckCircle as _CheckCircleIcon,
  Description as _DescriptionIcon,
  Edit as _EditIcon,
  Visibility as _VisibilityIcon,
} from "@mui/icons-material";
// import { useSelector } from "react-redux";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import duration from "dayjs/plugin/duration";
import { useTranslation } from "react-i18next";
// import { t } from "i18next";

dayjs.extend(utc);
dayjs.extend(duration);

const ActivityStats = ({ cardDatamain }: any) => {
  const { t } = useTranslation(["AllTickets", "common"]);
  const calculateTimeDifference = (date: string) => {
    if (!date) return "";

    // Use local time for both dates
    const nowLocal = dayjs.utc();
    const taskDateLocal = dayjs.utc(date);
    const diffDuration = dayjs.duration(nowLocal.diff(taskDateLocal));
    // Extract hours and minutes
    const hours = Math.floor(diffDuration.asHours());
    const minutes = diffDuration.minutes();

    return `${hours} Hrs ${minutes} Mins`;
  };

  return (
    <Accordion
      defaultExpanded
      sx={{
        borderRadius: 1,
        width: "100%",
        boxShadow: "none",
        background: "transparent",
      }}
    >
      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        sx={{ background: "#FFF7E0", borderRadius: 1 }}
      >
        <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
          {t("ActivityStats", {ns: ["AllTickets"]})}
        </Typography>
      </AccordionSummary>
      <AccordionDetails sx={{ p: 0 }}>
        <Card sx={{ borderRadius: 1, width: "100%", boxShadow: "none" }}>
          <Box>
            <Stack spacing={2} sx={{ background: "white", p: 2 }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  {t("Timeincurrentstep", {ns: ["AllTickets"]})}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {calculateTimeDifference(
                    cardDatamain.status === "Resolved"
                      ? cardDatamain.resolvedDate
                      : cardDatamain.createdOn
                  )}
                </Typography>
              </Box>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                   {t("Totalticketage", {ns: ["AllTickets"]})}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {calculateTimeDifference(
                    cardDatamain.status === "Resolved"
                      ? cardDatamain.resolvedDate
                      : cardDatamain.createdOn
                  )}
                </Typography>
              </Box>
              <Box
                sx={{
                  display: "none",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  {t("SLAstatus", {ns: ["AllTickets"]})}
                </Typography>
                <Box
                  sx={{
                    backgroundColor: "#e8f5e9",
                    color: "#2e7d32",
                    px: 1,
                    py: 0.5,
                    borderRadius: 1,
                    fontSize: "0.75rem",
                    fontWeight: 500,
                  }}
                >
                  {t("WithinSLA", {ns: ["AllTickets"]})}
                </Box>
              </Box>
              <Box>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 1,
                  }}
                >
                  {/* Commented out progress section */}
                </Box>
                {/* Commented out progress bar */}
              </Box>
            </Stack>
          </Box>
        </Card>
      </AccordionDetails>
    </Accordion>
  );
};

export default ActivityStats;
