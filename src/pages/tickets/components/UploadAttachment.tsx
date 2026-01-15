import React, { useCallback, useState, useEffect } from "react";
import { useDropzone } from "react-dropzone";
import { Box, Typography, IconButton, Alert } from "@mui/material";
import FileUploadIcon from "@mui/icons-material/FileUpload";
import DeleteIcon from "@mui/icons-material/Delete";

interface FileData {
  name: string;
  size: number;
  type: string;
  file: File;
  id: string;
}

interface UploadAttachmentProps {
  onFileSelected?: (files: FileData[]) => void;
  initialFiles?: FileData[];
  maxFiles?: number;
  maxFileSize?: number; // in MB
  acceptedFileTypes?: string[];
}

export const UploadAttachment: React.FC<UploadAttachmentProps> = ({
  onFileSelected,
  initialFiles = [],
  maxFiles = 10,
  maxFileSize = 10, // 10MB default
  acceptedFileTypes = [
    "application/pdf", // PDF
    "application/msword", // DOC
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // DOCX
    "image/png", // PNG
    "image/jpeg", // JPG
    "image/jpg", // JPG
    "image/gif", // GIF
    "application/vnd.ms-excel", // XLS
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", // XLSX
    "text/csv", // CSV
  ],
}) => {
  const [files, setFiles] = useState<FileData[]>(initialFiles);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (initialFiles.length > 0) {
      setFiles(initialFiles);
    }
  }, [initialFiles]);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const validateFile = (file: File): string | null => {
    // Check for restricted file types
    const restrictedExtensions = [".exe", ".bat", ".sh"];
    const fileName = file.name.toLowerCase();
    const hasRestrictedExtension = restrictedExtensions.some((ext) =>
      fileName.endsWith(ext)
    );

    if (hasRestrictedExtension) {
      return `File "${file.name}" is restricted. Executable files (.exe, .bat, .sh) are not allowed.`;
    }

    // Check for video files (restricted)
    if (file.type.startsWith("video/")) {
      return `File "${file.name}" is restricted. Video files are not allowed.`;
    }

    // Check file type - first by MIME type, then by extension as fallback
    const isAcceptedMimeType = acceptedFileTypes.includes(file.type);
    const isAcceptedByExtension = isAcceptedByFileExtension(fileName);

    if (!isAcceptedMimeType && !isAcceptedByExtension) {
      const allowedExtensions = "PDF, DOC, DOCX, PNG, JPG, GIF, XLS, XLSX, CSV";
      return `File "${file.name}" has an unsupported format. Allowed formats: ${allowedExtensions}`;
    }

    return null;
  };

  const isAcceptedByFileExtension = (fileName: string): boolean => {
    const acceptedExtensions = [
      ".pdf",
      ".doc",
      ".docx",
      ".png",
      ".jpg",
      ".jpeg",
      ".gif",
      ".xls",
      ".xlsx",
      ".csv",
    ];
    return acceptedExtensions.some((ext) => fileName.endsWith(ext));
  };

  const validateFileSize = (file: File): string | null => {
    const maxFileSizeBytes = 10 * 1024 * 1024; // 10MB per file limit

    if (file.size > maxFileSizeBytes) {
      return `File "${file.name}" exceeds 10MB limit. Please choose a smaller file.`;
    }

    return null;
  };

  const onDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: any[]) => {
      setError("");

      // Handle rejected files
      if (rejectedFiles.length > 0) {
        const rejectionReasons = rejectedFiles.map((rejection) => {
          if (
            rejection.errors.some((e: any) => e.code === "file-invalid-type")
          ) {
            return `File "${rejection.file.name}" has an unsupported format.`;
          }
          return `File "${rejection.file.name}" was rejected.`;
        });
        setError(rejectionReasons.join(" "));
      }

      // Handle accepted files
      if (acceptedFiles.length > 0) {
        const newFiles: FileData[] = acceptedFiles.map((file) => ({
          name: file.name,
          size: file.size,
          type: file.type,
          file: file,
          id: Math.random().toString(36).substr(2, 9),
        }));

        // Check if adding these files would exceed maxFiles limit
        if (files.length + newFiles.length > maxFiles) {
          setError(
            `Cannot add more than ${maxFiles} files. You currently have ${files.length} files.`
          );
          return;
        }

        // Validate each file
        const validationErrors = newFiles
          .map((fileData) => {
            const fileTypeError = validateFile(fileData.file);
            const fileSizeError = validateFileSize(fileData.file);
            return fileTypeError || fileSizeError;
          })
          .filter(Boolean);
        if (validationErrors.length > 0) {
          setError(validationErrors.join(" "));
          return;
        }

        const updatedFiles = [...files, ...newFiles];
        setFiles(updatedFiles);
        if (onFileSelected) {
          onFileSelected(updatedFiles);
        }
      }
    },
    [files, maxFiles, maxFileSize, acceptedFileTypes, onFileSelected]
  );

  const removeFile = (fileId: string) => {
    const updatedFiles = files.filter((file) => file.id !== fileId);
    setFiles(updatedFiles);
    if (onFileSelected) {
      onFileSelected(updatedFiles);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxFiles: maxFiles - files.length, // Allow remaining slots
    accept: acceptedFileTypes.reduce((acc, type) => {
      acc[type] = [];
      return acc;
    }, {} as Record<string, string[]>),
  });

  return (
    <Box sx={{ width: "100%" }}>
      {error && (
        <Alert
          severity="error"
          icon={false}
          sx={{
            mb: 2,
          }}
        >
          {error}
        </Alert>
      )}

      {/* Drop Zone */}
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
          minHeight: "120px",
        }}
      >
        <input {...getInputProps()} />
        <FileUploadIcon
          sx={{
            fontSize: 40,
            color: isDragActive ? "#f4511e" : "rgba(0, 0, 0, 0.54)",
            mb: 1,
          }}
        />
        <Typography variant="h6" sx={{ mb: 1, fontSize: "14px" }}>
          {isDragActive ? "Drop files here" : "Upload Files"}
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ fontSize: "12px" }}
        >
          Drag & drop files here, or click to select files
        </Typography>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ mt: 1, fontSize: "11px" }}
        >
          Supported formats: PDF, DOC, DOCX, PNG, JPG, GIF, XLS, XLSX, CSV (Max
          10MB per file)
        </Typography>
      </Box>

      {/* File List */}
      {files.length > 0 && (
        <Box sx={{ mt: 2 }}>
          <Typography
            variant="subtitle2"
            sx={{ mb: 1, fontSize: "14px", fontWeight: 600 }}
          >
            Selected Files ({files.length})
          </Typography>
          <Box sx={{ maxHeight: "200px", overflowY: "auto" }}>
            {files.map((file) => (
              <Box
                key={file.id}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  p: 1.5,
                  mb: 1,
                  bgcolor: "#f5f5f5",
                  borderRadius: "8px",
                  border: "1px solid #e0e0e0",
                }}
              >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 500,
                      fontSize: "13px",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {file.name}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ fontSize: "11px" }}
                  >
                    {formatFileSize(file.size)}
                  </Typography>
                </Box>
                <IconButton
                  size="small"
                  onClick={() => removeFile(file.id)}
                  sx={{
                    color: "error.main",
                    "&:hover": {
                      backgroundColor: "error.light",
                      color: "white",
                    },
                  }}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Box>
            ))}
          </Box>
        </Box>
      )}
    </Box>
  );
};
