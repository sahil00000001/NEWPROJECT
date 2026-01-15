import React, { useState, useRef, useEffect } from "react";
import {
  Box,
  Paper,
  Typography,
  Breadcrumbs,
  Link,
  Avatar,
  IconButton,
  Tooltip,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
  Chip,
} from "@mui/material";
import {
  ChevronRight,
  LocalOffer as TagIcon,
  Check,
  Warning,
} from "@mui/icons-material";

import WorkflowProgress from "./workflowprogress";
import StatusChip from "../../../../components/chips/TicketChip";
import CancelTicketModal from "../CancelTicketModal";

import {
  formatDateTime,
  getSiteTimeZone,
} from "../../../../core/utilities/localizationUtils";
import { useDispatch, useSelector } from "react-redux";
import {
  setCardDatamainState,
  setSiteTimeZoneData,
} from "../../redux/TicketsRedux";
import {
  DEFER_TICKET_APPROVAL,
  TICKET_STATUS,
} from "../../constants/TicketsConstants";
import { DRILL_PREFIX } from "../../../newTicket/constants/NewTicketConstants";
import DeferTicketModal from "./DeferTicketModal";
import { useTranslation } from "react-i18next";
import { RootState } from "../../../../store/Store";

// Types
interface HeaderProps {
  defaultSite: string;
  priority: string;
  onSaveChanges?: (newTitle: string) => void;
  onSettingsClick?: () => void;
  ticketId?: string;
  ticketTitle?: string;
  createdBy?: string;
  createdDate?: string;
  currentStepTime?: string;
  totalTime?: string;
  setOpen?: any;
  handleConfirm?: any;
  open?: boolean;
  onTitleChange?: (newTitle: string) => void;
  EditTicketTitle?: (newTitle: string) => void;
  formatDate: any;
  openDefer: boolean;
  setOpenDefer: any;
  handleConfirmDefer: any;
}

// DRILL PREFIX CONSTANT

