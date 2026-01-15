import CloseIcon from "@mui/icons-material/Close";
import {
  Box,
  Button,
  Drawer,
  IconButton,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { Html5Qrcode } from "html5-qrcode";
import QrCodeScannerIcon from "@mui/icons-material/QrCodeScanner";
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import ReportProblemIcon from "@mui/icons-material/ReportProblem";
import {
  setAttendedAssetsList,
  setFormErrors,
} from "../../../redux/TicketsRedux";
import { palette } from "../../../../../theme/palette";
import { useThemeContext } from "../../../../../theme/ThemeProvider";
import { showToast } from "../../../../../components/toast/Toast";
import { ERROR, SUCCESS } from "../../../constants/TicketsConstants";
import { useTranslation } from "react-i18next";
import { ICONS } from "../../../../../assets/Icons";
import { MATCH_QR_CODE_DATA } from "../../../../../core/utilities/Regex";

const RUNNING = "RUNNING";
const LOADING = "LOADING";

const QRCodeScannerViewPort = ({
  attendAsset,
  isDrawerOpen,
  closeDrawer,
}: {
  attendAsset: (id: number) => void;
  isDrawerOpen: boolean;
  closeDrawer: any;
}) => {
  const { t } = useTranslation(["common", "AllTickets"]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const assetsList = useSelector(
    (state: any) => state.TicketsState?.assetListData ?? []
  );
  const scannerDetails = useRef<{
    scannerObj: null | Html5Qrcode;
    status: string;
  }>({
    scannerObj: null,
    status: "",
  });
  let html5QrCode: Html5Qrcode | null =
    scannerDetails.current?.scannerObj ?? null;

  const colors = palette();
  const { mode } = useThemeContext();
  const buttonTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;
  const isToastShown = useRef<ReturnType<typeof setTimeout> | null>(null);

  const config = {
    fps: 10,
    qrbox: (viewfinderWidth: any, viewfinderHeight: any) => {
      const size = Math.min(viewfinderHeight, viewfinderWidth);
      return {
        width: 0.8 * size,
        height: 0.8 * size,
      };
    },
    videoConstraints: {
      aspectRatio: 1.77778,
    },
  };

  const qrCodeSuccessCallback = (decodedText: any, _decodedResult: any) => {
    let id = 0;
    let name = "";
    const match = decodedText.match(MATCH_QR_CODE_DATA);
    if (match && match[1]) {
      id = Number(match[1].trim()) ?? 0;
    } else if (match && match[2]) {
      name = match[2].trim();
    }
    const asset = assetsList.find((asset: any) =>
      id ? asset.id === id : asset.name === name
    );

    if (asset) {
      id = asset.id;
      attendAsset(id);
      if (!isToastShown.current) {
        showToast(
          (asset?.name ? asset?.name + " - " : "") +
            t("AssetAttendedSuccessfully", { ns: ["AllTickets"] }),
          SUCCESS
        );
        isToastShown.current = setTimeout(() => {
          isToastShown.current = null;
        }, 4000);
      }
    } else {
      if (!isToastShown.current) {
        showToast(
          t("ScannedAssetNotPartOfTask", { ns: ["AllTickets"] }),
          ERROR
        );
        isToastShown.current = setTimeout(() => {
          isToastShown.current = null;
        }, 4000);
      }
    }
  };

  useEffect(() => {
    if (!isDrawerOpen || scannerDetails.current.status) return;

    const startingonce = async () => {
      await startScanner();
    };

    startingonce();

    return () => {
      handleOnClose();
    };
  }, [isDrawerOpen]);

  const startScanner = async () => {
    try {
      setErrorMessage(null);

      if (scannerDetails.current.status) return;

      scannerDetails.current = { scannerObj: null, status: LOADING };

      html5QrCode = new Html5Qrcode("reader");
      html5QrCode
        .start(
          { facingMode: "environment" },
          config,
          qrCodeSuccessCallback,
          (_error) => {}
        )
        .then(() => {
          scannerDetails.current = {
            scannerObj: html5QrCode,
            status: RUNNING,
          };
        })
        .catch((err) => {
          scannerDetails.current = { scannerObj: null, status: "" };

          if (String(err).includes("NotAllowedError")) {
            setErrorMessage(t("AllowCameraPermission", { ns: ["AllTickets"] }));
          } else if (String(err).includes("NotFoundError")) {
            setErrorMessage(t("NoCameraFound", { ns: ["AllTickets"] }));
          } else if (String(err).includes("NotReadableError")) {
            setErrorMessage(t("CameraAlreadyInUse", { ns: ["AllTickets"] }));
          } else {
            setErrorMessage(t("UnexpectedCameraError", { ns: ["AllTickets"] }));
            console.error("Unhandled camera error:", err);
          }
        });
    } catch (error) {
      console.error(error);
    }
  };

  const closeScanner = () => {
    try {
      if (html5QrCode && scannerDetails.current.status === RUNNING) {
        html5QrCode
          .stop()
          .then((_ignore) => {
            closeDrawer();
          })
          .catch((err) => {
            console.error(err);
          });
        scannerDetails.current.status = "";
      } else if (scannerDetails.current.status === "") {
        closeDrawer();
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleOnClose = () => {
    closeScanner();
  };

  return (
    <Box
      sx={{ height: "100%", mt: 7, display: "flex", flexDirection: "column" }}
    >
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
          {t("QRCodeScanner", { ns: ["AllTickets"] })}
        </Typography>
        <IconButton onClick={handleOnClose}>
          <CloseIcon />
        </IconButton>
      </Box>

      <div
        id="reader"
        style={{
          maxWidth: 1200,
          maxHeight: 700,
        }}
      >
        {t("QRCodeScanner", { ns: ["AllTickets"] })}
      </div>

      {errorMessage && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            color: colors.common.red,
            marginTop: "8px",
          }}
        >
          <ReportProblemIcon sx={{ color: colors.common.red }} />
          {errorMessage}
        </div>
      )}

      <div
        style={{
          marginTop: "auto",
          display: "flex",
          justifyContent: "flex-end",
        }}
      >
        <Button
          variant="contained"
          color="primary"
          sx={{
            backgroundColor: buttonTheme.background,
            marginTop: "5px",
            borderRadius: "10px",
            "&:hover": {
              backgroundColor: buttonTheme.background,
            },
          }}
          onClick={handleOnClose}
        >
          {t("StopScanning", { ns: ["AllTickets"] })}
        </Button>
      </div>
    </Box>
  );
};

const QRCodeScanner = () => {
  const colors = palette();
  const { mode } = useThemeContext();
  const theme = useTheme();
  const { t } = useTranslation(["common", "AllTickets"]);
  const isSmallScreen = useMediaQuery(theme.breakpoints.down("md"));

  const buttonTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  const latestSelectedList = useRef<any[]>([]);
  const dispatch = useDispatch();
  const selectedList = useSelector(
    (state: any) => state.TicketsState?.attendedAssetsList ?? []
  );
  latestSelectedList.current = selectedList;

  const handleDrawerOpen = () => {
    setIsDrawerOpen(true);
  };

  const handleDrawerClose = () => {
    setIsDrawerOpen(false);
  };

  const attendAsset = (assetId: number) => {
    const updatedSet = new Set(latestSelectedList.current);
    updatedSet.add(assetId);
    dispatch(setFormErrors({}));
    dispatch(setAttendedAssetsList([...updatedSet]));
  };

  return (
    <>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "20px",
          padding: "10px",
        }}
      >
        <Box
          sx={{
            width: "100%",
            display: "flex",
            justifyContent: "flex-start",
          }}
        >
          <img
            src={ICONS.SCANNING_QR_CODE}
            alt={t("ScanQRCode", { ns: ["AllTickets"] })}
            style={{
              width: isSmallScreen ? "320px" : "420px",
              height: "auto",
            }}
          />
        </Box>

        <Button
          variant="outlined"
          color="primary"
          startIcon={<QrCodeScannerIcon />}
          sx={{
            width: 200,
            fontSize: "14px",
            borderColor: buttonTheme.background,
            color: buttonTheme.background,
            borderRadius: "10px",
            textTransform: "none",
            "&:hover": {
              borderColor: buttonTheme.background,
              backgroundColor: `${buttonTheme.background}1A`,
            },
          }}
          onClick={handleDrawerOpen}
        >
          {t("ScanQRCode", { ns: ["AllTickets"] })}
        </Button>
      </Box>

      <Drawer
        anchor={isSmallScreen ? "bottom" : "right"}
        open={isDrawerOpen}
        sx={{
          "& .MuiDrawer-paper": {
            width: { xs: "100%", sm: "100%", md: "50%" },
            backgroundColor: "#fff",
            padding: "20px",
            height: "96vh",
            bottom: { xs: "31px", sm: "31px", md: "0px" },
          },
        }}
      >
        <QRCodeScannerViewPort
          attendAsset={attendAsset}
          isDrawerOpen={isDrawerOpen}
          closeDrawer={handleDrawerClose}
        />
      </Drawer>
    </>
  );
};

export default QRCodeScanner;
