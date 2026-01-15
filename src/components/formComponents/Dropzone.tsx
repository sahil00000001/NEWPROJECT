import { Box, Button, Typography } from "@mui/material";
import FileUploadOutlinedIcon from "@mui/icons-material/FileUploadOutlined";
import { useDropzone, DropzoneOptions } from "react-dropzone";
import { palette } from "../../theme/palette";
import { useTranslation } from "react-i18next";
import { useState, useEffect } from "react";
import DeleteIcon from "@mui/icons-material/Delete";
import { useThemeContext } from "../../theme/ThemeProvider";
// const colors = palette();

interface CDropzoneProps {
  onDrop?: (acceptedFiles: File[]) => void;
  open?: () => void;
  setUserImage?: (image: string) => void;
  setValue?: (name: string, value: any, options?: any) => void;
  accept: { [key: string]: string[] };
  variant: "img" | "default";
  fileType?: "pdf" | "image" | "bpmn" | "any";
  currentFile?: File | string | null;
  onDelete?: () => void;
  datatestid?: string;
  buttonText?: string;
  helperText?: string;
}

const CDropzone = ({
  onDrop,
  open,
  setUserImage,
  setValue = () => {},
  onDelete,
  accept,
  variant = "default",
  fileType = "any",
  currentFile,
  datatestid,
  buttonText,
  helperText,
}: CDropzoneProps) => {
  const { mode } = useThemeContext();
  const colors = palette();
  const buttonTheme = colors.CP_THEME[mode] || colors.CP_THEME.default;

  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [existingFileName, setExistingFileName] = useState<string | null>(null);
  const { t } = useTranslation(["common", "users", "workflow", "freezedates"]);

  useEffect(() => {
    if (currentFile) {
      if (currentFile instanceof File) {
        setUploadedFiles([currentFile]);
        const reader = new FileReader();
        reader.onloadend = () => {
          if (reader.result && typeof reader.result === "string") {
            setImageUrl(reader.result);
          }
        };
        reader.readAsDataURL(currentFile);
      } else if (typeof currentFile === "string") {
        // For profile picture variant, set imageUrl directly from URL string
        if (variant === "img") {
          setImageUrl(currentFile);
          setUploadedFiles([]);
        } else {
          // For other variants, extract filename for display
          const fileName = currentFile.split(/[\\\/]/).pop() || "";
          setExistingFileName(fileName);
          setUploadedFiles([]);
        }
      }
    } else {
      setUploadedFiles([]);
      setExistingFileName(null);
      if (variant !== "img") {
        setImageUrl(null);
      } else {
        setImageUrl(null);
      }
    }
  }, [currentFile, variant]);

  const dropzoneOptions: DropzoneOptions = {
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length === 0) {
        alert(t("No file selected. Please try again."));
        return;
      }
      setUploadedFiles(acceptedFiles);
      setExistingFileName(null);
      if (onDrop) onDrop(acceptedFiles);
      const file = acceptedFiles[0];
      if (file) {
        if (setValue) {
          setValue("file", file, { shouldDirty: true, shouldValidate: true });
        } else {
          console.warn("setValue is not defined");
        }
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (reader.result && typeof reader.result === "string") {
          setImageUrl(reader.result);
          if (setUserImage) {
            setUserImage(reader.result);
          }
        }
      };
      if (acceptedFiles[0]) {
        reader.readAsDataURL(acceptedFiles[0]);
      }
    },
    accept,
  };

  const { getRootProps, getInputProps, isDragActive } =
    useDropzone(dropzoneOptions);
  const isImage =
    uploadedFiles.length > 0 &&
    typeof uploadedFiles[0].type === "string" &&
    uploadedFiles[0].type.startsWith("image/");

  const handleRemoveFile = (e: any, file: any) => {
    e.stopPropagation();
    if (file) {
      const updatedFiles = uploadedFiles.filter((f) => f.name !== file.name);
      setUploadedFiles(updatedFiles);
    }
    setExistingFileName(null);
    if (onDelete) onDelete();
  };

  useEffect(() => {
    if (uploadedFiles.length === 0 && !existingFileName) {
      if (variant !== "img" || !currentFile) {
        setImageUrl(null);
      }
    }
  }, [uploadedFiles, existingFileName, variant, currentFile]);

  const getFileTypeText = () => {
    if (helperText) return helperText;

    switch (fileType) {
      case "pdf":
        return t("pdfFiles", { ns: ["freezedates"] });
      case "image":
        return t("AllowedMedia", { ns: ["common", "users"] });
      case "bpmn":
        return t("filesAccepted", { ns: ["workflow"] });
      default:
        return t("ProfileImageHelperText", { ns: ["common", "users"] });
    }
  };

  const getBrowseButtonText = () => {
    if (buttonText) return buttonText;
    return t("browseFiles", { ns: ["workflow"] });
  };

  const renderFilePreview = () => {
    if (variant === "img" && imageUrl) {
      return (
        <img
          className="user-img"
          src={imageUrl}
          alt="Profile Image"
          style={{
            width: "100px",
            height: "100px", 
            borderRadius: "50%",
            objectFit: "cover"
          }}
        />
      );
    }
    if (isImage && imageUrl) {
      return (
        <img
          src={imageUrl}
          alt="Uploaded"
          style={{
            width: "100px",
            height: "100px",
            borderRadius: fileType === "image" ? "50%" : "8px",
          }}
        />
      );
    } else {
      return (
        <FileUploadOutlinedIcon
          sx={{ fontSize: 28, color: buttonTheme.background, mt: 1 }}
        />
      );
    }
  };

  const renderFilesList = () => {
    return (
      <Box sx={{ width: "100%", padding: 1, marginBottom: 0.5 }}>
        {/* Display uploaded files */}
        {uploadedFiles.map((file) => (
          <Box
            key={file.name}
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            sx={{
              padding: 1,
              backgroundColor: colors.grey[100],
              borderRadius: 1,
            }}
          >
            <Typography sx={{ marginLeft: 1, marginRight: 1, flexGrow: 1 }}>
              {file.name}
            </Typography>
            <DeleteIcon
              fontSize="small"
              sx={{ fill: buttonTheme.background, cursor: "pointer" }}
              onClick={(e) => {
                e.stopPropagation();
                handleRemoveFile(e, file);
              }}
            />
          </Box>
        ))}

        {/* Display existing file name */}
        {existingFileName && (
          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            sx={{
              padding: 1,
              backgroundColor: colors.grey[100],
              borderRadius: 1,
            }}
          >
            <Typography sx={{ marginLeft: 1, marginRight: 1, flexGrow: 1 }}>
              {existingFileName}
            </Typography>
            <DeleteIcon
              fontSize="small"
              sx={{ fill: buttonTheme.background, cursor: "pointer" }}
              onClick={(e) => {
                e.stopPropagation();
                handleRemoveFile(e, null);
              }}
            />
          </Box>
        )}
      </Box>
    );
  };

  if (variant === "img") {
    return (
      <div {...getRootProps({ className: "dropzone" })}>
        <input className="input-zone" {...getInputProps()} />
        <div className="text-center">
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              p: 1,
              m: 1,
              bgcolor: "background.paper",
              borderRadius: 1,
            }}
          >
            <img
              className="user-img"
              src={imageUrl || "/image/generic/illustration_upload.svg"}
              alt="Profile Image"
            />
            <div className="dropzone-content">
              <h2>{t("Uploadprofilepicture", { ns: ["common", "users"] })}</h2>
              <p>
                {t("Dropfile", { ns: ["common", "users"] })}
                <Box
                  sx={{
                    color: buttonTheme.background,
                    fontWeight: "300",
                    cursor: "pointer",
                  }}
                  component="span"
                  onClick={open}
                >
                  {" "}
                  {t("Browse", { ns: ["common", "users"] })}
                </Box>{" "}
                {t("ThroughYachine", { ns: ["common", "users"] })}
              </p>
              <Box
                sx={{
                  color: colors.grey[500],
                  fontWeight: "300",
                }}
                component="p"
              >
                {getFileTypeText()}
              </Box>
            </div>
          </Box>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Box
        sx={{
          width: "100%",
          backgroundColor: colors.blue.light,
          border: `2px dashed ${
            isDragActive ? buttonTheme.background : colors.grey[300]
          }`,
          cursor: "pointer",
        }}
      >
        <div {...getRootProps()}>
          <input {...getInputProps()} />
          <Box
            display="flex"
            flexDirection="column"
            alignItems="center"
            gap={2}
            data-testId={datatestid}
          >
            {renderFilePreview()}
            <Typography sx={{ mt: -2 }} variant="body1" color="textPrimary">
              {fileType === "pdf"
                ? t("chooseFile", { ns: ["freezedates"] })
                : t("Dropfile", { ns: ["common", "users"] })}
            </Typography>
            <Button
              size="small"
              variant="outlined"
              data-testid="browseFiles"
              type="button"
              onClick={open}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "8px",
                border: `1px solid ${buttonTheme.background}`,
                padding: "8px 16px",
                fontSize: "14px",
                textTransform: "none",
                fontWeight: "500",
                backgroundColor: colors.blue,
                color: buttonTheme.background,
                "&:hover": {
                  boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.2)",
                  border: `1px solid ${buttonTheme.background}`,
                  backgroundColor: colors.common.white,
                },
                mt: -1,
              }}
            >
              {getBrowseButtonText()}
            </Button>
            <Typography
              sx={{ mt: -1.4 }}
              variant="caption"
              color={colors.grey[500]}
              fontWeight="300"
            >
              {getFileTypeText()}
            </Typography>
          </Box>
        </div>
      </Box>
      <br />
      {renderFilesList()}
    </div>
  );
};

export default CDropzone;
