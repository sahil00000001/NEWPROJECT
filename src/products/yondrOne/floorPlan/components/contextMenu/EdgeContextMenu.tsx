import { useState } from "react";
import { useTranslation } from "react-i18next";
import { EdgeContextMenuProps } from "./../../models/FloorPlanInterfaces";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import LabelIcon from "@mui/icons-material/Label";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
} from "@mui/material";

interface ExtendedEdgeContextMenuProps extends EdgeContextMenuProps {
  currentLabel?: string;
  onLabelChange: (edgeId: string, label: string) => void;
}

const EdgeContextMenu = ({
  x,
  y,
  edgeId,
  currentLabel = "",
  onDelete,
  onLabelChange,
  onClose,
}: ExtendedEdgeContextMenuProps) => {
  const { t } = useTranslation(["floorPlan", "floors"]);
  const [isLabelDialogOpen, setIsLabelDialogOpen] = useState(false);
  const [labelText, setLabelText] = useState(currentLabel);

  const handleLabelClick = () => {
    setLabelText(currentLabel);
    setIsLabelDialogOpen(true);
  };

  const handleLabelSubmit = () => {
    onLabelChange(edgeId, labelText);
    setIsLabelDialogOpen(false);
    onClose();
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === "Enter") {
      handleLabelSubmit();
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 999,
        }}
        onClick={onClose}
      />

      {/* Context Menu */}
      <div
        style={{
          position: "fixed",
          left: x,
          top: y,
          background: "white",
          boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
          borderRadius: "8px",
          padding: "8px",
          zIndex: 1000,
          minWidth: "180px",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={handleLabelClick}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            width: "100%",
            padding: "8px 12px",
            border: "none",
            borderRadius: "4px",
            background: "white",
            color: "#1976d2",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: "500",
            transition: "background 0.2s",
            marginBottom: "4px",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "#e3f2fd";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "white";
          }}
        >
          {currentLabel ? <EditIcon fontSize="small" /> : <LabelIcon fontSize="small" />}
          {currentLabel ? t("editLabel", { ns: ["floorPlan"] }) : t("addLabel", { ns: ["floorPlan"] })}
        </button>

        {currentLabel && (
          <button
            onClick={() => {
              onLabelChange(edgeId, "");
              onClose();
            }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              width: "100%",
              padding: "8px 12px",
              border: "none",
              borderRadius: "4px",
              background: "white",
              color: "#f57c00",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: "500",
              transition: "background 0.2s",
              marginBottom: "4px",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#fff3e0";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "white";
            }}
          >
            <LabelIcon fontSize="small" />
            {t("removeLabel", { ns: ["floorPlan"] })}
          </button>
        )}

        <button
          onClick={() => {
            onDelete(edgeId);
            onClose();
          }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            width: "100%",
            padding: "8px 12px",
            border: "none",
            borderRadius: "4px",
            background: "white",
            color: "#d32f2f",
            cursor: "pointer",
            fontSize: "14px",
            fontWeight: "500",
            transition: "background 0.2s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "#ffebee";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "white";
          }}
        >
          <DeleteIcon fontSize="small" />
          {t("deleteConnection", { ns: ["floors"] })}
        </button>
      </div>

      {/* Label Dialog */}
      <Dialog 
        open={isLabelDialogOpen} 
        onClose={() => setIsLabelDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          {currentLabel ? t("editConnectionLabel", { ns: ["floorPlan"] }) : t("addConnectionLabel", { ns: ["floorPlan"] })}
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label={t("connectionLabel", { ns: ["floorPlan"] })}
            placeholder={t("enterConnectionLabel", { ns: ["floorPlan"] })}
            fullWidth
            value={labelText}
            onChange={(e) => setLabelText(e.target.value)}
            onKeyPress={handleKeyPress}
            size="small"
            sx={{
              mt: 2,
              "& .MuiInputBase-root": {
                minHeight: "40px",
              },
              "& .MuiOutlinedInput-root": {
                "&.Mui-focused fieldset": {
                  borderColor: "#FA4616",
                },
              },
              "& .MuiInputLabel-root.Mui-focused": {
                color: "#FA4616",
              },
            }}
          />
        </DialogContent>
        <DialogActions>
          <Button 
            onClick={() => setIsLabelDialogOpen(false)}
            variant="outlined"
            sx={{
              color: "#000000",
              borderColor: "#000000",
              "&:hover": {
                borderColor: "#000000",
                backgroundColor: "rgba(0, 0, 0, 0.04)",
              },
            }}
          >
            {t("cancel", { ns: ["common"] })}
          </Button>
          <Button 
            onClick={handleLabelSubmit}
            variant="contained"
            sx={{
              backgroundColor: "#FA4616",
              "&:hover": {
                backgroundColor: "#d93a0f",
              },
            }}
          >
            {t("apply", { ns: ["common"] })}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default EdgeContextMenu;