const Header: React.FC<HeaderProps> = ({
  ticketId = "",
  ticketTitle = "",
  createdBy = "",
  createdDate = "",
  currentStepTime = "1hr 11mins",
  totalTime = "48hr 00mins",
  open,
  setOpen,
  openDefer,
  setOpenDefer,
  handleConfirm,
  onTitleChange,
  handleConfirmDefer,
  formatDate,
  onSaveChanges,
}) => {
  const { t } = useTranslation(["AllTickets"]);
  const [isEditing, setIsEditing] = useState(false);
  const [editableTitle, setEditableTitle] = useState(ticketTitle);
  const [isSaving, setIsSaving] = useState(false);
  const [showUnsavedDialog, setShowUnsavedDialog] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const isSavingRef = useRef(false); // Track if we're actively saving
  const defaultSite = useSelector((store: RootState) => store.appState);
  const siteTimeZoneData = getSiteTimeZone(defaultSite);
  const cardDatamainState = useSelector(
    (store: RootState) => store.TicketsState.cardDatamainState
  );
  const dispatch = useDispatch();

  // Check if ticket is resolved or cancelled (prevents editing)
  const isTicketReadOnly =
    cardDatamainState?.status === TICKET_STATUS.RESOLVED ||
    cardDatamainState?.status === TICKET_STATUS.CANCELLED ||
    cardDatamainState?.status === TICKET_STATUS.DEFERRED ||
    cardDatamainState?.status === TICKET_STATUS.PENDING_APPROVAL;

  // DRILL PREFIX HELPER FUNCTIONS
  // Check if ticket has drill prefix
  const hasDrillPrefix = ticketTitle.startsWith(DRILL_PREFIX);

  // Get the editable part of the title (without prefix)
  const getEditablePart = (title: string) => {
    if (title.startsWith(DRILL_PREFIX)) {
      return title.substring(DRILL_PREFIX.length).trim();
    }
    return title;
  };

  // Get the full title with prefix
  const getFullTitle = (editablePart: string) => {
    if (hasDrillPrefix) {
      return `${DRILL_PREFIX} ${editablePart.trim()}`;
    }
    return editablePart;
  };

  useEffect(() => {
    setEditableTitle(ticketTitle);
    setIsSaving(false);
  }, [ticketTitle]);

  // Focus input when editing starts
  useEffect(() => {
    if (isEditing && inputRef.current) {
      setTimeout(() => {
        try {
          if (inputRef.current) {
            inputRef.current.focus();
            if (typeof inputRef.current.select === "function") {
              inputRef.current.select();
            }
          }
        } catch (error) {
          console.warn("Error focusing input:", error);
        }
      }, 0);
    }
  }, [isEditing]);

  // Handle clicks outside the input field to show unsaved changes dialog
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isEditing && inputRef.current) {
        const target = event.target as HTMLElement;
        const isClickInsideInput = inputRef.current.contains(target);

        // Check if click is on check button or any of its children
        const isClickOnCheckButton =
          target?.closest('[data-role="check-button"]') !== null;

        // ADDED: Check if click is on drill prefix
        const isClickOnPrefix =
          target?.closest('[data-role="drill-prefix"]') !== null;

        if (!isClickInsideInput && !isClickOnCheckButton && !isClickOnPrefix) {
          // Don't show dialog if we're actively saving via check button
          if (isSavingRef.current) {
            return;
          }

          // MODIFIED: Check if there are unsaved changes (comparing editable parts)
          const currentEditablePart = hasDrillPrefix
            ? getEditablePart(editableTitle)
            : editableTitle;
          const originalEditablePart = hasDrillPrefix
            ? getEditablePart(ticketTitle)
            : ticketTitle;

          if (
            currentEditablePart !== originalEditablePart &&
            !isTicketReadOnly
          ) {
            event.preventDefault();
            event.stopPropagation();
            setShowUnsavedDialog(true);
          } else {
            setIsEditing(false);
          }
        }
      }
    };

    if (isEditing) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isEditing, editableTitle, ticketTitle, isTicketReadOnly, hasDrillPrefix]);

  useEffect(() => {
    dispatch(setSiteTimeZoneData(siteTimeZoneData));
    dispatch(
      setCardDatamainState({
        ...cardDatamainState,
        createddateandtimebasedonSite: formatDateTime(
          createdDate,
          true,
          siteTimeZoneData
        ),
      })
    );
  }, [createdDate]);

  const handleTitleClick = () => {
    if (!isTicketReadOnly) {
      setIsEditing(true);
    }
  };

  const handleTitleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    // If the next focus is the check button, skip blur handling
    if (
      e.relatedTarget &&
      (e.relatedTarget as HTMLElement).getAttribute("data-role") ===
        "check-button"
    ) {
      return;
    }

    // Don't show dialog if we're actively saving
    if (isSavingRef.current) {
      return;
    }

    // MODIFIED: Check if there are unsaved changes (comparing editable parts)
    const currentEditablePart = hasDrillPrefix
      ? getEditablePart(editableTitle)
      : editableTitle;
    const originalEditablePart = hasDrillPrefix
      ? getEditablePart(ticketTitle)
      : ticketTitle;

    if (currentEditablePart !== originalEditablePart && !isTicketReadOnly) {
      setShowUnsavedDialog(true);
    } else {
      setIsEditing(false);
    }
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      // ADDED: Prevent saving if title is invalid
      const editablePart = hasDrillPrefix
        ? getEditablePart(editableTitle)
        : editableTitle;
      if (editablePart.trim().length === 0) {
        return; // Don't save if title is empty
      }

      // Set flag to indicate we're saving
      isSavingRef.current = true;

      setIsEditing(false);

      // MODIFIED: Get full title with prefix if applicable
      const newTitle = hasDrillPrefix
        ? getFullTitle(editableTitle)
        : editableTitle;

      if (onTitleChange && newTitle !== ticketTitle && !isTicketReadOnly) {
        onTitleChange(newTitle);
      }

      // Reset the flag after a short delay
      setTimeout(() => {
        isSavingRef.current = false;
      }, 100);
    } else if (e.key === "Escape") {
      // MODIFIED: Check for unsaved changes on Escape (comparing editable parts)
      const currentEditablePart = hasDrillPrefix
        ? getEditablePart(editableTitle)
        : editableTitle;
      const originalEditablePart = hasDrillPrefix
        ? getEditablePart(ticketTitle)
        : ticketTitle;

      if (currentEditablePart !== originalEditablePart && !isTicketReadOnly) {
        setShowUnsavedDialog(true);
      } else {
        setEditableTitle(ticketTitle);
        setIsEditing(false);
      }
    }
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditableTitle(e.target.value);
  };

  // Handle check icon click to save changes
  const handleCheckClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // ADDED: Prevent saving if title is invalid
    const editablePart = hasDrillPrefix
      ? getEditablePart(editableTitle)
      : editableTitle;
    if (editablePart.trim().length === 0) {
      return; // Don't save if title is empty
    }

    // Set flag to indicate we're saving via check button
    isSavingRef.current = true;

    // MODIFIED: Get full title with prefix if applicable
    const newTitle = hasDrillPrefix
      ? getFullTitle(editableTitle)
      : editableTitle;

    if (onSaveChanges) {
      onSaveChanges(newTitle);
    }
    setIsEditing(false);
    if (onTitleChange && newTitle !== ticketTitle && !isTicketReadOnly) {
      onTitleChange(newTitle);
    }

    // Reset the flag after a short delay
    setTimeout(() => {
      isSavingRef.current = false;
    }, 100);
  };

  // Handle dialog actions
  const handleSaveChanges = () => {
    // ADDED: Prevent saving if title is invalid
    const editablePart = hasDrillPrefix
      ? getEditablePart(editableTitle)
      : editableTitle;
    if (editablePart.trim().length === 0) {
      return; // Don't save if title is empty
    }

    isSavingRef.current = true;

    setShowUnsavedDialog(false);
    setIsEditing(false);

    // MODIFIED: Get full title with prefix if applicable
    const newTitle = hasDrillPrefix
      ? getFullTitle(editableTitle)
      : editableTitle;

    if (onTitleChange && !isTicketReadOnly) {
      onTitleChange(newTitle);
    }
    if (onSaveChanges) {
      onSaveChanges(newTitle);
    }

    // Reset the flag after a short delay
    setTimeout(() => {
      isSavingRef.current = false;
    }, 100);
  };

  const handleDiscardChanges = () => {
    setShowUnsavedDialog(false);
    setEditableTitle(ticketTitle); // Reset to original title
    setIsEditing(false);
  };

  const handleCancelDialog = () => {
    setShowUnsavedDialog(false);
    // Keep editing mode active
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  // MODIFIED: Check if there are unsaved changes (comparing editable parts)
  const currentEditablePart = hasDrillPrefix
    ? getEditablePart(editableTitle)
    : editableTitle;
  const originalEditablePart = hasDrillPrefix
    ? getEditablePart(ticketTitle)
    : ticketTitle;
  const hasUnsavedChanges = currentEditablePart !== originalEditablePart;

  // ADDED: Validate that title is not empty
  const isTitleValid = currentEditablePart.trim().length > 0;

  return (
    <Paper
      elevation={0}
      sx={{ borderBottom: 1, borderColor: "divider", background: "#ffff" }}
    >
      <Box sx={{ p: 2 }}>
        {/* Breadcrumb */}
        <Breadcrumbs
          sx={{ mb: 1 }}
          separator={<ChevronRight fontSize="small" />}
        >
          <Link
            underline="none"
            color="inherit"
            href={"/" + defaultSite?.defaultSite + "/home"}
            sx={{
              color: "text.primary",
            }}
          >
            Home
          </Link>
          <Link
            underline="none"
            color="inherit"
            sx={{
              cursor: "default",
              pointerEvents: "none",
            }}
          >
            Tickets
          </Link>
          <Link
            color="inherit"
            underline="none"
            href={"/" + defaultSite?.defaultSite + "/tickets/alltickets"}
            sx={{
              color: "text.primary",
            }}
          >
            All Tickets
          </Link>
          <Typography color="text.primary" fontWeight={600}>
            #{ticketId}
          </Typography>
        </Breadcrumbs>

        <Box
          display="flex"
          alignItems="flex-start"
          justifyContent="space-between"
          sx={{ width: "100%" }}
        >
          <Box
            display="flex"
            alignItems="center"
            gap={2}
            sx={{ flex: 1, minWidth: 0 }}
          >
            <Avatar
              sx={{
                width: 40,
                height: 38,
                display: "none",
                background: "linear-gradient(45deg, #FF4500 30%, #FFFFFF 90%)",
                borderRadius: 2,
              }}
            >
              <TagIcon />
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Box display="flex" alignItems="center" gap={1}>
                {cardDatamainState.icon && (
                  <span
                    className={`fas ${cardDatamainState.icon}`}
                    style={{
                      fontSize: 28,
                      transition: "all 0.3s ease",
                      color: "rgb(250, 70, 22)",
                    }}
                  />
                )}
                <Box
                  sx={{
                    flex: 1,
                    height: "40px",
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    minWidth: 0,
                  }}
                >
                  {isEditing && !isTicketReadOnly ? (
                    <>
                      {/* ADDED: Show drill prefix as non-editable chip */}
                      {hasDrillPrefix && (
                        <Chip
                          className="drill-prefix-chip"
                          data-role="drill-prefix"
                          label={DRILL_PREFIX}
                          size="small"
                          sx={{
                            backgroundColor: "#fff",
                            color: "#000",
                            fontWeight: "bold",

                            fontSize: "20px !important",
                            height: "40px",
                            borderRadius: "4px",
                            "& .MuiChip-label": {
                              padding: "8px 12px",
                            },
                            cursor: "default",
                            userSelect: "none",
                          }}
                        />
                      )}
                      <TextField
                        ref={inputRef}
                        value={
                          hasDrillPrefix
                            ? getEditablePart(editableTitle)
                            : editableTitle
                        }
                        onChange={handleTitleChange}
                        onBlur={handleTitleBlur}
                        onKeyDown={handleTitleKeyDown}
                        variant="outlined"
                        size="small"
                        error={!isTitleValid}
                        helperText={""}
                        placeholder={
                          hasDrillPrefix ? "Enter ticket title..." : ""
                        }
                        sx={{
                          flex: 1,
                          "&.MuiFormControl-root": {
                            height: !isTitleValid ? "auto" : "40px !important",
                          },
                          "& .MuiOutlinedInput-root": {
                            height: "40px",
                            fontSize: "1.5rem",
                            fontWeight: "bold",
                            "& fieldset": {
                              border: !isTitleValid
                                ? "1px solid #d32f2f"
                                : "1px solid #dedede",
                              borderRadius: 1,
                            },
                            "&:hover fieldset": {
                              border: !isTitleValid
                                ? "1px solid #d32f2f"
                                : "1px solid #dedede",
                            },
                            "&.Mui-focused fieldset": {
                              border: !isTitleValid
                                ? "1px solid #d32f2f"
                                : "1px solid #dedede",
                            },
                          },
                          "& .MuiInputBase-input": {
                            padding: "8px 12px",
                            fontSize: "1.5rem",
                            fontWeight: "bold",
                            height: "24px",
                          },
                          "& .MuiFormHelperText-root": {
                            marginTop: "4px",
                            marginLeft: 0,
                            fontSize: "0.75rem",
                          },
                        }}
                      />
                      {cardDatamainState?.status !== TICKET_STATUS.RESOLVED &&
                        cardDatamainState?.status !==
                          TICKET_STATUS.CANCELLED && (
                          <Tooltip
                            title={
                              !isTitleValid
                                ? "Title is required"
                                : "Save changes"
                            }
                            arrow
                          >
                            <span>
                              <IconButton
                                data-role="check-button"
                                onClick={handleCheckClick}
                                size="small"
                                disabled={!isTitleValid || !hasUnsavedChanges}
                                sx={{
                                  display:
                                    !hasUnsavedChanges || isSaving
                                      ? "none"
                                      : "block",
                                  background: "transparent",
                                  color: !isTitleValid ? "#ccc" : "#FF4500",
                                  border: !isTitleValid
                                    ? "1px solid #ccc"
                                    : "1px solid #FF4500",
                                  width: "35px",
                                  height: "35px",
                                  flexShrink: 0,
                                  "&:hover": {
                                    background: !isTitleValid
                                      ? "transparent"
                                      : "linear-gradient(70deg, #FF4500 100%, #FFFFFF 90%)",
                                    border: !isTitleValid
                                      ? "1px solid #ccc"
                                      : "1px solid #FF4500",
                                    boxShadow: !isTitleValid
                                      ? "none"
                                      : "0 8px 32px rgba(244, 67, 54, 0.3)",
                                    transform: !isTitleValid
                                      ? "none"
                                      : "scale(1.1)",
                                    color: !isTitleValid ? "#ccc" : "white",
                                  },
                                  "&.Mui-disabled": {
                                    color: "#ccc",
                                    border: "1px solid #ccc",
                                  },
                                  transition: "all 0.2s ease",
                                }}
                              >
                                <Check fontSize="small" />
                              </IconButton>
                            </span>
                          </Tooltip>
                        )}
                    </>
                  ) : (
                    <Tooltip
                      title={editableTitle || ""}
                      placement="top-start"
                      arrow
                    >
                      <Typography
                        variant="h5"
                        fontWeight="bold"
                        onClick={handleTitleClick}
                        sx={{
                          padding: "2px 12px",
                          borderRadius: 1,
                          flex: 1,
                          height: "100%",
                          display: "block",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          border: "2px solid transparent",
                          cursor: isTicketReadOnly
                            ? "default"
                            : "text !important",
                          minWidth: 0,
                          opacity: isTicketReadOnly ? 0.7 : 1,
                          "&:hover": {
                            backgroundColor: isTicketReadOnly
                              ? "transparent"
                              : "transparent",
                            border: isTicketReadOnly
                              ? "2px solid transparent"
                              : "1px solid #dedede",
                            cursor: isTicketReadOnly
                              ? "default"
                              : "text !important",
                          },
                          transition: "all 0.2s ease",
                        }}
                      >
                        {/* ADDED: Show drill prefix with special styling */}
                        {hasDrillPrefix && (
                          <span style={{ color: "#000", marginRight: "8px" }}>
                            {DRILL_PREFIX}
                          </span>
                        )}
                        {hasDrillPrefix
                          ? getEditablePart(editableTitle)
                          : editableTitle || ""}
                      </Typography>
                    </Tooltip>
                  )}
                </Box>
              </Box>
              <Box
                display="flex"
                alignItems="center"
                gap={1}
                mt={0.5}
                sx={{ flexWrap: "wrap" }}
              >
                <Typography variant="body2" color="text.secondary">
                  <strong>{cardDatamainState?.workflowName}</strong>
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  •
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Created by <strong>{createdBy}</strong>
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  •
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {formatDate(createdDate, true)}
                </Typography>

                <StatusChip
                  status={cardDatamainState?.status}
                  size="medium"
                  wordBreak={true}
                />
              </Box>
            </Box>
          </Box>

          {cardDatamainState?.status !== TICKET_STATUS.RESOLVED &&
            cardDatamainState?.status !== TICKET_STATUS.CANCELLED &&
            cardDatamainState?.status !== TICKET_STATUS.DEFERRED &&
            cardDatamainState?.status === TICKET_STATUS.PENDING &&
            cardDatamainState?.status !== TICKET_STATUS.PENDING_APPROVAL &&
            !cardDatamainState?.workflowName
              ?.toLowerCase()
              .includes("approval") && (
              <Box
                sx={{
                  ml: 2,
                  flexShrink: 0,
                  top: "40px",
                  position: "relative",
                }}
              >
                {(cardDatamainState?.workflowName
                  ?.toLowerCase()
                  .includes("maintenance") ||
                  cardDatamainState?.workflowName
                    ?.toLowerCase()
                    .includes("reactive")) &&
                  cardDatamainState?.status?.toUpperCase() !== "DEFERRED" && (
                    <Button
                      onClick={() => setOpenDefer(true)}
                      sx={{
                        borderRadius: "5px",
                        display:
                          cardDatamainState?.type === "Defer" ? "none" : "",
                        fontSize: "12px",
                        padding: "5px 10px",
                        textTransform: "none",
                        backgroundColor: "#333",
                        color: "white",
                        whiteSpace: "nowrap",
                        marginRight: "8px",
                        "&:hover": {
                          backgroundColor: "#333",
                          // transform: "scale(1.1)",
                          // boxShadow: "0 8px 32px rgba(244, 67, 54, 0.3)",
                        },
                        // transition: "all 0.3s ease",
                      }}
                    >
                      {t("DeferTicket", { ns: ["AllTickets"] })}
                    </Button>
                  )}
                {cardDatamainState?.status == TICKET_STATUS.PENDING && (
                  <Button
                    onClick={() => setOpen(true)}
                    sx={{
                      borderRadius: "5px",
                      fontSize: "12px",
                      padding: "5px 10px",
                      display:
                        cardDatamainState?.workflowName ===
                          DEFER_TICKET_APPROVAL ||
                        cardDatamainState?.status === TICKET_STATUS.DEFERRED
                          ? "none"
                          : "",
                      textTransform: "none",
                      backgroundColor: "#c62828",
                      color: "white",
                      whiteSpace: "nowrap",
                      "&:hover": {
                        backgroundColor: "#c62828",
                        // transform: "scale(1.1)",
                        // boxShadow: "0 8px 32px rgba(244, 67, 54, 0.3)",
                      },
                      // transition: "all 0.3s ease",
                    }}
                  >
                    Cancel Ticket
                  </Button>
                )}
              </Box>
            )}
        </Box>

        <WorkflowProgress
          cardDatamain={cardDatamainState}
          steps={[]}
          activeStep={1}
          currentStepTime={currentStepTime}
          totalTime={totalTime}
          ticketId={ticketId}
        />
      </Box>

      {/* Unsaved Changes Dialog */}
      <Dialog
        open={showUnsavedDialog}
        onClose={handleCancelDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            color: "#FF4500",
          }}
        >
          <Warning sx={{ color: "#FF4500" }} />
          Unsaved Changes
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            You have unsaved changes to the ticket title. What would you like to
            do?
            {!isTitleValid && (
              <Box
                sx={{
                  mt: 2,
                  p: 1,
                  backgroundColor: "#ffebee",
                  borderRadius: 1,
                  color: "#d32f2f",
                  fontSize: "0.875rem",
                }}
              >
                <strong>Note:</strong> The ticket title cannot be empty. Please
                enter a valid title before saving.
              </Box>
            )}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ padding: "16px 24px" }}>
          <Button
            onClick={handleCancelDialog}
            color="inherit"
            sx={{ textTransform: "none" }}
          >
            Continue Editing
          </Button>
          <Button
            onClick={handleDiscardChanges}
            color="error"
            sx={{ textTransform: "none" }}
          >
            Discard Changes
          </Button>
          <Button
            onClick={handleSaveChanges}
            variant="contained"
            disabled={!isTitleValid}
            sx={{
              textTransform: "none",
              backgroundColor: !isTitleValid ? "#ccc" : "#FF4500",
              "&:hover": {
                backgroundColor: !isTitleValid ? "#ccc" : "#E03E00",
              },
              "&.Mui-disabled": {
                backgroundColor: "#ccc",
                color: "rgba(0, 0, 0, 0.26)",
              },
            }}
            autoFocus
          >
            {t("saveChanges", { ns: ["AllTickets"] })}
          </Button>
        </DialogActions>
      </Dialog>

      <CancelTicketModal
        open={open}
        handleClose={() => setOpen(false)}
        handleConfirm={handleConfirm}
      />
      <DeferTicketModal
        open={openDefer}
        handleClose={() => setOpenDefer(false)}
        handleConfirm={handleConfirmDefer}
      />
    </Paper>
  );
};

export default Header;
