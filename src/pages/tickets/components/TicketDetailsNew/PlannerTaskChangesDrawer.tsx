import {
  Box,
  IconButton,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import "./PlannerTaskChangesDrawer.scss";
import TaskChangesDrawerHandler from "../../handlers/ticketDetailsNewHandler/PlannerTaskChangesDrawer";
import { useTranslation } from "react-i18next";

const AssetDrawer = ({ handleClose }: { handleClose: any }) => {
  const { t } = useTranslation(["AllTickets", "common"]);
  const { taskChangesDrawerDetails, convertTaskDataToArray, isLoading } =
    TaskChangesDrawerHandler();

  return (
    <Box sx={{ height: "100%", mt: 7 }}>
      <Box className="TaskChangesDrawerBox">
        <Typography variant="h6">
          {t("task", { ns: ["AllTickets"] })}
        </Typography>
        <IconButton onClick={handleClose}>
          <CloseIcon />
        </IconButton>
      </Box>

      <TableContainer
        component={Paper}
        className={"TableContainer" + isLoading ? "Loading" : ""}
      >
        <Table stickyHeader className="Table">
          <TableHead>
            <TableRow>
              <TableCell className="TableHeaderCell">
                {t("taskProperty", { ns: ["AllTickets"] })}
              </TableCell>
              <TableCell align="center" className="TableHeaderCell">
                {t("actualValue", { ns: ["AllTickets"] })}
              </TableCell>
              <TableCell align="center" className="TableHeaderCell">
                {t("proposedValue", { ns: ["AllTickets"] })}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody sx={{ height: "100%" }}>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={3} align="center" sx={{ padding: "20px" }}>
                  <div className="LoaderContainer">
                    <div className="Loader"></div>
                    <Typography variant="body2" color="textSecondary">
                      {t("loadingData", { ns: ["AllTickets"] })}
                    </Typography>
                  </div>
                </TableCell>
              </TableRow>
            ) : taskChangesDrawerDetails?.plannerData &&
              Object.keys(taskChangesDrawerDetails.plannerData).length > 0 ? (
              convertTaskDataToArray(taskChangesDrawerDetails.plannerData)?.map(
                (row: any, index: any) => (
                  <TableRow
                    key={index}
                    className={"TableRow " + (row.isChanged ? "changed" : "")}
                  >
                    <TableCell
                      component="th"
                      scope="row"
                      className={
                        "TableBodyCell " + (row.isChanged ? "changed" : "")
                      }
                    >
                      {row.propertyLabel || "-"}
                    </TableCell>
                    <TableCell align="center" className="TableBodyCell">
                      {row.actualValue || "-"}
                    </TableCell>
                    <TableCell align="center" className="TableBodyCell">
                      {row.proposedValue || "-"}
                    </TableCell>
                  </TableRow>
                )
              )
            ) : (
              <TableRow>
                <TableCell colSpan={3} align="center" sx={{ padding: "20px" }}>
                  <Typography variant="body2" color="textSecondary">
                    {t("taskDetailsNotAvailable", { ns: ["AllTickets"] })}
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default AssetDrawer;
