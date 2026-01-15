import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from "@mui/material";
import Button from "../../../../components/formComponents/Button";
import { useTranslation } from "react-i18next";
import { useState, useEffect } from "react";

interface LayerPopupProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (name: string) => void;
  title: string;
  initialValue?: string;
}

const LayerPopup = ({
  open,
  onClose,
  onSubmit,
  title,
  initialValue = "",
}: LayerPopupProps) => {
  const { t } = useTranslation(["floors"]);
  const [layerName, setLayerName] = useState(initialValue);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setLayerName(initialValue);
      setError("");
    }
  }, [open, initialValue]);

  const handleSubmit = () => {
    const trimmedName = layerName.trim();

    if (!trimmedName) {
      setError(t("layerNameRequired", { ns: ["floors"] }));
      return;
    }

    onSubmit(trimmedName);
    onClose();
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === "Enter") {
      handleSubmit();
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLayerName(e.target.value);
    if (error) {
      setError("");
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          margin="dense"
          label={t("layerName", { ns: ["floors"] })}
          placeholder={t("layerNamePlaceholder", { ns: ["floors"] })}
          fullWidth
          value={layerName}
          onChange={handleChange}
          onKeyPress={handleKeyPress}
          size="small"
          sx={{
            mt: 2,
            mb: 1,
            "& .MuiInputBase-root": {
              minHeight: "40px",
            },
            "& .MuiInputLabel-root": {
              fontSize: "14px",
            },
          }}
          error={!!error}
          helperText={error}
          required
        />
      </DialogContent>
      <DialogActions>
        <Button
          onClick={onClose}
          variant="outlined"
          label={t("cancel", { ns: ["floors"] })}
          customStyle={{ color: "#000000" }}
        />
        <Button
          variant="contained"
          onClick={handleSubmit}
          label={t("apply", { ns: ["floors"] })}
          disabled={!layerName.trim()}
        />
      </DialogActions>
    </Dialog>
  );
};

export default LayerPopup;
