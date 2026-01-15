import { useCallback, useEffect, useState } from "react";
import { BG_IMAGE_FILE_PATH } from "../constants/FloorPlanConstants";

const LayerPopupHandler = ({
  initialValue,
  initialImage,
  onSubmit,
  open,
  onClose,
  selectedLayer,
}: any) => {
  const [layerName, setLayerName] = useState(initialValue);
  const [image, setImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(initialImage);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (open) {
      setLayerName(initialValue);
      setPreviewUrl(initialImage);

      setImage(null);
    }
  }, [open, initialValue, initialImage]);

  useEffect(() => {
    const currentlayer = selectedLayer.find(
      (item: any) => item.name === initialValue
    );

    if (currentlayer?.name === initialValue) {
      if (!previewUrl && currentlayer?.backgroundImage) {
        const fullUrl = currentlayer?.backgroundImage.startsWith("blob:")
          ? currentlayer?.backgroundImage
          : `${import.meta.env.VITE_API_URL.replace("api/", "")}` +
            BG_IMAGE_FILE_PATH +
            currentlayer?.backgroundImage;

        setPreviewUrl(fullUrl);
      }
    }
  }, [selectedLayer, initialValue, previewUrl, initialImage]);

  const handleSubmit = () => {
    if (layerName.trim()) {
      setIsUploading(true);

      setTimeout(() => {
        setIsUploading(false);

        onSubmit(layerName, image, previewUrl);
        onClose();
      }, 1000);
    }
  };

  const handleImageChange = useCallback(
    (file: File) => {
      const validTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
      if (!validTypes.includes(file.type)) {
        alert("Please upload a valid image file (JPEG, PNG, GIF, WEBP)");
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        alert("File size should be less than 5MB");
        return;
      }

      if (previewUrl && !initialImage && !previewUrl.startsWith("data:")) {
        URL.revokeObjectURL(previewUrl);
      }

      setImage(file);
      setPreviewUrl(URL.createObjectURL(file));
    },
    [previewUrl, initialImage]
  );

  const handleDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        const file = e.dataTransfer.files[0];
        handleImageChange(file);
      }
    },
    [handleImageChange]
  );

  const handleFileInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        const originalFile = e.target.files[0];

        // Remove spaces from filename
        const sanitizedFileName = originalFile.name.replace(/\s+/g, "_");

        const sanitizedFile = new File([originalFile], sanitizedFileName, {
          type: originalFile.type,
        });

        handleImageChange(sanitizedFile);
      }
    },
    [handleImageChange]
  );

  return {
    layerName,
    image,
    previewUrl,
    isDragging,
    isUploading,
    handleDragOver,
    handleDragLeave,
    handleSubmit,
    handleFileInputChange,
    handleDrop,
    handleDragEnter,
    setLayerName,
  };
};

export default LayerPopupHandler;
