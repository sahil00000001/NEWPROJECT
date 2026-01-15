import { Modal, Box, Typography, Button, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AssignUserModalHander from "../handlers/AssignUserModalHandler";
import CAutocomplete from "../../../components/formComponents/AutoComplete";
import { useThemeContext } from "../../../theme/ThemeProvider";
import { palette } from "../../../theme/palette";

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
  const { control, isValid, isDirty, register, onSubmit, handleSubmit } =
    AssignUserModalHander({
      defaultValues,
      userListing,
      handleClose,
      setSelectedUser,
    });
  return (
    <Modal open={open} onClose={handleClose}>
      <Box
        sx={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 600,
          bgcolor: "white",
          boxShadow: 24,
          p: 3,
          borderRadius: 2,
        }}
      >
        {/* Modal Header */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 2,
          }}
        >
          <Typography variant="h6" fontWeight="bold">
            Assign User
          </Typography>
          <IconButton onClick={handleClose}>
            <CloseIcon />
          </IconButton>
        </Box>
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <CAutocomplete
            {...register("emailid")}
            name="emailid"
            label=""
            control={control}
            options={userListing || []}
            defaultValue={defaultValues?.emailid}
            multiple={false}
          />
          <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 3 }}>
            <Button
              type="button"
              variant="outlined"
              onClick={handleClose}
              sx={{
                borderColor: buttonTheme.background,
                color: buttonTheme.background,
                mr: 2,
                "&:hover": {
                  backgroundColor: `${buttonTheme.background}1A`,
                  borderColor: buttonTheme.background,
                },
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={!isValid || !isDirty}
              color="error"
              onClick={onSubmit}
              sx={{
                backgroundColor: currentThemebutton.background,

                "&:hover": {
                  backgroundColor: currentThemebutton.background,
                },
              }}
            >
              Assign User
            </Button>
          </Box>
        </form>
      </Box>
    </Modal>
  );
};

export default AssignUserModal;
