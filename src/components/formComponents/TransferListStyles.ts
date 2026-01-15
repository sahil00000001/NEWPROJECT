// SitesStyles.ts
import { Theme } from "@mui/material";
import { makeStyles } from "@mui/styles";

export const useTransferListStyles = makeStyles((theme: Theme) => ({
  container: {
    backgroundColor: theme.palette.grey[100],
    display: "flex",
    alignItems: "center",
  },
  title: {
    fontSize: 18,
  },

  searchBox: {
    "&.MuiFormControl-root": {
      height: "40px",
      borderRadius: "8px",
    },
    "&.Mui-focused": {
      border: "none",
      outline: "none",
    },
    "& .MuiOutlinedInput-root": {
      borderRadius: "8px",
      "& fieldset": {
        border: "none",
      },
      "&.Mui-focused fieldset": {
        border: "none",
      },
      "&:hover fieldset": {
        border: "none",
      },
    },
    backgroundColor: theme.palette.common.white,

    "& .MuiInputBase-input": {
      padding: "8px 14px",
    },
  },
  listContainer: {
    height: "100vh",
    overflowY: "auto",
    backgroundColor: theme.palette.common.white,
    padding: "0px 0px 5px 0px",
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: "10px",
  },
  itemLabel: {
    fontWeight: "600",
  },
  buttonContainer: {
    display: "flex",
    flexDirection: "column",
    marginTop: "50px",
    alignItems: "center",
    gap: "10px",
    padding: "0 10px",
  },
  transferButton: {
    minWidth: "30px",
    width: "30px",
    height: "30px",
    padding: "4px",
    backgroundColor: theme.palette.grey[300],
    color: theme.palette.common.black,
    "&:hover": {
      backgroundColor: theme.palette.grey[400],
    },
    "&:disabled": {
      backgroundColor: theme.palette.grey[200],
    },
  },
  listItem: {
    padding: "0px 8px !important",
    color: theme.palette.common.black,
    textTransform: "uppercase",
    fontSize: "12px",
  },
  root: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
    [theme.breakpoints.down("sm")]: {
      gap: "10px",
    },
  },
  "@media (max-width: 600px)": {
    searchBox: {
      "&.MuiFormControl-root": {
        height: "30px",
        borderRadius: "8px",
      },
      "& .MuiInputBase-input": {
        fontSize: "0.75rem",
        marginLeft: "-1px",
      },
    },
    buttonContainer: {
      gap: "6px",
      padding: "0 2px",
      marginTop: "120px",
    },
    transferButton: {
      minWidth: "25px",
      width: "25px",
      height: "25px",
      padding: "3px",
    },
    listItem: {
      fontSize: "0.7rem",
      "& .MuiTypography-root": {
        fontSize: "0.6rem",
      },
    },
    itemLabel: {
      fontSize: "0.75rem",
    },

    ".MuiCheckbox-root": {
      transform: "scale(0.5)",
    },
    ".MuiListItemText-root": {
      fontSize: "0.7rem",
    },
  },
}));
