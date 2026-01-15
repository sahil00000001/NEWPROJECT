import React from "react";
import {
  Drawer,
  Box,
  IconButton,
  Typography,
  TextField,
  InputAdornment,
  List,
  ListItemButton,
  ListItemText,
  Divider,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";
import TicketsDetailshandlers from "../../../handlers/TicketsDetailshandlers";

interface AssetListDrawerProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  option?: any[];
}

const AssetListDrawer: React.FC<AssetListDrawerProps> = ({
  open,
  onClose,
  title = "Asset List",
  option = [],
}) => {
  const [query, setQuery] = React.useState("");
  const { handleAssetDetails } = TicketsDetailshandlers();

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return option;
    return option.filter(
      (item) => item.name && item.name.toLowerCase().includes(q)
    );
  }, [query, option]);

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: "100%", sm: "100%", md: "300px", lg: "400px" },
          maxHeight: "60vh",
          borderRadius: "12px 0 0 12px",
          position: "fixed",
          bottom: "35px",
          right: 0,
          left: { xs: 0, sm: 0, md: "auto" },
          top: "36%",
          display: "flex",
          flexDirection: "column",
        },
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          p: 2,
          gap: 1,
          bgcolor: "#e8eff5",
          borderBottom: "1px solid #dde6ed",
        }}
      >
        <AddIcon sx={{ color: "#ff5a3c" }} />
        <Typography variant="subtitle1" sx={{ fontWeight: 600, flex: 1 }}>
          {title}
        </Typography>
        <IconButton size="small" onClick={onClose}>
          <CloseIcon />
        </IconButton>
      </Box>

      <Box sx={{ p: 2, pb: 1 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Search assets here ..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
          variant="outlined"
          sx={{
            "& .MuiOutlinedInput-root": {
              borderRadius: 2.5,
              backgroundColor: "#f6f8fa",
            },
          }}
        />
      </Box>
      <Divider />

      <List sx={{ p: 0 }}>
        {filtered.length > 0 ? (
          filtered.map((item) => (
            <ListItemButton key={item.id} sx={{ px: 2 }} divider>
              <ListItemText
                onClick={() => handleAssetDetails(Number(item.id))}
                primary={item.name || "-"}
                primaryTypographyProps={{ color: "#ff5a3c", fontWeight: 500 }}
              />
            </ListItemButton>
          ))
        ) : (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              py: 4,
              px: 2,
            }}
          >
            <Typography
              variant="body1"
              sx={{
                color: "#666",
                textAlign: "center",
                fontStyle: "italic",
              }}
            >
              No records found
            </Typography>
          </Box>
        )}
      </List>
    </Drawer>
  );
};

export default AssetListDrawer;
