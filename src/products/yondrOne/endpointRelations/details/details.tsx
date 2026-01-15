import React from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Paper,
  Container,
  FormControl,
  Select,
  MenuItem,
  CircularProgress,
} from "@mui/material";
import { CalendarMonth } from "@mui/icons-material";
import CustomSeparator from "../../../../components/BreadCrumbs/Breadcrumbs";
import { useTranslation } from "react-i18next";
import EndpointDetailsHandler from "../handler/EndpointDetailsHandler";
import { ICONS } from "../../../../assets/Icons";

const EndPointdetails: React.FC = () => {
  const { t } = useTranslation("endpointRelations");

  const {
    breadcrumbs,
    loading,
    dateRange,
    metadataRows,
    metricData,
    chartRef,
    dateRangeOptions,
    tagName,
    noData,
    handleDateRangeChange,
  } = EndpointDetailsHandler();

  return (
    <Container maxWidth="lg" sx={{ py: 2 }}>
      <Box sx={{ mb: 2 }}>
        <Typography
          variant="h5"
          sx={{
            fontWeight: 700,
            color: "#37474f",
            letterSpacing: "-0.5px",
            mb: 1,
          }}
        >
          {tagName || ""}
        </Typography>
        <CustomSeparator bgColor="transparent" data={breadcrumbs} />
      </Box>
      <Card
        elevation={3}
        sx={{
          borderRadius: 2,
          overflow: "hidden",
        }}
      >
        <CardContent sx={{ p: 0 }}>
          <Box
            sx={{
              p: 2,
              pb: 0,
              backgroundColor: "#fafafa",
              borderBottom: "1px solid #e0e0e0",
              display: "flex",
              justifyContent: "flex-start",
              gap: 1,
            }}
          >
            <FormControl size="small" sx={{ minWidth: 200, height: "55px" }}>
              <Select
                value={dateRange}
                onChange={handleDateRangeChange}
                startAdornment={<CalendarMonth sx={{ mr: 1, color: "#666" }} />}
                sx={{
                  backgroundColor: "white",
                  "& .MuiSelect-select": {
                    py: 1,
                  },
                }}
              >
                {dateRangeOptions?.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {/* Chart Section */}
          {/* Chart Section */}
          <Box sx={{ p: 3, backgroundColor: "#fafafa", position: "relative" }}>
            {loading && (
              <Box
                sx={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "rgba(250, 250, 250, 1)",
                  zIndex: 10,
                }}
              >
                <CircularProgress />
              </Box>
            )}

            {noData ? (
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  height: "400px",
                  width: "100%",
                }}
              >
                <img
                  src={ICONS.NO_ALARMS}
                  alt="No data found"
                  style={{ maxWidth: "300px", height: "auto" }}
                />
              </Box>
            ) : (
              <div
                ref={chartRef}
                style={{
                  width: "100%",
                  height: "350px",
                }}
              />
            )}
          </Box>

          {/* Metadata Table */}
          {metricData && (
            <Box sx={{ p: 3 }}>
              <Typography
                variant="subtitle2"
                sx={{
                  mb: 2,
                  fontWeight: 600,
                  color: "text.secondary",

                  letterSpacing: 0.5,
                }}
              >
                {t("MetricDetails", { ns: ["endpointRelations"] })}
              </Typography>
              <TableContainer
                component={Paper}
                variant="outlined"
                sx={{
                  borderRadius: 1,
                  boxShadow: "none",
                }}
              >
                <Table size="medium">
                  <TableBody>
                    {metadataRows?.map((row: any) => (
                      <TableRow
                        key={row.label}
                        sx={{
                          "&:nth-of-type(odd)": {
                            backgroundColor: "#fafafa",
                          },
                          "&:last-child td": {
                            borderBottom: 0,
                          },
                        }}
                      >
                        <TableCell
                          component="th"
                          scope="row"
                          sx={{
                            fontWeight: 600,
                            width: "180px",
                            color: "text.secondary",
                            fontSize: "0.875rem",
                          }}
                        >
                          {row.label}
                        </TableCell>
                        <TableCell
                          sx={{
                            color: "text.primary",
                            fontSize: "0.875rem",
                            fontFamily:
                              row.label === "Value" ? "monospace" : "inherit",
                          }}
                        >
                          {row.value}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}
        </CardContent>
      </Card>
    </Container>
  );
};

export default EndPointdetails;
