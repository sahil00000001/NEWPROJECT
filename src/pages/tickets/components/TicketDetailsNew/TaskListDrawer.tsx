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
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import AddIcon from "@mui/icons-material/Add";
import SearchIcon from "@mui/icons-material/Search";

interface TaskListDrawerProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  option?: any[];
}

const TaskListDrawer: React.FC<TaskListDrawerProps> = ({
  open,
  onClose,
  title = "Task List",
  option = [],
}) => {
  const [query, setQuery] = React.useState("");

  const filtered = React.useMemo(() => {
    const q = query?.trim().toLowerCase();
    if (!q) return option;
    return option?.filter(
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
      {/* Sticky Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          p: 2,
          gap: 1,
          bgcolor: "#e8eff5",
          borderBottom: "1px solid #dde6ed",
          position: "sticky",
          top: 0,
          zIndex: 1,
          flexShrink: 0,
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

      {/* Sticky Search Section */}
      <Box
        sx={{
          p: 2,
          bgcolor: "white",
          borderBottom: "1px solid #e0e0e0",
          position: "sticky",
          //   top: "73px",
          zIndex: 2,
          flexShrink: 0,
          height: "80px",
        }}
      >
        <TextField
          fullWidth
          size="small"
          placeholder="Search tasks here ..."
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

      {/* Scrollable Content */}
      <Box sx={{ flex: 1, overflow: "auto", minHeight: 0 }}>
        <List sx={{ p: 0 }}>
          {filtered?.length > 0 ? (
            filtered?.map((item) => (
              <ListItemButton
                key={item.id}
                sx={{
                  px: 2,
                  cursor: "auto",
                  "&:hover": {
                    backgroundColor: "transparent",
                  },
                  "&.Mui-focusVisible": {
                    backgroundColor: "transparent",
                  },
                }}
                divider
              >
                <ListItemText
                  primary={`${item.name} - ${item.frequency}` || "-"}
                  primaryTypographyProps={{
                    color: "#ff5a3c",
                    fontWeight: 500,
                    sx: {
                      cursor: "auto",
                    },
                  }}
                />
              </ListItemButton>
            ))
          ) : (
            <Box sx={{ py: 4, px: 2, textAlign: "center" }}>
              <Typography
                variant="body1"
                sx={{ color: "#666", fontStyle: "italic" }}
              >
                No records found
              </Typography>
            </Box>
          )}
        </List>
      </Box>
    </Drawer>
  );
};

export default TaskListDrawer;
