import React from "react";
import {
  Box,
  Paper,
  Select,
  MenuItem,
  TextField,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  styled,
  Typography,
  InputAdornment,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import { SiteComparisonProps } from "../../../model/HomeInterface";
import SiteComparisonHandler from "../../../handlers/widgets/mapHandler/SiteComparisonHander";
import { palette } from "../../../../../../theme/palette";
import Loader from "../../../../../../components/loader/Loader";
import { useTranslation } from "react-i18next";
import { Chip } from "@mui/material";
const colors = palette();
import { handleInputChange } from "../../../../../../../src/core/utilities/handleInput";

const StyledTableHeader = styled(TableCell)(() => ({
  backgroundColor: colors.GlobalWidgets.CelestialBlue,
  color: colors.GlobalWidgets.White,
  fontWeight: "bold",
  textAlign: "left",
  fontSize: "14px",
  borderBottom: "none",
}));

const StyledTableCell = styled(TableCell)(() => ({
  textAlign: "left",
  padding: "8px 8px 8px 20px",
  fontSize: "14px",
  borderBottom: "none",
}));

const StyledTextField = styled(TextField)(() => ({
  width: "346px",
  height: "38px",
  borderRadius: "6px",
  backgroundColor: colors.GlobalWidgets.SnowDrift,
  "& .MuiOutlinedInput-root": {
    height: "38px",
    "& fieldset": {
      borderColor: colors.GlobalWidgets.Iron,
      borderWidth: "1px",
    },
    "&:hover fieldset": {
      borderColor: colors.GlobalWidgets.Iron,
    },
    "&.Mui-focused fieldset": {
      borderColor: colors.GlobalWidgets.Iron,
    },
  },
}));

const StyledSelect = styled(Select)(() => ({
  minWidth: "120px",
  height: "36px",
  backgroundColor: colors.GlobalWidgets.SnowDrift,
  borderRadius: "4px",
}));

const SiteComparison: React.FC<SiteComparisonProps> = ({ sites, onClose }) => {
  const {
    metrics,
    searchQuery,
    selectedSites,
    availableSites,
    formatValue,
    handleSiteSelection,
    setSearchQuery,
    handleAddSite,
    handleRemoveSite,
  } = SiteComparisonHandler(sites);
  const { t } = useTranslation(["common", "map"]);

  return (
    <Paper
      elevation={0}
      sx={{
        minWidth: "100%",
        padding: "16px",
        backgroundColor: colors.GlobalWidgets.White,
        borderRadius: "8px",
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
          pl: 1,
        }}
      >
        <Typography
          component="span"
          variant="body1"
          color="text.primary"
          sx={{ fontWeight: 600 }}
        >
          {t("SiteComparison", { ns: ["map"] })}
        </Typography>
        <IconButton onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Box>

      <Box
        sx={{
          display: "flex",
          gap: 2,
          alignItems: "center",
          mb: 2,
          flexWrap: "wrap",
        }}
      >
        {selectedSites.map((site, index) => {
          const filteredOptions = availableSites.filter(
            (s: any) =>
              !selectedSites.some(
                (selected, i) => selected.siteName === s.siteName && i !== index
              ) || s.siteName === site.siteName
          );

          return (
            <Box
              key={index}
              sx={{ display: "flex", alignItems: "center", gap: 1 }}
            >
              <StyledSelect
                value={site.siteName || ""}
                onChange={(event) => handleSiteSelection(event, index)}
                displayEmpty
              >
                <MenuItem value="" disabled>
                  {t("SelectaSite", { ns: ["map"] })}
                </MenuItem>
                {filteredOptions.map((option: any) => (
                  <MenuItem key={option.siteName} value={option.siteName}>
                    {option.siteName}
                  </MenuItem>
                ))}
              </StyledSelect>
            </Box>
          );
        })}

        <IconButton
          onClick={handleAddSite}
          disabled={selectedSites.length >= 3}
          sx={{
            border: `2px dashed ${
              selectedSites.length < 3 ? colors.grey[500] : colors.grey[400]
            }`,
            borderRadius: "2px",
            padding: "1px",
          }}
        >
          <AddIcon
            sx={{
              color:
                selectedSites.length < 3 ? colors.grey[500] : colors.grey[400],
            }}
          />
        </IconButton>
        <IconButton
          onClick={handleRemoveSite}
          disabled={selectedSites.length <= 2}
          sx={{
            border: `2px dashed ${
              selectedSites.length > 2 ? colors.grey[500] : colors.grey[400]
            }`,
            borderRadius: "2px",
            padding: "1px",
          }}
        >
          <RemoveIcon
            sx={{
              color:
                selectedSites.length > 2 ? colors.grey[500] : colors.grey[400],
            }}
          />
        </IconButton>
      </Box>

      <StyledTextField
  placeholder={t("seachhere", { ns: ["common"] })} 
  value={searchQuery}
  onChange={handleInputChange(setSearchQuery)}
  variant="outlined"
  size="small"
  sx={{ mb: 2 }}
  InputProps={{
    startAdornment: (
      <InputAdornment position="start">
        <SearchIcon />
      </InputAdornment>
    ),
  }}
/>

      {Loader && <Loader />}
      {selectedSites?.filter((site) => site.siteName).length >= 2 ? (
        <TableContainer>
          <Table sx={{ border: "1px solid #ccc" }}>
            <TableHead>
              <TableRow sx={{ borderBottom: "1px solid #ccc" }}>
                <StyledTableHeader align="left">
                  {t("Metrics", { ns: ["map"] })}{" "}
                </StyledTableHeader>
                {selectedSites
                  ?.filter((site: any) => site.siteName)
                  .map((site, index) => (
                    <StyledTableHeader key={index}>
                      {site.siteName}
                    </StyledTableHeader>
                  ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {metrics?.filter(
                (metric) =>
                  metric.label
                    .toLowerCase()
                   
                    .includes(searchQuery.replace(/\s+$/, "").toLowerCase())
               
              ).length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={
                      selectedSites?.filter((site) => site.siteName).length + 1
                    }
                    align="center"
                  >
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                      }}
                    >
                      <img
                        src={"/image/generic/no-alarms.svg"}
                        alt="No Data"
                        style={{ marginBottom: "16px" }}
                      />
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                metrics
                  ?.filter((metric) =>
                    metric.label
                      .toLowerCase()
                      .includes(searchQuery.replace(/\s+$/, "").toLowerCase())
                  )
                  .map((metric) => (
                    <TableRow
                      key={metric.key}
                      sx={{ borderBottom: "2px dotted #ccc" }}
                    >
                      <StyledTableCell
                        sx={{ textAlign: "left", paddingLeft: "16px" }}
                      >
                        {metric.label}
                      </StyledTableCell>
                      {selectedSites
                        .filter((site) => site.siteName)
                        .map((site: any, index: any) => (
                          <StyledTableCell key={index}>
                            {metric.chip ? (
                              <Chip
                                label={formatValue(
                                  site[metric.key as any] ?? null,
                                  metric.key as any
                                )}
                                color={
                                  formatValue(
                                    site[metric.key as any] ?? null,
                                    metric.key as any
                                  ) === "OK"
                                    ? "success"
                                    : "error"
                                }
                                variant="filled"
                              />
                            ) : (
                              formatValue(
                                site[metric.key as any] ?? null,
                                metric.key as any
                              )
                            )}

                          </StyledTableCell>
                        ))}
                    </TableRow>
                  ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      ) : (
        <Typography variant="body2" color="textSecondary" align="center">
          {t("compareSiteDefaultMessage", { ns: ["map"] })}
        </Typography>
      )}
    </Paper>
  );
};

export default SiteComparison;