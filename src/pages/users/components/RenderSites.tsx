import React from "react";
import {
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useTranslation } from "react-i18next";
import { CellRendererProps } from "../model/FormInterface";
import RenderSitesHandlers from "../handlers/RenderSitesHandlers";
import { useUserStyles } from "../UserStyles";
import InputAdornment from "@mui/material/InputAdornment";
import ClearIcon from "@mui/icons-material/Clear";
import { ICONS } from "../../../assets/Icons";

const RenderSites: React.FC<CellRendererProps> = ({
  value,
  maxDisplayLength = 2,
}) => {
  const displayedItems = value?.slice(0, maxDisplayLength).join(", ");
  const {
    open,
    filteredItems,
    searchTerm,
    handleClickOpen,
    setSearchTerm,
    handleClose,
  } = RenderSitesHandlers({
    value,
  });

  const classes = useUserStyles();
  const { t } = useTranslation(["users", "common"]);
  const { NO_ALARMS } = ICONS;

  return (
    <>
      <Typography variant="body2" sx={{ top: "18px", position: "relative" }}>
        {value.length > maxDisplayLength ? (
          <>
            {displayedItems},{" "}
            <span className={classes.seeMoreText} onClick={handleClickOpen}>
              {t("SeeMore", { ns: ["users"] })}
            </span>
          </>
        ) : (
          value.join(", ")
        )}
      </Typography>
      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
        <DialogTitle className={classes.dialogTitle}>
          {t("Sites", { ns: ["users"] })}
        </DialogTitle>
        
        <IconButton
          aria-label="close"
          onClick={handleClose}
          className={classes.closeButton}
          sx={{ 
            position: "absolute", 
            top: 8, 
            right: 8 
          }}
        >
          <CloseIcon />
        </IconButton>
        
        <DialogContent sx={{ padding: '8px 16px' }}>
          <Box className={classes.boxContainer}>
            <TextField
              className={classes.searchField}
              placeholder={t("SearchHere", { ns: ["common"] })}
              variant="outlined"
              fullWidth
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                endAdornment: searchTerm && (
                  <InputAdornment position="end">
                    <ClearIcon
                      style={{ cursor: "pointer" }}
                      onClick={() => setSearchTerm("")}
                    />
                  </InputAdornment>
                ),
              }}
            />
            <Box 
              className={classes.scrollableList}
              sx={{ 
                minHeight: '80px', 
                maxHeight: '200px', 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center' 
              }}
            >
              {filteredItems.length > 0 ? (
                <Typography variant="body1">{filteredItems.join(", ")}</Typography>
              ) : (
                <Box 
                  display="flex" 
                  justifyContent="center" 
                  alignItems="center" 
                  sx={{ 
                    height: '100%', 
                    width: '100%' 
                  }}
                >
                  <img 
                    src={NO_ALARMS} 
                    alt={t("No Records Available", {ns: ["common"]})}
                    style={{ 
                      maxWidth: "150px", 
                      maxHeight: "150px", 
                      objectFit: 'contain' 
                    }} 
                  />
                </Box>
              )}
            </Box>
          </Box>
        </DialogContent>
        
        <DialogActions sx={{ padding: '8px 16px' }}></DialogActions>
      </Dialog>
    </>
  );
};

export default RenderSites;