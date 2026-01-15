import React from "react";
import { Box, IconButton, Typography } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useTranslation } from "react-i18next";
import useDateTimeUtil from "../core/utilities/dateTimeUtil";

interface ProductUpdateProps {
  version?: string;
  releaseDate?: string;
  title?: string;
  handleDrawerClose?: any;
  data?: any;
}

// Function to parse inline formatting (bold, HTML tags)
const parseInlineFormatting = (text: string) => {
  const htmlTagRegex = /<(\w+)([^>]*)>(.*?)<\/\1>|(\*\*.*?\*\*)/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match;

  while ((match = htmlTagRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }

    if (match[4]) {
      const boldContent = match[4].slice(2, -2);
      parts.push(
        <strong key={match.index} style={{ fontWeight: 600, color: "#212121" }}>
          {boldContent}
        </strong>
      );
    } else {
      const tagName = match[1].toLowerCase();
      const content = match[3];

      switch (tagName) {
        case "b":
        case "strong":
          parts.push(
            <strong
              key={match.index}
              style={{ fontWeight: 600, color: "#212121" }}
            >
              {content}
            </strong>
          );
          break;
        case "i":
        case "em":
          parts.push(
            <em key={match.index} style={{ fontStyle: "italic" }}>
              {content}
            </em>
          );
          break;
        case "u":
          parts.push(
            <span key={match.index} style={{ textDecoration: "underline" }}>
              {content}
            </span>
          );
          break;
        case "br":
          parts.push(<br key={match.index} />);
          break;
        default:
          parts.push(<span key={match.index}>{content}</span>);
      }
    }

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return parts.length > 0 ? parts : text;
};

// Function to render formatted text
const renderFormattedText = (text: string) => {
  if (!text || text.trim() === "") {
    return null;
  }

  const lines = text.split("\n");

  return (
    <>
      {lines.map((line, lineIndex) => {
        if (!line.trim()) return null;

        if (line.trim().startsWith("•")) {
          const content = line.replace("•", "").trim();
          return (
            <Box
              key={lineIndex}
              sx={{
                display: "flex",
                marginBottom: "8px",
                alignItems: "flex-start",
                gap: "8px",
              }}
            >
              <Typography
                component="span"
                sx={{
                  color: "#616161",
                  fontWeight: "bold",
                  lineHeight: "1.6",
                  minWidth: "8px",
                  flexShrink: 0,
                  marginTop: "2px",
                }}
              >
                •
              </Typography>
              <Typography
                component="span"
                sx={{
                  flex: 1,
                  lineHeight: "1.6",
                  fontSize: "0.95rem",
                  color: "#424242",
                }}
              >
                {parseInlineFormatting(content)}
              </Typography>
            </Box>
          );
        } else {
          return (
            <Typography
              key={lineIndex}
              sx={{
                marginBottom: "8px",
                lineHeight: "1.6",
                fontSize: "0.95rem",
                color: "#424242",
              }}
            >
              {parseInlineFormatting(line)}
            </Typography>
          );
        }
      })}
    </>
  );
};

const AppUpdateAnnouncement: React.FC<ProductUpdateProps> = ({
  data,
  handleDrawerClose,
}) => {
  const { getFormattedDateTime } = useDateTimeUtil();
  const formatDate = (date: Date | string, showTime: boolean) => {
    return getFormattedDateTime({date,showTime});
  } 
  const { t } = useTranslation("about");

  // Parse description
  const features = data?.description
    ? (JSON.parse(data.description) as Record<string, string>)
    : {};
  const featureEntries = Object.entries(features);

  return (
    <Box
      sx={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#ffffff",
      }}
    >
      {/* White Header */}
      <Box
        sx={{
          backgroundColor: "#ffffff",
          padding: "16px 20px",
          borderBottom: "1px solid #e0e0e0",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Typography
          variant="h6"
          sx={{
            fontSize: "1.125rem",
            fontWeight: 600,
            color: "rgba(0, 0, 0, 0.87)",
          }}
        >
          {t("AboutYondrOne", { ns: "about" })}
        </Typography>
        <IconButton
          onClick={handleDrawerClose}
          sx={{
            padding: "4px",
            borderRadius: "50%",
            width: "32px",
            height: "32px",
            color: "rgba(0, 0, 0, 0.54)",
            "&:hover": {
              backgroundColor: "rgba(0, 0, 0, 0.04)",
            },
          }}
        >
          <CloseIcon />
        </IconButton>
      </Box>

      {/* Scrollable Content */}
      <Box
        sx={{
          flex: 1,
          overflowY: "auto",
          padding: "30px 20px",
          "&::-webkit-scrollbar": {
            width: "8px",
          },
          "&::-webkit-scrollbar-track": {
            backgroundColor: "#f1f1f1",
          },
          "&::-webkit-scrollbar-thumb": {
            backgroundColor: "#bdbdbd",
            borderRadius: "4px",
            "&:hover": {
              backgroundColor: "#9e9e9e",
            },
          },
        }}
      >
        {/* Version Header */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "24px",
            paddingBottom: "16px",
            borderBottom: "1px solid #e0e0e0",
            flexWrap: "wrap",
            gap: "8px",
          }}
        >
          <Typography
            variant="h2"
            sx={{
              fontSize: "1.75rem",
              fontWeight: 400,
              color: "#212121",
            }}
          >
            Version {data?.versionNumber || "N/A"}
          </Typography>
          <Typography
            sx={{
              fontSize: "1rem",
              color: "#616161",
            }}
          >
            {data?.createdOn &&
              formatDate(data.createdOn, false)}
          </Typography>
        </Box>

        {/* Enhancements & New Features Header */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            marginBottom: "32px",
            paddingBottom: "12px",
            borderBottom: "2px solid #ffcdd2",
          }}
        >
          <Typography sx={{ fontSize: "1.25rem" }}>🚀</Typography>
          <Typography
            variant="h3"
            sx={{
              fontSize: "1.25rem",
              fontWeight: 500,
              color: "#d32f2f",
              margin: 0,
            }}
          >
            {t("Enhancements&NewFeatures", { ns: "about" })}
          </Typography>
        </Box>

        {/* Category Sections */}
        {featureEntries.length > 0 ? (
          <Box>
            {featureEntries.map(([category, content], index) => (
              <Box
                key={index}
                sx={{
                  marginBottom: "32px",
                  "&:last-child": {
                    marginBottom: 0,
                  },
                }}
              >
                {/* Category Title */}
                <Typography
                  variant="h3"
                  sx={{
                    fontSize: "1.25rem",
                    fontWeight: 600,
                    color: "#212121",
                    marginBottom: "12px",
                  }}
                >
                  {category}
                </Typography>

                {/* Category Content */}
                <Box sx={{ color: "#424242" }}>
                  {renderFormattedText(content)}
                </Box>
              </Box>
            ))}
          </Box>
        ) : (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "4rem 2rem",
            }}
          >
            <Typography
              variant="h6"
              sx={{
                color: "#90a4ae",
                fontWeight: 500,
                marginBottom: "0.5rem",
              }}
            >
              {t("No updates available")}
            </Typography>
            <Typography variant="body2" sx={{ color: "#b0bec5" }}>
              {t("Check back later for new features and improvements")}
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default AppUpdateAnnouncement;
 