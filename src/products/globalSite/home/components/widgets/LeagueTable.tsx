import React from "react";
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  MenuItem,
  Select,
} from "@mui/material";
import LeagueTableHandler from "../../handlers/widgets/LeagueTableHandler";
import Tooltip from "@mui/material/Tooltip";
import { palette } from "../../../../../theme/palette";
import { FormattedDateTime } from "../../../../../components/DateDropDown/DateDropDown";
import { ICONS } from "../../../../../assets/Icons";
import { useThemeContext } from "../../../../../theme/ThemeProvider";

const colors = palette();

const CustomTooltip: React.FC<any> = ({ title, children }) => {
  return (
    <Tooltip
      title={title}
      arrow
      PopperProps={{
        modifiers: [
          {
            name: "offset",
            options: {
              offset: [0, 0],
            },
          },
        ],
      }}
      componentsProps={{
        tooltip: {
          sx: {
            backgroundColor: colors.GlobalWidgets.Black,
            color: colors.GlobalWidgets.White,
            borderRadius: "4px",
            padding: "6px",
          },
        },
        arrow: {
          sx: {
            color: "black",
          },
        },
      }}
    >
      {children}
    </Tooltip>
  );
};

const LeagueTable: React.FC = () => {
  const {
    tableData,
    LoaderLeagueTable,
    selectedCategory,
    handleCategoryChange,
  } = LeagueTableHandler();
  const { mode } = useThemeContext();
  const currentTheme = colors.header[mode] || colors.header.default;
  return (
    <Box>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        sx={{
          backgroundColor: currentTheme.background,
          borderTopLeftRadius: 4,
          borderTopRightRadius: 4,
          minHeight: 20,
          padding: "10px",
        }}
      >
        <Typography
          sx={{
            margin: 0,
            padding: 0,
            color: colors.common.white,
            fontSize: "15px",
          }}
        >
          <strong>League Table</strong>
        </Typography>
        <Select
          labelId="category-select-label"
          id="category-select"
          value={selectedCategory}
          onChange={handleCategoryChange}
          sx={{
            height: 20,
            padding: 0,
            minWidth: "100px",
            fontSize: "12px",
            color: colors.common.white,
            ".MuiOutlinedInput-notchedOutline": {
              borderColor: colors.common.white,
            },
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: colors.common.white,
            },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderColor: colors.common.white,
            },
            ".MuiSvgIcon-root": {
              color: colors.common.white,
            },
          }}
        >
          <MenuItem value="Maintenance">Maintenance</MenuItem>
          <MenuItem value="Incidents">Incidents</MenuItem>
          <MenuItem value="PUE">PUE</MenuItem>
        </Select>
      </Box>
      <TableContainer
        component={Paper}
        sx={{
          minHeight: "100%",
          borderTopLeftRadius: 0,
          borderTopRightRadius: 0,
        }}
      >
        <Table
          sx={{
            backgroundColor:
              tableData.length > 0
                ? colors.GlobalWidgets.paleBlueLily
                : colors.GlobalWidgets.White,
          }}
        >
          <TableHead
            sx={{
              backgroundColor: colors.GlobalWidgets.BluieshGrey,
              "& th": {
                padding: "5px 16px",
              },
            }}
          >
            <TableRow>
              <TableCell align="center">
                <CustomTooltip title="Rank">
                  <img src={"/image/globalWidgets/Rank.png"} alt="Rank" style={{ width: "24px" }} />
                </CustomTooltip>
              </TableCell>
              <TableCell align="center">
                <CustomTooltip title="Site">
                  <img src={"/image/globalWidgets/distance.png"} alt="Site" style={{ width: "16px" }} />
                </CustomTooltip>
              </TableCell>
              <TableCell align="center">
                <CustomTooltip title={selectedCategory}>
                  <img
                    src={
                      selectedCategory === "Maintenance"
                        ? "/image/globalWidgets/maintenance.png"
                        : selectedCategory === "Incidents"
                        ? "/image/globalWidgets/incidents.png"
                        : "/image/globalWidgets/powerUptime.png"
                    }
                    alt={selectedCategory}
                    style={{
                      width: selectedCategory === "PUE" ? "28px" : "24px",
                    }}
                  />
                </CustomTooltip>
              </TableCell>
            </TableRow>
          </TableHead>

          {LoaderLeagueTable ? (
            <TableBody>
              <TableRow>
                <TableCell
                  colSpan={3}
                  sx={{ border: "none", background: "white" }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      height: "200px",
                      width: "100%",
                    }}
                  >
                    <Box
                      display="flex"
                      justifyContent="center"
                      alignItems="center"
                      height="100%"
                      className="alarms-loader"
                    >
                      <img src={ICONS.LOADING_GIF} alt="loading-gif" />
                    </Box>{" "}
                  </Box>
                </TableCell>
              </TableRow>
            </TableBody>
          ) : (
            <TableBody>
              {!tableData || tableData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} sx={{ border: "none" }}>
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        py: 4,
                      }}
                    >
                      <img src={"image/generic/no-alarms.svg"} alt="No data available" />
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                <>
                  {Array.isArray(tableData) &&
                    tableData
                      ?.sort((a, b) => a.rank - b.rank)
                      ?.map((site, index) => (
                        <TableRow
                          key={index}
                          sx={{
                            backgroundColor:
                              index === 0
                                ? colors.GlobalWidgets.HoneyDew
                                : index === tableData.length - 1
                                ? colors.GlobalWidgets.MistyRose
                                : colors.GlobalWidgets.White,
                            "&:first-of-type td": {
                              borderBottom: "2px solid #40C252",
                            },
                            "&:last-of-type td": {
                              borderBottom: "2px solid #E43838",
                            },
                            "& td": {
                              padding: "8px 16px",
                              height: "100%",
                            },
                            "&:not(last-child)": {
                              borderTop: "8px solid #CDECF1",
                            },
                          }}
                        >
                          <TableCell
                            align="center"
                            sx={{
                              padding: "8px 16px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: "8px",
                                justifyContent: "center",
                                width: "100%",
                              }}
                            >
                              <Box
                                sx={{
                                  textAlign: "left",
                                  minWidth: "20px",
                                }}
                              >
                                <Typography
                                  variant="body1"
                                  sx={{
                                    fontSize: "1rem",
                                  }}
                                >
                                  {site.rank}
                                </Typography>
                              </Box>
                            </Box>
                          </TableCell>

                          <TableCell align="center">{site.siteName}</TableCell>
                          <TableCell align="center">
                            {selectedCategory === "Maintenance"
                              ? `${site.value}%`
                              : site.value}
                          </TableCell>
                        </TableRow>
                      ))}
                </>
              )}
            </TableBody>
          )}
        </Table>
      </TableContainer>
      <Box
        sx={{
          padding: 0,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          position: "relative",
          height: 15,
          fontSize: 12,
          textAlign: "right",
          color: "grey",
          marginTop: "5px",
        }}
      >
        <Typography sx={{ fontSize: 11, marginRight: 2 }}>
          <FormattedDateTime date={new Date()} showTime={true} />
        </Typography>
      </Box>
    </Box>
  );
};

export default LeagueTable;
