// NewTicketStyes.ts
import { Theme } from "@mui/material";
import { makeStyles } from "@mui/styles";

export const useNewTicketsStyles = makeStyles((theme: Theme) => ({
  NewTicketContainer: {
    backgroundColor: theme.palette.common.white,
    // height: "100%",
    minWidth: "100%",
    paddingTop: "15px",
  },
}));
