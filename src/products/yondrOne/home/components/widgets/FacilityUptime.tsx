import React from "react";
import WidgetPanel from "../WidgetPanel";
import { useTranslation } from "react-i18next";
import FacilityUptimeHandler from "../../handlers/widgets/FacilityUptimeHandler";
import { Avatar, Box, Grid, Paper, Tooltip, Typography } from "@mui/material";
import { HexToRgba } from "../../../../../core/utilities/Misc";
import {
  ElectricBoltOutlined,
  ThermostatOutlined,
  WaterDropOutlined,
} from "@mui/icons-material";
import { palette } from "../../../../../theme/palette";
// import { FormattedDateTime } from "../../../../../components/DateDropDown/DateDropDown";

const FacilityUptime: React.FC = () => {
  const { facilityData, tableInfo, noData, widgetLoader,
  date } =
    FacilityUptimeHandler();
  const colors = palette();
  const { t } = useTranslation(["widgets"]);
  // const validatedDate = date ? new Date(date) : new Date();

  const CustomRender = () => {
    return (
      <>
        <Box display="flex" alignItems="center" justifyContent="center" gap={1}>
          <Box display="flex" alignItems="center" gap={1}>
            <Box
              width={26}
              height={14}
              sx={{ borderRadius: "4px" }}
              bgcolor={colors.widgets.green}
            />
            <Typography variant="body2">{t("ok", { ns: ["widgets"] })}</Typography>
          </Box>
          <Box display="flex" alignItems="center" gap={1}>
            <Box
              width={26}
              height={14}
              bgcolor={`${colors.widgets.red}`}
              sx={{ borderRadius: "4px" }}
            />
            <Typography variant="body2">{t("failed", { ns: ["widgets"] })}</Typography>
          </Box>
          <Box display="flex" alignItems="center" gap={1}>
            <Box
              width={26}
              height={14}
              bgcolor={`${colors.widgets.amber}`}
              sx={{ borderRadius: "4px" }}
            />
            <Typography variant="body2">{t("concern", { ns: ["widgets"] })}</Typography>
          </Box>
        </Box>
        <Grid
          container
          spacing={1}
          justifyContent="center"
          alignItems="center"
          style={{ width: "100%", margin: "0px auto 0" }}
        >
          {facilityData?.map((item: any) => (
            <Grid
              item
              xs={6}
              container
              justifyContent="center"
              alignItems="center"
              direction="column"
              sx={{ position: "relative" }}
            >
              <Paper
                elevation={10}
                style={{
                  borderRadius: "50%",
                  height: "110px",
                  width: "110px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: HexToRgba(item?.color, 0.5),
                  cursor: "pointer",
                  transition: "background-color 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = HexToRgba(
                    item?.color,
                    0.8
                  );
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = HexToRgba(
                    item?.color,
                    0.5
                  );
                }}
              >
                <Tooltip
                  title={
                    <div>
                      <Typography
                        sx={{
                          fontSize: 14,
                          fontWeight: "bold",
                          color: "gray",
                          paddingBottom: 1,
                        }}
                      >
                        {item?.type} <br />
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          fontSize: 14,
                          textTransform: "uppercase",
                          backgroundColor:
                            item?.status === "OK"
                              ? colors.widgets.green
                              : item?.status === "FAIL"
                              ? colors.widgets.red
                              : colors.widgets.amber,
                          color: "#fff",
                          padding: "3px 8px",
                          borderRadius: 1,
                          fontWeight: 100,
                        }}
                      >
                        <b>{item?.status?.toUpperCase()}</b>
                      </Typography>
                       <br></br>
                      {/* <Typography
                        sx={{
                          fontSize: 13,
                          color: "gray",
                          textAlign: "right",
                          paddingTop: 1.5,
                        }}
                      >
                      <FormattedDateTime date={validatedDate} showTime={true} />

                      </Typography>  */}
                    </div>
                  }
                  arrow={false}
                  componentsProps={{
                    tooltip: {
                      style: {
                        backgroundColor: "white",
                        color: "black",
                        border: `1px solid ${
                          item?.status === "OK"
                            ? colors.widgets.green
                            : item?.status === "FAIL"
                            ? colors.widgets.red
                            : colors.widgets.amber
                        }`,
                        borderRadius: "4px",
                        boxShadow: "rgba(0, 0, 0, 0.15) 1.95px 1.95px 2.6px",
                        width: "170px",
                      },
                    },
                  }}
                >
                  <Avatar
                    style={{
                      height: "60px", // Reduced size
                      width: "60px", // Reduced size
                      backgroundColor:
                        item?.status === "OK"
                          ? "#4CAF50"
                          : item?.status === "FAIL"
                          ? "#F44336"
                          : "#ffc000",
                      transition: "transform 0.3s ease", // Animation for scaling
                      border: "2px solid #fff",
                    }}
                    className="avatar"
                  >
                    {item?.type === "Power" ? (
                      <ElectricBoltOutlined />
                    ) : item?.type === "Humidity" ? (
                      <WaterDropOutlined />
                    ) : (
                      <ThermostatOutlined />
                    )}
                  </Avatar>
                </Tooltip>
                <style>
                  {`
  .avatar:hover {
    transform: scale(1.1); // Scale effect on hover
  }
`}
                </style>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </>
    );
  };

  return (
    <WidgetPanel
      toggleView={true}
      tableInfo={tableInfo}
      chartInfo={[]}
      dateFilter={false}
      isDrillDown={false}
      customRender={<CustomRender />}
      handleDrilldown={null}
      noContent={noData}
      widgetLoader={widgetLoader}
      date={date}
    ></WidgetPanel>
  );
};

export default FacilityUptime;
