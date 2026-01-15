import { Drawer, Box, Typography, Button, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AssignUserModalHander from "../handlers/AssignUserModalHandler";
import CAutocomplete from "../../../components/formComponents/AutoComplete";
import { useThemeContext } from "../../../theme/ThemeProvider";
import { palette } from "../../../theme/palette";
import { t } from "i18next";

const AssignUserModal = ({
  open,
  handleClose,
  defaultValues,
  setSelectedUser,
  userListing,
}: any) => {
  const colors = palette();
  const { mode } = useThemeContext();

  const currentThemebutton =
    colors.FormButtonTheam[mode] || colors.FormButtonTheam.default;
  const buttonTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;

  const {
    control,
    isValid,
    isDirty,
    register,
    onSubmit,
    handleSubmit,
    formattedUserListing,
    handleModalClose,
  } = AssignUserModalHander({
    defaultValues,
    userListing,
    handleClose,
    setSelectedUser,
  });

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={() => handleModalClose(false)}
      PaperProps={{
        sx: {
          width: { xs: "100%", sm: "100%", md: "300px", lg: "400px" },
          height: "auto",
          maxHeight: "60vh !important",
          borderRadius: "12px 0 0 12px",
          position: "fixed",
          bottom: { xs: "29px", sm: "29px", md: "29px", lg: "29px" },
          right: 0,
          left: { xs: 0, sm: 0, md: "auto" },
          top: "36% !important",
        },
      }}
    >
      <Box
        sx={{
          // p: 2,
          height: "100%",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Drawer Header */}
        <Box
          sx={{
            background: "#fff",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #e0e0e0",
            px: 3,
            py: 2,
          }}
        >
          <Typography
            variant="subtitle1"
            fontWeight="bold"
            sx={{ fontSize: "16px" }}
          >
            {t("AssignUser", { ns: ["AllTickets"] })}
          </Typography>
          <IconButton onClick={() => handleModalClose(false)}>
            <CloseIcon />
          </IconButton>
        </Box>
        {/* Form Content */}
        <Box
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            background: "#fff",
          }}
        >
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            style={{ height: "100%", display: "flex", flexDirection: "column" }}
          >
            <Box sx={{ p: 3 }}>
              <CAutocomplete
                {...register("emailid")}
                name="emailid"
                label="Select User"
                control={control}
                options={formattedUserListing}
                defaultValue={defaultValues?.emailid}
                multiple={false}
              />
            </Box>

            {/* Action Buttons - Fixed at bottom */}
            <Box
              sx={{
                p: 3,
                display: "flex",
                justifyContent: "flex-end",
                gap: 1.5,
                mt: "auto",
                // pt: 2,
                borderTop: "1px solid #e0e0e0",

                // mx: -2,
                // px: 2,
              }}
            >
              <Button
                type="button"
                variant="outlined"
                onClick={() => handleModalClose(false)}
                size="small"
                sx={{
                  borderRadius: "6px",
                  textTransform: "none",
                  borderColor: buttonTheme.background,
                  color: buttonTheme.background,
                  minWidth: 80,
                  height: 36,
                  fontSize: "13px",
                  "&:hover": {
                    backgroundColor: `${buttonTheme.background}1A`,
                    borderColor: buttonTheme.background,
                  },
                }}
              >
                {t("Cancel", { ns: ["AllTickets"] })}
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={!isValid || !isDirty}
                color="error"
                onClick={onSubmit}
                size="small"
                sx={{
                  borderRadius: "6px",
                  textTransform: "none",
                  backgroundColor: currentThemebutton.background,
                  minWidth: 80,
                  height: 36,
                  fontSize: "13px",
                  "&:hover": {
                    backgroundColor: currentThemebutton.background,
                  },
                  "&:disabled": {
                    backgroundColor: "#cccccc",
                    color: "#666666",
                  },
                }}
              >
                {t("AssignUser", { ns: ["AllTickets"] })}
              </Button>
            </Box>
          </form>
        </Box>
      </Box>
    </Drawer>
  );
};

export default AssignUserModal;
