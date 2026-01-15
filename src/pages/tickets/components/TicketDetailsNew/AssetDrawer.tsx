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

import { RootState } from "../../../../store/Store";
import { useSelector } from "react-redux";
import AssetDrawerHandler from "../../handlers/ticketDetailsNewHandler/AssetDrawerHandler";
import { useTranslation } from "react-i18next";
import { NewFormattedDateTimeGrid } from "../../../../components/DateDropDown/DateDropDown";
import { getformattedDateTime } from "../../../../core/utilities/Misc";

const AssetDrawer = ({
  handleClose,
}: {
  isOpen: boolean;
  handleClose: any;
}) => {
  const { t } = useTranslation(["AllTickets", "common", "MyTask"]);
  const { convertAssetDataToArray, isLoading } = AssetDrawerHandler();
  const assetDrawerDetails = useSelector(
    (state: RootState) => state.TicketsState.assetDrawerDetails
  );
  const defaultSite = useSelector(
    (store: RootState) => store.appState?.defaultSite
  );
  const formatDate = (
    date: string | Date | null | undefined,
    showTime?: boolean
  ) => {
    return getformattedDateTime({
      date: date,
      showTime: showTime ?? true,
      defaultSite: defaultSite,
    });
  };
  return (
    <Box sx={{ height: "100%", mt: 0 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
          pb: 1,
          borderBottom: "1px solid #e0e0e0",
        }}
      >
        <Typography variant="h6">
          {t("assetDetails", { ns: ["MyTask"] })}
        </Typography>
        <IconButton onClick={handleClose}>
          <CloseIcon />
        </IconButton>
      </Box>

      <TableContainer
        component={Paper}
        sx={{
          boxShadow: "none",
          border: "1px solid #e0e0e0",
          maxHeight: "calc(100vh - 200px)",
          overflow: "auto",
        }}
      >
        <Table
          stickyHeader
          sx={{ borderCollapse: "separate", borderSpacing: 0 }}
        >
          <TableHead>
            <TableRow>
              <TableCell
                sx={{
                  fontWeight: "bold",
                  backgroundColor: "#f5f5f5",
                  borderRight: "1px solid #d0d0d0",
                  borderBottom: "1px solid #d0d0d0",
                  padding: "16px",
                  fontSize: "14px",
                }}
              >
                {t("AssetProperty", { ns: ["AllTickets"] })}
              </TableCell>
              <TableCell
                align="center"
                sx={{
                  fontWeight: "bold",
                  backgroundColor: "#f5f5f5",
                  borderRight: "1px solid #d0d0d0",
                  borderBottom: "2px solid #d0d0d0",
                  padding: "16px",
                  fontSize: "14px",
                }}
              >
                {t("ActualValue", { ns: ["AllTickets"] })}
              </TableCell>
              <TableCell
                align="center"
                sx={{
                  fontWeight: "bold",
                  backgroundColor: "#f5f5f5",
                  borderBottom: "1px solid #d0d0d0",
                  padding: "16px",
                  fontSize: "14px",
                }}
              >
                {t("ProposedValue", { ns: ["AllTickets"] })}
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={3} align="center" sx={{ padding: "20px" }}>
                  <Typography variant="body2" color="textSecondary">
                    {t("LoadingAssetData", { ns: ["AllTickets"] })}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : assetDrawerDetails?.assetData &&
              Object.keys(assetDrawerDetails.assetData).length > 0 ? (
              convertAssetDataToArray(assetDrawerDetails.assetData)?.map(
                (row: any, index: any) => {
                  // Only highlight if isChanged AND proposedValue is valid
                  const shouldHighlight =
                    row.isChanged &&
                    row.proposedValue &&
                    row.proposedValue !== "null" &&
                    row.proposedValue !== "undefined";

                  return (
                    <TableRow
                      key={index}
                      sx={{
                        backgroundColor: shouldHighlight
                          ? "#fff3cd"
                          : "inherit",
                        "&:hover": {
                          backgroundColor: shouldHighlight
                            ? "#fff3cd"
                            : "#f9f9f9",
                        },
                      }}
                    >
                      <TableCell
                        component="th"
                        scope="row"
                        sx={{
                          fontWeight: shouldHighlight ? "bold" : "normal",
                          color: shouldHighlight ? "#856404" : "inherit",
                          borderRight: "1px solid #d0d0d0",
                          borderBottom: "1px solid #e0e0e0",
                          padding: "12px 16px",
                          fontSize: "14px",
                        }}
                      >
                        {row.propertyLabel || "-"}
                      </TableCell>
                      <TableCell
                        align="center"
                        sx={{
                          borderRight: "1px solid #d0d0d0",
                          borderBottom: "1px solid #e0e0e0",
                          padding: "12px 16px",
                          fontSize: "14px",
                        }}
                      >
                        {row.propertyLabel === "Warranty End Date" ||
                        (row.propertyLabel === "Warranty Start Date" &&
                          row.actualValue) ? (
                          <NewFormattedDateTimeGrid
                            date={row.actualValue}
                            showTime={false}
                            formatDate={formatDate}
                          />
                        ) : (
                          row.actualValue || "-"
                        )}
                      </TableCell>
                      <TableCell
                        align="center"
                        sx={{
                          borderBottom: "1px solid #e0e0e0",
                          padding: "12px 16px",
                          fontSize: "14px",
                        }}
                      >
                        {(row.propertyLabel === "Warranty End Date" ||
                          row.propertyLabel === "Warranty Start Date") &&
                        row.proposedValue &&
                        row.proposedValue !== "null" &&
                        row.proposedValue !== "undefined" ? (
                          <NewFormattedDateTimeGrid
                            date={row.proposedValue}
                            showTime={false}
                            formatDate={formatDate}
                          />
                        ) : row.proposedValue &&
                          row.proposedValue !== "null" &&
                          row.proposedValue !== "undefined" ? (
                          row.proposedValue
                        ) : (
                          "-"
                        )}
                      </TableCell>
                    </TableRow>
                  );
                }
              )
            ) : (
              <TableRow>
                <TableCell colSpan={3} align="center" sx={{ padding: "20px" }}>
                  <Typography variant="body2" color="textSecondary">
                    {t("NoAssetDataAvailable", { ns: ["AllTickets"] })}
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
