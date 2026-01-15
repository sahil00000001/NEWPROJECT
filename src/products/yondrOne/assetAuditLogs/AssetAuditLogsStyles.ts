import { Theme } from "@mui/material";
import { makeStyles } from "@mui/styles";
import { palette } from "../../../theme/palette";

const colors = palette();

export const useAssetAuditLogsStyles = makeStyles((theme: Theme) => ({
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
  },
  boxContainer: {
    padding: theme.spacing(2),
    position: "relative",
    backgroundColor: colors.grey[100],
  },
}));