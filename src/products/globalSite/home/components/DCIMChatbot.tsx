// Enhanced DCIMChatbot.tsx - Clean Version
import { useState, useRef, useEffect, useCallback } from "react";
import {
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  IconButton,
  Typography,
  Box,
  Avatar,
  Button,
  Alert,
  Collapse,
  useMediaQuery,
  useTheme,
  Tooltip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import {
  Chat as ChatIcon,
  Send as SendIcon,
  Close as CloseIcon,
  Fullscreen as MaximizeIcon,
  FullscreenExit as RestoreIcon,
  SmartToy as BotIcon,
  Person as PersonIcon,
  Error as ErrorIcon,
  Storage as ServerIcon,
  Refresh as RefreshIcon,
  Sync as LoadingIcon,
  ExpandMore as ExpandMoreIcon,
} from "@mui/icons-material";
import { useSelector } from "react-redux";
import { GLOBAL } from "../../../../app/constants/AppConstants";

interface Message {
  type: "user" | "bot" | "error";
  content: string;
  timing?: { total_time: number; processing_time?: number };
  model?: string;
}

interface Position {
  x: number;
  y: number;
}

interface ApiConfig {
  suggested_questions: { [category: string]: string[] };
  current_model: string;
  available_models: any;
}

// Styled Components
const StyledFab = styled(Fab)(({ theme }) => ({
  position: "fixed",
  zIndex: 9999,
  cursor: "pointer",
  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
  width: "64px",
  height: "64px",
  boxShadow: "0 8px 32px rgba(102, 126, 234, 0.4)",
  border: "2px solid rgba(255, 255, 255, 0.1)",
  transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  "&:hover": {
    background: "linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)",
    transform: "scale(1.05)",
    boxShadow: "0 12px 40px rgba(102, 126, 234, 0.5)",
  },
  [theme.breakpoints.down("sm")]: { width: "56px", height: "56px" },
}));

const StatusBadge = styled("div")({
  position: "absolute",
  top: 4,
  right: 4,
  width: "12px",
  height: "12px",
  borderRadius: "50%",
  border: "2px solid white",
  boxShadow: "0 2px 8px rgba(0, 0, 0, 0.15)",
});

const NotificationBadge = styled("div")({
  position: "absolute",
  top: 0,
  left: 0,
  width: "16px",
  height: "16px",
  borderRadius: "50%",
  backgroundColor: "#ff4757",
  border: "2px solid white",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "10px",
  fontWeight: "bold",
  color: "white",
  animation: "bounce 1s infinite",
  "@keyframes bounce": {
    "0%, 20%, 50%, 80%, 100%": { transform: "translateY(0)" },
    "40%": { transform: "translateY(-3px)" },
    "60%": { transform: "translateY(-2px)" },
  },
});

const SpinningIcon = styled(LoadingIcon)({
  animation: "spin 1s linear infinite",
  "@keyframes spin": {
    "0%": { transform: "rotate(0deg)" },
    "100%": { transform: "rotate(360deg)" },
  },
});

const DraggableDialogTitle = styled(DialogTitle)({
  cursor: "grab",
  userSelect: "none",
  "&:active": { cursor: "grabbing" },
});

const StyledDialog = styled(Dialog)(({ theme }) => ({
  "& .MuiDialog-paper": {
    position: "fixed",
    margin: 0,
    borderRadius: "16px",
    overflow: "hidden",
    boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    [theme.breakpoints.up("lg")]: { width: "440px", maxWidth: "440px" },
    [theme.breakpoints.between("md", "lg")]: {
      width: "400px",
      maxWidth: "400px",
    },
    [theme.breakpoints.down("md")]: { width: "360px", maxWidth: "360px" },
    [theme.breakpoints.down("sm")]: {
      width: "calc(100vw - 40px)",
      maxWidth: "calc(100vw - 40px)",
    },
  },
  "&.maximized .MuiDialog-paper": {
    width: "calc(100vw - 40px) !important",
    height: "calc(100vh - 80px) !important",
    maxWidth: "none !important",
    maxHeight: "none !important",
    left: "20px !important",
    top: "20px !important",
    margin: "0 !important",
    borderRadius: "12px",
  },
}));

const DCIMChatbot: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const isTablet = useMediaQuery(theme.breakpoints.down("md"));
  const defaultAppName = useSelector((store: any) => store.appState.appName);
  const isGlobalSite = defaultAppName === GLOBAL;

  // State
  const [isOpen, setIsOpen] = useState(false);
  const [isMaximized, setIsMaximized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      type: "bot",
      content:
        "Hello! I'm your DCIM assistant. I can help you with data center infrastructure questions.",
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isConnected, setIsConnected] = useState<boolean | null>(null);
  const [hasNewMessage, setHasNewMessage] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [apiConfig, setApiConfig] = useState<ApiConfig | null>(null);
  const [streamingMessage, setStreamingMessage] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [fabPosition, setFabPosition] = useState<Position>({
    x: window.innerWidth - 100,
    y: window.innerHeight - 150,
  });
  const [dialogPosition, setDialogPosition] = useState<Position>({
    x: 0,
    y: 0,
  });
  const [isDragging, setIsDragging] = useState(false);

  // Refs for drag detection
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const startPosRef = useRef<Position>({ x: 0, y: 0 });
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef<Position>({ x: 0, y: 0 });

  const API_BASE = "";

  if (!isGlobalSite) return null;

  // Utility functions
  const getDialogDimensions = () => ({
    width: isMobile ? window.innerWidth - 40 : isTablet ? 360 : 440,
    height:
      window.innerHeight < 600
        ? Math.min(window.innerHeight - 200, 400)
        : isMobile
        ? Math.min(window.innerHeight - 180, 500)
        : isTablet
        ? 550
        : 600,
  });

  const getDialogPositionStyle = () => {
    if (isMaximized) {
      const x = dialogPosition.x || 20;
      const y = dialogPosition.y || 20;
      return {
        position: "fixed" as const,
        left: `${x}px`,
        top: `${y}px`,
        width: "calc(100vw - 40px)",
        height: "calc(100vh - 80px)",
        maxWidth: "none",
        maxHeight: "none",
        margin: 0,
      };
    }

    const { width, height } = getDialogDimensions();
    let dialogX = fabPosition.x - width + 64;
    let dialogY = fabPosition.y - height - 20;
    dialogX = Math.max(20, Math.min(dialogX, window.innerWidth - width - 20));
    dialogY = Math.max(20, Math.min(dialogY, window.innerHeight - height - 20));

    return {
      position: "fixed" as const,
      left: dialogX,
      top: dialogY,
      width,
      height,
      maxWidth: width,
      maxHeight: height,
      margin: 0,
    };
  };

  const getStatusColor = () =>
    isConnected === true
      ? "#2ecc71"
      : isConnected === false
      ? "#e74c3c"
      : "#f39c12";
  const getStatusText = () =>
    isConnected === true
      ? "Connected"
      : isConnected === false
      ? "Disconnected"
      : "Checking...";

  // Drag functionality
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      startPosRef.current = { x: e.clientX, y: e.clientY };
      dragStartRef.current = {
        x: e.clientX - fabPosition.x,
        y: e.clientY - fabPosition.y,
      };
      isDraggingRef.current = false;
      setIsDragging(true);
    },
    [fabPosition]
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging) return;

      // Check if this is actual dragging (moved more than 5px)
      const distance = Math.sqrt(
        Math.pow(e.clientX - startPosRef.current.x, 2) +
          Math.pow(e.clientY - startPosRef.current.y, 2)
      );
      if (distance > 5) isDraggingRef.current = true;

      // Move FAB position
      const newX = e.clientX - dragStartRef.current.x;
      const newY = e.clientY - dragStartRef.current.y;

      const boundedPos = {
        x: Math.max(0, Math.min(newX, window.innerWidth - 80)),
        y: Math.max(0, Math.min(newY, window.innerHeight - 80)),
      };
      setFabPosition(boundedPos);
    },
    [isDragging]
  );

  const handleMouseUp = useCallback(() => {
    if (isDragging) {
      setIsDragging(false);
      // Save position
      localStorage.setItem(
        "dcim-chatbot-fab-position",
        JSON.stringify(fabPosition)
      );
    }
  }, [isDragging, fabPosition]);

  const handleFabClick = useCallback(() => {
    // Only open dialog if no dragging occurred
    if (!isDraggingRef.current) {
      setIsOpen(!isOpen);
      setHasNewMessage(false);
      if (!isOpen) setTimeout(() => inputRef.current?.focus(), 100);
    }
    // Reset for next interaction
    startPosRef.current = { x: 0, y: 0 };
    isDraggingRef.current = false;
  }, [isOpen]);

  // Effects
  useEffect(() => {
    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  useEffect(() => {
    const saved = localStorage.getItem("dcim-chatbot-fab-position");
    if (saved)
      try {
        setFabPosition(JSON.parse(saved));
      } catch {}
    const savedDialog = localStorage.getItem("dcim-chatbot-dialog-position");
    if (savedDialog)
      try {
        setDialogPosition(JSON.parse(savedDialog));
      } catch {}
  }, []);

  useEffect(() => {
    const handleResize = () =>
      setFabPosition((prev) => ({
        x: Math.min(prev.x, window.innerWidth - 80),
        y: Math.min(prev.y, window.innerHeight - 80),
      }));
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 50);
    return () => clearTimeout(timer);
  }, [messages, streamingMessage, isStreaming]);

  useEffect(() => {
    const checkApi = async () => {
      try {
        const res = await fetch(`${API_BASE}/test`);
        const data = await res.json();
        setIsConnected(
          data.status === "✅ All tests passed!" ||
            data.overall_health === "healthy"
        );
      } catch {
        setIsConnected(false);
      }
    };
    const fetchConfig = async () => {
      try {
        const res = await fetch(`${API_BASE}/config`);
        setApiConfig(await res.json());
      } catch {}
    };
    checkApi();
    fetchConfig();
  }, []);

  useEffect(() => {
    if (!isOpen && messages.length > 1) setHasNewMessage(true);
  }, [messages, isOpen]);

  // Handlers
  const sendMessage = async (msg?: string) => {
    const content = msg || inputMessage;
    if (!content.trim() || isLoading || isStreaming) return;

    const userMsg: Message = { type: "user", content };
    setMessages((prev) => [...prev, userMsg]);
    setInputMessage("");
    setIsLoading(true);
    setShowSuggestions(false);
    setStreamingMessage("");
    setIsStreaming(true);

    try {
      // Use encodeURIComponent for the query value
      const content = msg || inputMessage;
      const params = new URLSearchParams({
        query: encodeURIComponent(content),
        use_llm: "true",
        session_id: "optional",
      });
      const res = await fetch(`${API_BASE}/streaming?${params.toString()}`, {
        method: "GET",
      });

      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let fullResponse = "";
      let timing = null;
      let modelInfo = null;

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split("\n");

          for (const line of lines) {
            if (line.trim() === "" || !line.startsWith("data: ")) continue;

            try {
              const jsonStr = line.slice(6);
              if (jsonStr === "[DONE]") break;

              const data = JSON.parse(jsonStr);

              // if (data.chunk) {
              //   const chunkText = data.chunk;
              //   if (chunkText === '|||CLEAR|||') {
              //     fullResponse = '';
              //     setStreamingMessage('');
              //   } else if (chunkText.includes('|||REPLACE|||')) {
              //     const newText = chunkText.replace('|||REPLACE|||', '');
              //     fullResponse = newText;
              //     setStreamingMessage(newText);
              //   } else {
              //     fullResponse += chunkText;
              //     setStreamingMessage(fullResponse);
              //   }
              // } else if (data.done && data.timing) {
              //   timing = data.timing;
              //   break;
              // } else if (data.timing) {
              //   timing = data.timing;
              // } else if (data.model_info) {
              //   modelInfo = data.model_info;
              // }
              // FIX: Use 'token' instead of 'chunk'
              if (data.token !== undefined) {
                fullResponse += data.token;
                setStreamingMessage(fullResponse);
              } else if (data.done && data.timing) {
                timing = data.timing;
                break;
              } else if (data.timing) {
                timing = data.timing;
              } else if (data.model_info) {
                modelInfo = data.model_info;
              }
            } catch (e) {
              console.warn("Failed to parse streaming data:", line);
            }
          }
        }
      }

      const botMsg: Message = {
        type: "bot",
        content: fullResponse || "No response received",
        timing: timing,
        model: modelInfo?.model,
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (error) {
      const errorMsg: Message = {
        type: "error",
        content: `Sorry, I encountered an error: ${
          error instanceof Error ? error.message : "Unknown error"
        }. Please check if the DCIM service is running and try again.`,
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
      setIsStreaming(false);
      setStreamingMessage("");
    }
  };

  const toggleMaximize = () => {
    setIsMaximized(!isMaximized);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  // Render suggestions
  const renderSuggestions = (inSidebar = false) =>
    apiConfig?.suggested_questions ? (
      Object.entries(apiConfig.suggested_questions).map(
        ([category, questions]) => (
          <Accordion
            key={category}
            sx={{ mb: 1, boxShadow: "none", border: "1px solid #e5e7eb" }}
          >
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              sx={{
                minHeight: 40,
                "& .MuiAccordionSummary-content": { margin: "8px 0" },
              }}
            >
              <Typography variant="body2" fontWeight={600}>
                {category}
              </Typography>
            </AccordionSummary>
            <AccordionDetails sx={{ pt: 0 }}>
              <Box display="flex" flexDirection="column" gap={1}>
                {(inSidebar
                  ? questions
                  : questions.slice(0, isMobile ? 2 : 3)
                ).map((question, index) => (
                  <Button
                    key={index}
                    variant="outlined"
                    size="small"
                    fullWidth
                    sx={{
                      justifyContent: "flex-start",
                      textAlign: "left",
                      textTransform: "none",
                      fontSize: "0.8rem",
                      py: 0.8,
                      borderColor: "#e5e7eb",
                      color: "#4b5563",
                      "&:hover": {
                        backgroundColor: "#f3f4f6",
                        borderColor: "#667eea",
                        color: "#667eea",
                      },
                    }}
                    onClick={() => sendMessage(question)}
                  >
                    {question}
                  </Button>
                ))}
              </Box>
            </AccordionDetails>
          </Accordion>
        )
      )
    ) : (
      <Button
        variant="outlined"
        size="small"
        fullWidth
        sx={{
          justifyContent: "flex-start",
          textTransform: "none",
          fontSize: "0.85rem",
          py: 1,
          borderColor: "#e5e7eb",
          color: "#4b5563",
          "&:hover": {
            backgroundColor: "#f3f4f6",
            borderColor: "#667eea",
            color: "#667eea",
          },
        }}
        onClick={() => sendMessage("Give me a system overview")}
      >
        Give me a system overview
      </Button>
    );

  // FAB render
  if (!isOpen) {
    return (
      <Tooltip
        title={
          isDragging
            ? "Release to position"
            : "DCIM Assistant - Click to open, drag to move"
        }
        placement="left"
      >
        <StyledFab
          onClick={handleFabClick}
          onMouseDown={handleMouseDown}
          sx={{
            left: fabPosition.x,
            top: fabPosition.y,
            cursor: isDragging ? "grabbing" : "grab",
          }}
        >
          <ChatIcon sx={{ fontSize: 28 }} />
          <StatusBadge style={{ backgroundColor: getStatusColor() }} />
          {hasNewMessage && <NotificationBadge>!</NotificationBadge>}
        </StyledFab>
      </Tooltip>
    );
  }

  // Dialog render
  return (
    <StyledDialog
      open={isOpen}
      onClose={() => {}}
      className={isMaximized ? "maximized" : ""}
      PaperProps={{ sx: getDialogPositionStyle() }}
      BackdropProps={{ style: { backgroundColor: "transparent" } }}
      disableEnforceFocus
      hideBackdrop
      maxWidth={false}
      fullWidth={false}
    >
      <DraggableDialogTitle
        sx={{
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
          p: 2.5,
          cursor: isMaximized ? "grab" : "default",
        }}
      >
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box display="flex" alignItems="center" gap={1.5}>
            <ServerIcon />
            <Box>
              <Typography
                variant="h6"
                sx={{ fontSize: "1.1rem", fontWeight: 700 }}
              >
                DCIM Assistant
                {isMaximized && (
                  <Typography
                    component="span"
                    variant="caption"
                    sx={{ ml: 1, opacity: 0.7, fontSize: "0.7rem" }}
                  >
                    (Drag to move)
                  </Typography>
                )}
              </Typography>
              <Box display="flex" alignItems="center" gap={0.5}>
                <Box
                  width={10}
                  height={10}
                  borderRadius="50%"
                  bgcolor={getStatusColor()}
                />
                <Typography
                  variant="caption"
                  sx={{ fontSize: "0.8rem", opacity: 0.9 }}
                >
                  {getStatusText()}
                </Typography>
              </Box>
            </Box>
          </Box>
          <Box>
            <IconButton
              size="small"
              onClick={toggleMaximize}
              sx={{ color: "white", mr: 0.5 }}
            >
              {isMaximized ? <RestoreIcon /> : <MaximizeIcon />}
            </IconButton>
            <IconButton
              size="small"
              onClick={() => setIsOpen(false)}
              sx={{ color: "white" }}
            >
              <CloseIcon />
            </IconButton>
          </Box>
        </Box>
      </DraggableDialogTitle>

      <DialogContent
        sx={{
          p: 0,
          flex: 1,
          display: "flex",
          flexDirection: isMaximized ? "row" : "column",
        }}
      >
        {isMaximized && (
          <Box
            sx={{
              width: "320px",
              bgcolor: "#f8fafc",
              borderRight: "1px solid #e5e7eb",
              display: "flex",
              flexDirection: "column",
              overflowY: "auto",
              "&::-webkit-scrollbar": { width: 6 },
              "&::-webkit-scrollbar-track": { background: "#f1f1f1" },
              "&::-webkit-scrollbar-thumb": {
                background: "#c1c1c1",
                borderRadius: 3,
              },
            }}
          >
            <Box p={2}>
              <Typography
                variant="h6"
                color="textPrimary"
                gutterBottom
                fontWeight={700}
                sx={{ fontSize: "1rem" }}
              >
                💡 Quick Questions
              </Typography>
              <Box>{renderSuggestions(true)}</Box>
            </Box>
          </Box>
        )}

        <Box
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            minWidth: 0,
          }}
        >
          <Box
            sx={{
              flex: 1,
              overflowY: "auto",
              p: 2,
              bgcolor: "#f8fafc",
              minHeight: 0,
              "&::-webkit-scrollbar": { width: 8 },
              "&::-webkit-scrollbar-track": {
                background: "#f1f1f1",
                borderRadius: 4,
              },
              "&::-webkit-scrollbar-thumb": {
                background: "#c1c1c1",
                borderRadius: 4,
                "&:hover": { background: "#a8a8a8" },
              },
            }}
          >
            {messages.map((message, index) => (
              <Box
                key={index}
                sx={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 1.5,
                  mb: 2,
                  flexDirection:
                    message.type === "user" ? "row-reverse" : "row",
                }}
              >
                <Avatar
                  sx={{
                    width: 36,
                    height: 36,
                    flexShrink: 0,
                    bgcolor:
                      message.type === "user"
                        ? "#667eea"
                        : message.type === "error"
                        ? "#e74c3c"
                        : "#2ecc71",
                  }}
                >
                  {message.type === "user" ? (
                    <PersonIcon />
                  ) : message.type === "error" ? (
                    <ErrorIcon />
                  ) : (
                    <BotIcon />
                  )}
                </Avatar>
                <Box
                  sx={{
                    maxWidth: "85%",
                    p: 2,
                    borderRadius: 3,
                    wordBreak: "break-word",
                    ...(message.type === "user" && {
                      bgcolor:
                        "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                      color: "white",
                      ml: "auto",
                      background:
                        "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    }),
                    ...(message.type === "error" && {
                      bgcolor: "#fee2e2",
                      color: "#dc2626",
                      border: "1px solid #fecaca",
                    }),
                    ...(message.type === "bot" && {
                      bgcolor: "white",
                      border: "1px solid #e5e7eb",
                      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
                    }),
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}
                  >
                    {message.content}
                  </Typography>
                </Box>
              </Box>
            ))}

            {isStreaming && (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 1.5,
                  mb: 2,
                }}
              >
                <Avatar
                  sx={{
                    width: 36,
                    height: 36,
                    bgcolor: "#2ecc71",
                    flexShrink: 0,
                  }}
                >
                  <BotIcon />
                </Avatar>
                <Box
                  sx={{
                    maxWidth: "85%",
                    p: 2,
                    borderRadius: 3,
                    wordBreak: "break-word",
                    bgcolor: "white",
                    border: "1px solid #e5e7eb",
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
                  }}
                >
                  {streamingMessage ? (
                    <Typography
                      variant="body2"
                      sx={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}
                    >
                      {streamingMessage}
                      <Box
                        component="span"
                        sx={{
                          display: "inline-block",
                          width: "8px",
                          height: "16px",
                          bgcolor: "#667eea",
                          ml: 0.5,
                          animation: "blink 1s infinite",
                          "@keyframes blink": {
                            "0%, 50%": { opacity: 1 },
                            "51%, 100%": { opacity: 0 },
                          },
                        }}
                      />
                    </Typography>
                  ) : (
                    <Box display="flex" alignItems="center" gap={1}>
                      <SpinningIcon sx={{ fontSize: 18, color: "#667eea" }} />
                      <Typography variant="body2">
                        Generating response...
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Box>
            )}

            {isLoading && !isStreaming && (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 1.5,
                  mb: 2,
                }}
              >
                <Avatar
                  sx={{
                    width: 36,
                    height: 36,
                    bgcolor: "#2ecc71",
                    flexShrink: 0,
                  }}
                >
                  <BotIcon />
                </Avatar>
                <Box
                  sx={{
                    bgcolor: "white",
                    border: "1px solid #e5e7eb",
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
                    p: 2,
                    borderRadius: 3,
                  }}
                >
                  <Box display="flex" alignItems="center" gap={1}>
                    <SpinningIcon sx={{ fontSize: 18, color: "#667eea" }} />
                    <Typography variant="body2">
                      Connecting to stream...
                    </Typography>
                  </Box>
                </Box>
              </Box>
            )}
            <div ref={messagesEndRef} />
          </Box>

          {!isMaximized && (
            <Collapse in={showSuggestions && messages.length <= 2}>
              <Box p={2} bgcolor="white" borderTop={1} borderColor="divider">
                <Typography
                  variant="body2"
                  color="textSecondary"
                  gutterBottom
                  fontWeight={600}
                >
                  💡 Quick questions:
                </Typography>
                <Box>{renderSuggestions()}</Box>
              </Box>
            </Collapse>
          )}
        </Box>
      </DialogContent>

      <Box p={2.5} bgcolor="white" borderTop={1} borderColor="divider">
        <Box display="flex" alignItems="flex-end" gap={1.5}>
          <TextField
            inputRef={inputRef}
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={(e) =>
              e.key === "Enter" &&
              !e.shiftKey &&
              (e.preventDefault(), sendMessage())
            }
            placeholder="Ask about servers, racks, power, maintenance..."
            variant="outlined"
            size="small"
            fullWidth
            multiline
            maxRows={isMobile ? 2 : 3}
            disabled={isLoading || isStreaming || !isConnected}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: 3,
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#667eea",
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#667eea",
                },
              },
            }}
          />
          <IconButton
            onClick={() => sendMessage()}
            disabled={
              !inputMessage.trim() || isLoading || isStreaming || !isConnected
            }
            sx={{
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "white",
              width: 48,
              height: 48,
              "&:hover": {
                background: "linear-gradient(135deg, #5a67d8 0%, #6b46c1 100%)",
              },
              "&:disabled": { backgroundColor: "#e5e7eb", color: "#9ca3af" },
            }}
          >
            <SendIcon />
          </IconButton>
        </Box>

        {!isConnected && (
          <Alert
            severity="error"
            sx={{ mt: 1.5, borderRadius: 2 }}
            action={
              <IconButton
                size="small"
                onClick={() => window.location.reload()}
                sx={{ color: "#dc2626" }}
              >
                <RefreshIcon />
              </IconButton>
            }
          >
            Service unavailable - Click to retry connection
          </Alert>
        )}
      </Box>
    </StyledDialog>
  );
};

export default DCIMChatbot;
