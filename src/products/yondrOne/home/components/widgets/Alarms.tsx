import React from "react";
import { Card, CardContent, Typography, Grid, Box } from "@mui/material";
import AlarmsHandler from "../../handlers/widgets/AlarmsHandlers";
import Popup from "../../../../../components/popup/AlarmsPopup";
import { ICONS } from "../../../../../assets/Icons";
import OverflowTooltip from "../../../../../components/Tooltip/EllipsisTooltip";
import { palette } from "../../../../../theme/palette";

const Alarms: React.FC<any> = () => {
  const {
    showLoader,
    memoizedAlarmsData,
    handleAcknowledgePopup,
    open,
    handleClose,
    popupData,
    cardBackgroundColor,
    cardBorderColor,
    textColor,

    showImage,
    setBgInactive,
  } = AlarmsHandler();

  const colors = palette();

  const renderCards = () => {
    return (
      memoizedAlarmsData &&
      memoizedAlarmsData?.map((card: any) => (
        <Grid key={card.id} item xs={12} sm={6} md={4} lg={2.4} xl={2.4}>
          <Card
            sx={{
              boxShadow: 2,
              minWidth: "130px",
              margin: "5px",
              borderRadius: "5px",
              cursor:
                card.isActive && !card.isAcknowledged ? "pointer" : "default",
            }}
            onClick={
              card.isActive && !card.isAcknowledged
                ? () => handleAcknowledgePopup(card)
                : () => undefined
            }
          >
            <CardContent
              className={[
                "alarm-card",
                card.isActive && !card.isAcknowledged
                  ? "alarm-card-active"
                  : "",
                card.isActive && !card.isAcknowledged ? "alarm-card-green" : "",
              ].join(" ")}
              sx={{
                borderRadius: "5px",
                padding: "1px",
                backgroundColor: cardBackgroundColor(card),
                border: `3px solid ${cardBorderColor(card)}`,
              }}
            >
              <Typography
                component="div"
                className="alarm-title"
                sx={{ color: textColor(card) }}
                gutterBottom
              >
                <OverflowTooltip>{card.alarmName}</OverflowTooltip>
              </Typography>
              <Typography
                className="alarm-date"
                sx={{
                  color: colors.secondary.lighter,
                  fontFamily: "sans-serif",
                  fontStyle: "italic",
                }}
              >
                {card?.updatedOn
                  ? new Date(card.updatedOn * 1000)
                      .toLocaleString()
                      .replace(/ AM| PM/g, "")
                  : ""}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      ))
    );
  };

  return (
    <>
      {showLoader && (
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          sx={{ height: "calc(100% - 50px)" }}
          className="alarms-loader"
        >
          <img src={ICONS.LOADING_GIF} alt="loading-gif" />
        </Box>
      )}
      {showImage && (
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          className="no-alarms-data"
          sx={{ height: "calc(100% - 50px)" }}
        >
          <img src={ICONS.NO_ALARMS} alt="No data found" />
        </Box>
      )}

      <Box
        sx={{
          height: "calc(100% - 50px)",
          overflowY: "auto",
          overflowX: "auto",
          padding: "1px",
        }}
      >
        <Grid container>{renderCards()}</Grid>
      </Box>

      <Popup
        popupData={popupData}
        open={open}
        onClose={handleClose}
        setBgInactive={setBgInactive}
      />
    </>
  );
};

export default React.memo(Alarms);
