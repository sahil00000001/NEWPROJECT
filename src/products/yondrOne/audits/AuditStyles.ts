// Path: src/pages/administration/audits/AuditLogsStyles.ts

import { Theme } from "@mui/material";
import { makeStyles } from "@mui/styles";
import { palette } from "../../../theme/palette";

const colors = palette();

export const useAuditLogsStyles = makeStyles((theme: Theme) => ({
  siteContainer: {
    backgroundColor: colors.grey[100],
    height: "100vh",
  },
  innerContainer: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  title: {
    fontFamily: "system-ui, Avenir, Helvetica, Arial, sans-serif",
    fontWeight: 600,
    fontSize: 24,
    color: colors.primary.main,
  },
  tableContainer: {
    paddingTop: 20,
    borderRadius: 15,
    backgroundColor: colors.grey[200],
    "& .audit-logs-header > div:first-child": {
      display: "flex",
      alignItems: "center",
      flexWrap: "nowrap",
      gap: "10px",
    },
    "& .audit-logs-header .custom-dropdowns .MuiAutocomplete-inputRoot": {
      marginBottom: "40px",
    },
    "& .MuiDataGrid-columnHeader .MuiDataGrid-sortIcon": {
    opacity: 0,
  },
  "& .MuiDataGrid-columnHeader:hover .MuiDataGrid-sortIcon": {
    opacity: 1,
  },
  },
  boxContainer: {
    padding: theme.spacing(2),
    position: "relative",
    backgroundColor: colors.grey[100],
  },
}));