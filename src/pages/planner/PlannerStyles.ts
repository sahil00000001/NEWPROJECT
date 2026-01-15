import {
  Theme,
} from "@mui/material";
import {
  makeStyles,
} from "@mui/styles";

export const usePlannerStyles = makeStyles((theme: Theme) => ({
  maintenanceinputGroup: {
    display: "flex",
    gap: theme.spacing(2),
    marginTop: 6,
  },
}));
export const boxStyles = {
  container: {
    backgroundColor: "#F0F6FA", // Light background, like accordion container
    boxShadow: "none",
    borderRadius: "8px",
    overflow: "hidden", // Prevents rectangular edges
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: 1,
    backgroundColor: "#DDE6ED", // Darker header, like AccordionSummary
    padding: "16px", // Mimic AccordionSummary padding
  },
  content: {
    backgroundColor: "#F0F6FA", // Lighter variant, like AccordionDetails
    padding: "16px", // Consistent padding for content
  },
};