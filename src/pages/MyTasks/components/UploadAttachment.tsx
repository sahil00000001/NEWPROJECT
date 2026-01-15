import React, { useCallback, useState, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import { Box, Typography } from "@mui/material";
import FileUploadIcon from "@mui/icons-material/FileUpload";

interface FileData {
  name: string;
  size: number;
  type: string;
  file: File;
}

interface UploadAttachmentProps {
  onFileSelected?: (file: FileData | null) => void;
  initialFile?: FileData | null;
}

export const UploadAttachment: React.FC<UploadAttachmentProps> = ({
  onFileSelected,
  initialFile = null,
}) => {
  const [file, setFile] = useState<FileData | null>(initialFile);

  useEffect(() => {
    if (initialFile) {
      setFile(initialFile);
    }
  }, [initialFile]);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        const newFile: FileData = {
          name: acceptedFiles[0].name,
          size: acceptedFiles[0].size,
          type: acceptedFiles[0].type,
          file: acceptedFiles[0],
        };
        setFile(newFile);
        if (onFileSelected) {
          onFileSelected(newFile);
        }
      }
    },
    [onFileSelected]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: 1,
  });

  return (
    <Box sx={{ width: "100%" }}>
      <Box
        {...getRootProps()}
        sx={{
          border: "2px dashed",
          borderColor: isDragActive ? "#f4511e" : "rgba(0, 0, 0, 0.12)",
          borderRadius: "12px",
          p: 3,
          textAlign: "center",
          backgroundColor: isDragActive ? "rgba(244, 81, 30, 0.04)" : "#f5f5f5",
          cursor: "pointer",
          transition: "all 0.3s ease",
          "&:hover": {
            borderColor: "#f4511e",
            backgroundColor: "rgba(244, 81, 30, 0.04)",
          },
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "180px",
        }}
      >
        <input {...getInputProps()} />
        <FileUploadIcon
          sx={{
            fontSize: 50,
            color: isDragActive ? "#f4511e" : "rgba(0, 0, 0, 0.54)",
            mb: 2,
          }}
        />
        <Typography variant="h6" sx={{ mb: 1 }}>
          {isDragActive ? "Drop file here" : "Upload File"}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Drag & drop a file here, or click to select
        </Typography>
      </Box>
      {file && (
        <Box
          sx={{
            mt: 2,
            p: 2,
            bgcolor: "#f5f5f5",
            borderRadius: "8px",
            display: "flex",
            alignItems: "center",
          }}
        >
          <Typography sx={{ flex: 1 }}>{file.name}</Typography>
        </Box>
      )}
    </Box>
  );
};
