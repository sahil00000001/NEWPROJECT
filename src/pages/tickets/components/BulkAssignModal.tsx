import React from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Box,
  IconButton,
  Select,
  MenuItem,
  FormControl,
  Button,
  Paper,
  Divider,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useTranslation } from "react-i18next";
import { palette } from "../../../theme/palette";
// import { useThemeContext } from "../../../theme/ThemeProvider";

interface BulkAssignModalProps {
  open: boolean;
  onClose: () => void;
  selectedTicketsData: any[];
  userList: any[];
  selectedAssignee: string;
  onAssigneeChange: (assignee: string) => void;
  onSave: () => void;
}

const BulkAssignModal: React.FC<BulkAssignModalProps> = ({
  open,
  onClose,
  selectedTicketsData,
  userList,
  selectedAssignee,
  onAssigneeChange,
  onSave,
}) => {
  const { t } = useTranslation(["common", "AllTickets"]);
  const colors = palette();
  //   const { mode } = useThemeContext();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          padding: 0,
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "16px 24px",
          borderBottom: `1px solid ${colors.grey[200]}`,
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600, fontSize: "18px" }}>
          {t("BulkAssign", { ns: ["AllTickets"] })}
        </Typography>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <Divider />
      <DialogContent sx={{ padding: "24px" }}>
        {/* Selected Tickets Section */}
        <Box sx={{ marginBottom: 3 }}>
          <Typography
            variant="subtitle2"
            sx={{
              marginBottom: 1.5,
              fontWeight: 600,
              color: colors.grey[900],
            }}
          >
            {t("SelectedTickets", { ns: ["AllTickets"] })}
          </Typography>
          <Paper
            variant="outlined"
            sx={{
              padding: 2,
              backgroundColor: colors.grey[100],
              border: `1px solid ${colors.grey[200]}`,
              borderRadius: 1,
              maxHeight: "120px",
              overflowY: "auto",
            }}
          >
            {selectedTicketsData.map((ticket, index) => (
              <Typography
                key={index}
                variant="body2"
                sx={{
                  marginBottom: index < selectedTicketsData.length - 1 ? 1 : 0,
                  color: colors.grey[800],
                }}
              >
                {ticket.id} - {ticket.type} - {ticket.taskName}
              </Typography>
            ))}
          </Paper>
        </Box>

        {/* Assignee Section */}
        <Box>
          <Typography
            variant="subtitle2"
            sx={{
              marginBottom: 1.5,
              fontWeight: 600,
              color: colors.grey[900],
            }}
          >
            {t("assignee", { ns: ["AllTickets"] })}
          </Typography>

          <FormControl fullWidth>
            <Select
              value={selectedAssignee}
              onChange={(e) => onAssigneeChange(e.target.value)}
              displayEmpty
              renderValue={(selected) => {
                if (!selected) {
                  return (
                    <Typography sx={{ color: colors.grey[500] }}>
                      {t("select_user_to_assign", { ns: ["AllTickets"] })}
                    </Typography>
                  );
                }
                const user = userList.find((u) => u.id === selected);
                return `${user?.name} - (${user?.email})`;
              }}
              sx={{
                ".MuiSelect-select": {
                  padding: "10px 14px",
                  fontSize: "14px",
                  color: selectedAssignee ? colors.grey[900] : colors.grey[500],
                },
                ".MuiOutlinedInput-notchedOutline": {
                  borderColor: colors.grey[300],
                },
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: colors.grey[400],
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: colors.grey[900],
                  borderWidth: "1px",
                },
              }}
            >
              {userList &&
                userList?.map((user) => (
                  <MenuItem key={user.id} value={user.id}>
                    <Typography sx={{ fontSize: "14px" }}>
                      {`${user.name} - (${user.email})`}
                    </Typography>
                  </MenuItem>
                ))}
            </Select>
          </FormControl>
        </Box>
      </DialogContent>
      <Divider />
      <DialogActions
        sx={{
          padding: "16px 24px",
          borderTop: `1px solid ${colors.grey[200]}`,
          gap: 2,
        }}
      >
        <Button
          variant="outlined"
          onClick={onClose}
          sx={{
            textTransform: "none",
            paddingX: 3,
            paddingY: 1,
            borderColor: colors.grey[400],
            color: colors.grey[900],
            "&:hover": {
              borderColor: colors.grey[500],
              backgroundColor: colors.grey[100],
            },
          }}
        >
          {t("Close", { ns: ["common"] })}
        </Button>
        <Button
          variant="contained"
          onClick={onSave}
          disabled={!selectedAssignee}
          sx={{
            textTransform: "none",
            paddingX: 3,
            paddingY: 1,
            backgroundColor: colors.orange.main, // Orange-red color like in screenshot
            color: "white",
            "&:hover": {
              backgroundColor: colors.orange.main, // Darker orange on hover
            },
            "&:disabled": {
              backgroundColor: colors.grey[300],
              color: colors.grey[500],
            },
          }}
        >
          {t("Save", { ns: ["common"] })}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default BulkAssignModal;
