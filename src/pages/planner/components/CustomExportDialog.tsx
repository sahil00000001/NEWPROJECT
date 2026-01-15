import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  Button,
  Typography,
  Box,
  IconButton,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { Dayjs } from "dayjs";
import { useTranslation } from "react-i18next";
import { palette } from "../../../theme/palette";
import { useSelector } from "react-redux";
import { getTimeZoneAndLocale } from "../../../core/utilities/Misc";
import { RootState } from "../../../store/Store";
import { getUserDateFormat } from "../../../components/dateFormat/DateFromat";

interface CustomExportDialogProps {
  open: boolean;
  onClose: () => void;
  onExport: (customStartDate: string) => void;
  dateFormat?: string;
}

const CustomExportDialog: React.FC<CustomExportDialogProps> = ({
  open,
  onClose,
  onExport,
}) => {
  const { t } = useTranslation(["planner", "common"]);
  const colors = palette();
  const defaultSite = useSelector((store: RootState) => store.appState);
  const { locale } = getTimeZoneAndLocale(defaultSite);
  const dateFormat = getUserDateFormat(locale, false);
  const [customStartDate, setCustomStartDate] = useState<Dayjs | null>(null);

  const handleClose = () => {
    setCustomStartDate(null);
    onClose();
  };


  const handleExport = () => {
    if (customStartDate) {
      const formattedDate = customStartDate.format("YYYY-MM-DD");
      onExport(formattedDate);
      setCustomStartDate(null);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      PaperProps={{
        sx: {
          borderRadius: "12px",
          width: "450px",
          maxWidth: "90vw",
          backgroundColor: colors.common.white
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          p: 2,
          backgroundColor: colors.GlobalWidgets.WhiteSmoke,
          borderBottom: "1px solid #E0E0E0",
        }}
      >
        <Typography sx={{ fontWeight: 600, fontSize: "18px" }}>
          {t("title", { ns: ["planner"] })}
        </Typography>
        <IconButton onClick={handleClose} size="small">
          <CloseIcon />
        </IconButton>
      </Box>

      <DialogContent sx={{ pt: 3, pb: 2 }}>
        {/* Info Banner */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            p: 1,
            mb: 3,
            borderRadius: "8px",
            backgroundColor: "#FFF5F2",
            borderLeft: `3px solid ${colors.orange.main}`,
          }}
        >
          <InfoOutlinedIcon
            sx={{ fontSize: 18, color: colors.orange.main }}
          />
          <Typography
            variant="body2"
            sx={{ color: colors.orange.main, fontWeight: 500, fontSize: "13px" }}
          >
            {t("custom52Desc", { ns: ["planner"] })}
          </Typography>
        </Box>

        {/* Date Picker Section */}
        <Typography
          sx={{
            fontWeight: 600,
            fontSize: "14px",
            mb: 0.5,
            color: "text.primary",
          }}
        >
          {t("selectStartDate", { ns: ["planner"] })}
        </Typography>

          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Box sx={{ "& .MuiFormControl-root": { height: "55px" } }}>
            <DatePicker
              value={customStartDate}
              onChange={(date) => setCustomStartDate(date)}
              format={dateFormat}
              slotProps={{
                field: { clearable: true },
                textField: {
                  fullWidth: true,
                  size: "small",
                  placeholder: t("selectStartDate", { ns: ["planner"] }),
                  InputProps: {
                    sx: {
                      borderRadius: "8px",
                      backgroundColor: "#FAFAFA",
                      "&:hover .MuiOutlinedInput-notchedOutline": {
                        borderColor: colors.orange.main,
                      },
                      "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                        borderColor: colors.orange.main,
                      },
                    },
                  },
                },
              }}
            />
            </Box>
          </LocalizationProvider>

        {/* Selected Date Range Banner */}
          {customStartDate && (
            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0.5,
                mt: -0.5,
                px: 1.5,
                py: 0.5,
                borderRadius: "8px",
                backgroundColor: "#FFF0EB",
              }}
            >
              <CalendarTodayIcon sx={{ fontSize: 14, color: colors.orange.main }} />
              <Typography
                variant="caption"
                sx={{ color: colors.orange.main, fontWeight: 500 }}
              >
                {customStartDate.format(dateFormat)}
                {" – "}
                {customStartDate.add(364, "day").format(dateFormat)}
              </Typography>
            </Box>
          )}

        {/* Action Buttons */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 1.5,
            mt: customStartDate ? 2.5 : 1.5,
            mx: -3,
            mb: -2,
            p: 2,
            backgroundColor: colors.GlobalWidgets.WhiteSmoke,
            borderTop: "1px solid #E0E0E0",
          }}
        >
        <Button
          onClick={handleClose}
          variant="outlined"
          sx={{
            borderRadius: "8px",
            textTransform: "none",
            px: 3,
            color: colors.grey[600],
            borderColor: colors.grey[400],
            backgroundColor: colors.grey[100],
              "&:hover": {
                borderColor: colors.grey[400],
                backgroundColor: colors.grey[200],
              },
            }}
          >
            {t("cancel", { ns: ["common"] })}
          </Button>
          <Button
            variant="contained"
            disabled={!customStartDate}
            onClick={handleExport}
            sx={{
              borderRadius: "8px",
              textTransform: "none",
              px: 3,
              backgroundColor: colors.orange.main,
              "&:hover": {
                backgroundColor: "#E03E10",
              },
              "&.Mui-disabled": {
                backgroundColor: colors.grey[300],
                color: colors.grey[500],
              },
            }}
          >
            {t("export", { ns: ["common"] })}
          </Button>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default CustomExportDialog;