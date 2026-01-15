import { useState, useRef } from "react";
import {
  MenuItem,
  Select,
  IconButton,
  Box,
  SelectChangeEvent,
  Tooltip,
  Paper,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import ImageIcon from "@mui/icons-material/Image";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import LayerPopup from "./LayerPopup";
import { palette } from "../../../../theme/palette";
import { t } from "i18next";
import { showToast } from "../../../../components/toast/Toast";

interface LayerSelectorProps {
  activeLayer: string;
  layers: any[];
  backgroundImage?: string;
  onLayerChange: (layerId: string) => void;
  onAddLayer: (name: string) => void;
  onDeleteLayer: (layerId: string) => void;
  onRenameLayer: (layerId: string, newName: string) => void;
  onUploadBackground?: (image: File) => void;
}

const LayerSelector = ({
  activeLayer,
  layers,
  backgroundImage,
  onLayerChange,
  onAddLayer,
  onDeleteLayer,
  onRenameLayer,
  onUploadBackground,
}: LayerSelectorProps) => {
  const [isAddPopupOpen, setIsAddPopupOpen] = useState(false);
  const [isRenamePopupOpen, setIsRenamePopupOpen] = useState(false);
  const [selectedLayer, setSelectedLayer] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const colors = palette();

  const handleChange = (event: SelectChangeEvent<string>) => {
    const newValue = event.target.value;
    if (layers.some((layer) => layer.id === newValue) || newValue === "all") {
      onLayerChange(newValue);
    }
  };

  const handleRename = (layerId: string, currentName: string) => {
    setSelectedLayer({ id: layerId, name: currentName });
    setIsRenamePopupOpen(true);
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && onUploadBackground) {
      const validTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
      if (!validTypes.includes(file.type)) {
        showToast(t("invalidImageFile", { ns: ["floors"] }), "error");
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        showToast(t("fileSizeTooLarge", { ns: ["floors"] }), "error");
        return;
      }

      onUploadBackground(file);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const getPreviewUrl = (imgUrl: string | undefined) => {
    if (!imgUrl) return undefined;

    if (imgUrl.startsWith("blob:")) {
      return imgUrl;
    }

    if (imgUrl.startsWith("http")) {
      return imgUrl;
    }

    return `${import.meta.env.VITE_API_URL.replace(
      "api/",
      ""
    )}Uploads/005_FloorPlan/${imgUrl}`;
  };

  const previewUrl = getPreviewUrl(backgroundImage);

  return (
    <>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          padding: "8px 16px",
          borderBottom: "1px solid #e5e7eb",
        }}
      >
        <Select
          value={activeLayer}
          onChange={handleChange}
          size="small"
          MenuProps={{
            PaperProps: {
              style: {
                maxHeight: 300,
              },
            },
          }}
          sx={{
            flex: 1,
            minWidth: 120,
            "& .MuiSelect-select": {
              display: "flex",
              alignItems: "center",
            },
          }}
          renderValue={(selected) => {
            if (selected === "all") return t("allLayers", { ns: ["floors"] });
            const layer = layers.find((l) => l.id === selected);
            return layer ? layer.name : "";
          }}
        >
          <MenuItem value="all">{t("allLayers", { ns: ["floors"] })}</MenuItem>
          {layers.map((layer) => (
            <MenuItem
              key={layer.id}
              value={layer.id}
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                pr: 1,
              }}
            >
              <span>{layer.name}</span>
              <Box
                sx={{
                  display: "flex",
                  marginLeft: "auto",
                  gap: 0.5,
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRename(layer.id, layer.name);
                  }}
                >
                  <EditIcon fontSize="small" />
                </IconButton>

                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteLayer(layer.id);
                  }}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Box>
            </MenuItem>
          ))}
        </Select>
        <Tooltip title={t("addNewLayer", { ns: ["floors"] })}>
          <IconButton
            size="small"
            onClick={() => setIsAddPopupOpen(true)}
            sx={{
              backgroundColor: colors.common.orange,
              color: "white",
              "&:hover": {
                bgcolor: colors.common.orange,
              },
            }}
          >
            <AddIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      {activeLayer === "all" && (
        <Paper
          elevation={0}
          sx={{
            padding: "12px 16px",
            backgroundColor: "#f9fafb",
            borderBottom: "1px solid #e5e7eb",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mb: 1,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <ImageIcon sx={{ fontSize: 20, color: "#6b7280" }} />
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                {t("floorPlanBackground", { ns: ["floors"] })}
              </Typography>
            </Box>
            <Tooltip title={t("uploadBackgroundImage", { ns: ["floors"] })}>
              <IconButton
                size="small"
                onClick={() => fileInputRef.current?.click()}
                sx={{
                  backgroundColor: colors.common.orange,
                  color: "white",
                  "&:hover": {
                    bgcolor: colors.common.orange,
                    opacity: 0.9,
                  },
                }}
              >
                <CloudUploadIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>

          {previewUrl && (
            <Box
              sx={{
                mt: 1,
                p: 1,
                backgroundColor: "white",
                borderRadius: 1,
                border: "1px solid #e5e7eb",
              }}
            >
              <img
                src={previewUrl}
                alt={t("backgroundPreview", { ns: ["floors"] })}
                style={{
                  width: "100%",
                  height: "80px",
                  objectFit: "cover",
                  borderRadius: "4px",
                }}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </Box>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp"
            onChange={handleImageUpload}
            style={{ display: "none" }}
          />
        </Paper>
      )}

      <LayerPopup
        open={isAddPopupOpen}
        onClose={() => setIsAddPopupOpen(false)}
        onSubmit={(name) => onAddLayer(name)}
        title={t("addNewFloor", { ns: ["floors"] })}
      />

      <LayerPopup
        open={isRenamePopupOpen}
        onClose={() => {
          setIsRenamePopupOpen(false);
          setSelectedLayer(null);
        }}
        onSubmit={(newName) => {
          if (selectedLayer) {
            onRenameLayer(selectedLayer.id, newName);
          }
        }}
        title={t("renameLayer", { ns: ["floors"] })}
        initialValue={selectedLayer?.name || ""}
      />
    </>
  );
};

export default LayerSelector;
