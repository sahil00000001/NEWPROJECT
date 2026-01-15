import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import {
  Button,
  IconButton,
  Dialog,
  DialogContent,
  ToggleButton,
  Box,
  DialogTitle,
} from "@mui/material";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import "leaflet/dist/leaflet.css";
import L, { LatLngTuple } from "leaflet";
import MapHandler from "../../../handlers/widgets/mapHandler/MapHandler";
import WidgetPanel from "../../WidgetPanel";
import SiteComparison from "./CompareComponent";
import FullscreenControl from "./FullscreenControl";
import { palette } from "../../../../../../theme/palette";
import { ICONS } from "../../../../../../assets/Icons";
import { useTranslation } from "react-i18next";

const MapWidget: React.FC = () => {
  const colors = palette();
  const {
    markers,
    selectedSite,
    sitesToCompare,

    isLoading,
    date,

    isMapReady,
    dialogSelectedSite,
    isCompareDialogOpen,
    isDialogOpen,
    handleToggleCompare,
    handleCloseCompareDialog,
    handleOpenCompareDialog,
    handleCloseDialog,
    handleOpenDialog,
    setSelectedSite,

    setDialogSelectedSite,
  } = MapHandler();

  const { t } = useTranslation(["common", "map"]);

  const renderPopupContent = (site: any, isCompare = false) => (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 1.5,
        whiteSpace: "nowrap",
      }}
    >
      <Box
        sx={{
          fontSize: "16px",
          fontWeight: 500,
          color: site.siteUrl ? colors.widgets.red : colors.common.black,
          cursor: site.siteUrl ? "pointer" : "default",
        }}
        onClick={() => {
          if (site.siteUrl) {
            window.open(site.siteUrl, "_blank");
          }
        }}
      >
        {site.siteName}
      </Box>

      <Box>
        <Box sx={{ m: 0 }}>
          <strong>{t("City", { ns: ["map"] })}:</strong> {site.city || ""}
        </Box>
        <Box sx={{ m: 0 }}>
          <strong>{t("MaxMW", { ns: ["map"] })}:</strong> {site.maxMw || ""}
        </Box>
        <Box sx={{ m: 0 }}>
          <strong>{t("MWUsage", { ns: ["map"] })}:</strong> {site.mwUsage || ""}
        </Box>
        <Box sx={{ m: 0 }}>
          <strong>{t("CurrentPUE", { ns: ["map"] })}:</strong>
          {site.currentPUE || ""}
        </Box>
        <Box sx={{ m: 0 }}>
          <strong>
            {t("CurrentDCIE", { ns: ["map"] })}
            {"(%)"}:
          </strong>

          {site.currentDCIE || ""}
        </Box>
        <Box sx={{ m: 0 }}>
          <strong>
            {t("Temperature", { ns: ["map"] })}
            {"(°C)"}:
          </strong>

          {site.temperature ? `${site.temperature}` : ""}
        </Box>
        <Box sx={{ m: 0 }}>
          <strong>
            {t("Humidity", { ns: ["map"] })}
            {"(%)"}:
          </strong>

          {site.humidity ? `${site.humidity}` : ""}
        </Box>
      </Box>
      {isCompare && (
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, m: 0 }}>
          <Box>
            <strong>{t("AddtoCompare", { ns: ["map"] })}</strong>
          </Box>
          <ToggleButton
            value="check"
            disabled={
              sitesToCompare.length === 3 &&
              !sitesToCompare.some((s) => s.siteName === site.siteName)
            }
            selected={sitesToCompare.some((s) => s.siteName === site.siteName)}
            onChange={() => handleToggleCompare(site)}
            sx={{
              height: "20px",
              backgroundColor: sitesToCompare.some(
                (s) => s.siteName === site.siteName
              )
                ? colors.GlobalWidgets.DeepOrange
                : "inherit",
              "&.Mui-selected": {
                backgroundColor: colors.GlobalWidgets.DeepOrange,
                color: "white",
              },
              "&.Mui-selected:hover": {
                backgroundColor: colors.GlobalWidgets.DeepOrange,
              },
              "&:hover": {
                backgroundColor: colors.GlobalWidgets.WhiteSmoke,
              },
              padding: "4px",
            }}
          >
            <CheckIcon sx={{ height: "20px" }} />
          </ToggleButton>
        </Box>
      )}
    </Box>
  );

  const mapComponent = (
    <Box sx={{ height: "89%", position: "relative" }}>
      {isMapReady && (
        <MapContainer
          preferCanvas={true}
          style={{
            width: "100%",
            height: "100%",
          }}
          bounds={[
            [-85, -180],
            [85, 180],
          ]}
          center={[35.1264, 33.4299]}
          zoom={0}
          scrollWheelZoom={true}
          zoomControl={true}
          doubleClickZoom={true}
          dragging={true}
          worldCopyJump={true}
          maxBoundsViscosity={1.0}
          minZoom={2}
          maxZoom={18}
          maxBounds={[
            [-85, -Infinity],
            [85, Infinity],
          ]}
        >
          <FullscreenControl onOpenDialog={handleOpenDialog} />
          <TileLayer
            url=""
            noWrap={false}
            tileSize={256}
            maxZoom={18}
            minZoom={2}
            crossOrigin="anonymous"
            keepBuffer={16}
            updateWhenIdle={false}
            updateWhenZooming={false}
            zoomOffset={0}
            attribution='&copy; <a href="">OpenStreetMap</a> contributors'
          />

          {/* {geoJsonData && (
            <GeoJSON
              data={geoJsonData}
              onEachFeature={onEachCountry}
              key={geoJsonKey}
            />
          )} */}

          {markers.map(
            (marker: any) =>
              marker.latLong && (
                <Marker
                  key={marker.siteName}
                  position={
                    [marker.latLong[0], marker.latLong[1]] as LatLngTuple
                  }
                  icon={L.icon({
                    iconUrl: ICONS.MARKER,
                    iconSize: [25, 30],
                    iconAnchor: [12, 41],
                    popupAnchor: [1, -34],
                  })}
                  eventHandlers={{ click: () => setSelectedSite(marker) }}
                />
              )
          )}

          {selectedSite?.latLong && (
            <Popup
              position={
                [
                  selectedSite.latLong[0],
                  selectedSite.latLong[1],
                ] as LatLngTuple
              }
              eventHandlers={{ remove: () => setSelectedSite(null) }}
            >
              {renderPopupContent(selectedSite)}
            </Popup>
          )}
        </MapContainer>
      )}
    </Box>
  );

  return (
    <>
      <WidgetPanel
        toggleView={false}
        chartContent={mapComponent}
        dateFilter={false}
        noContent={markers.length === 0}
        widgetLoader={isLoading || !isMapReady}
        date={date}
        isMapWidget={true}
        name={"Sites"}
      />

      <Dialog
        open={isDialogOpen}
        onClose={handleCloseDialog}
        fullWidth
        PaperProps={{
          sx: {
            minWidth: "98%",
            minHeight: "88%",
            position: "relative",
            left: 0,
            right: 0,
            margin: 2,
          },
        }}
      >
        <DialogContent
          sx={{
            display: "flex",
            flexDirection: "column",
            padding: 0,
            height: "100%",
          }}
        >
          <Box
            sx={{
              position: "sticky",
              top: 0,
              backgroundColor: "white",
              zIndex: 1,
              display: "flex",
              justifyContent: "space-between",
              padding: "8px 16px",
              borderBottom: "1px solid #e0e0e0",
            }}
          >
            <DialogTitle sx={{ margin: 0, padding: 0 }}>
              {t("SiteComparison", { ns: ["map"] })}
            </DialogTitle>

            <div style={{ display: "flex", alignItems: "center" }}>
              <Button
                variant="contained"
                size="small"
                onClick={handleOpenCompareDialog}
                disabled={sitesToCompare.length < 2}
                sx={{
                  textTransform: "none",
                  backgroundColor: colors.widgets.red,
                  "&:hover": {
                    backgroundColor: colors.widgets.red,
                  },
                  "&:disabled": {
                    backgroundColor: colors.grey[400],
                    color: colors.grey[100],
                  },
                }}
              >
                {t("Compare", { ns: ["map"] })}
              </Button>

              <IconButton size="small" onClick={handleCloseDialog}>
                <CloseIcon />
              </IconButton>
            </div>
          </Box>

          <Box
            sx={{
              flex: 1,
              overflowY: "auto",
              padding: "0px",

              "&::-webkit-scrollbar": {
                width: "10px",
              },
              "&::-webkit-scrollbar-thumb": {
                backgroundColor: colors.grey[500],
                borderRadius: "8px",
              },
              "&::-webkit-scrollbar-track": {
                backgroundColor: colors.grey[200],
              },
            }}
          >
            <Box sx={{ height: "100vh", width: "100%", background: "yellow" }}>
              <MapContainer
                preferCanvas={true}
                style={{
                  height: "100%",
                  width: "100%",
                }}
                bounds={[
                  [-85, -180],
                  [85, 180],
                ]}
                zoom={1}
                scrollWheelZoom={true}
                zoomControl={true}
                doubleClickZoom={true}
                dragging={true}
                worldCopyJump={true}
                maxBoundsViscosity={1}
                minZoom={2}
                maxZoom={18}
                maxBounds={[
                  [-85, -Infinity],
                  [85, Infinity],
                ]}
              >
                <TileLayer
                  url=""
                  noWrap={false}
                  tileSize={256}
                  maxZoom={18}
                  minZoom={2}
                  crossOrigin="anonymous"
                  keepBuffer={16}
                  updateWhenIdle={false}
                  updateWhenZooming={false}
                  zoomOffset={0}
                  attribution='&copy; <a href="">OpenStreetMap</a> contributors'
                />

                {markers.map(
                  (marker: any) =>
                    marker.latLong && (
                      <Marker
                        key={marker.siteName}
                        position={
                          [marker.latLong[0], marker.latLong[1]] as LatLngTuple
                        }
                        icon={L.icon({
                          iconUrl: ICONS.MARKER,
                          iconSize: [25, 30],
                          iconAnchor: [12, 41],
                          popupAnchor: [1, -34],
                        })}
                        eventHandlers={{
                          click: () => {
                            setDialogSelectedSite(marker);
                            setSelectedSite(null);
                          },
                        }}
                      />
                    )
                )}

                {/* {geoJsonData && (
                  <GeoJSON
                    data={geoJsonData}
                    onEachFeature={onEachCountry}
                    key={geoJsonKey}
                  />
                )} */}

                {dialogSelectedSite?.latLong && (
                  <Popup
                    position={
                      [
                        dialogSelectedSite.latLong[0],
                        dialogSelectedSite.latLong[1],
                      ] as LatLngTuple
                    }
                    eventHandlers={{
                      remove: () => setDialogSelectedSite(null),
                    }}
                  >
                    {renderPopupContent(dialogSelectedSite, true)}
                  </Popup>
                )}
              </MapContainer>
            </Box>
          </Box>
        </DialogContent>
      </Dialog>

      <Dialog
        open={isCompareDialogOpen}
        onClose={handleCloseCompareDialog}
        fullWidth
        PaperProps={{
          sx: {
            minWidth: "98%",
            minHeight: "89%",
            position: "relative",
            left: 0,
            right: 0,
            margin: 2,
            overflow: "hidden",
          },
        }}
      >
        <DialogContent sx={{ p: 0 }}>
          <SiteComparison
            sites={sitesToCompare}
            onClose={handleCloseCompareDialog}
          />
        </DialogContent>
      </Dialog>
    </>
  );
};

export default MapWidget;
