// InfoTooltip.tsx
import React from 'react';
import {
  Box,
  Drawer,
  IconButton,
  Typography,
  Button,
  Chip,
  styled,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { useTranslation } from "react-i18next";

const InfoDrawer = styled(Drawer)(() => ({
  zIndex: 1300,
  "& .MuiDrawer-paper": {
    padding: "0px",
    width: "30%",
    minWidth: "400px",
    maxWidth: "500px",
    height: "calc(100% - 28px)",
    borderRadius: "8px 0px 0px 8px",
    "@media (max-width: 768px)": {
      width: "85%",
      minWidth: "320px",
      borderRadius: "0px",
    },
    "@media (max-width: 480px)": {
      width: "100%",
      minWidth: "100%",
      borderRadius: "0px",
    },
  },
}));

interface InfoTooltipProps {
  open: boolean;
  anchorEl: HTMLElement | null;
  onClose: () => void;
}

const InfoTooltip: React.FC<InfoTooltipProps> = ({ open, onClose }) => {
  const { t } = useTranslation(["AllTickets"]);

  return (
    <InfoDrawer
      anchor="right"
      open={open}
      onClose={(_, reason) => {
        if (reason !== "backdropClick") {
          onClose();
        }
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          overflow: "hidden",
          backgroundColor: "#f8f9fa",
        }}
      >
        {/* Header */}
        <Box
          sx={{
            display: "flex",
            backgroundColor: "#fff",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "16px 20px",
            borderBottom: "1px solid #e0e0e0",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <InfoOutlinedIcon
              fontSize="medium"
              sx={{ color: "#ff5722" }}
            />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography sx={{ 
                fontWeight: 600, 
                fontSize: "18px",
                color: "#333"
              }}>
                {t("unifiedTicketView", { ns: "AllTickets" })}
              </Typography>
              <Chip
                label={t("new", { ns: "AllTickets" })}
                size="small"
                sx={{
                  backgroundColor: '#ff5722',
                  color: 'white',
                  fontSize: '10px',
                  fontWeight: 600,
                  height: '20px',
                  '& .MuiChip-label': {
                    padding: '0 6px',
                  },
                }}
              />
            </Box>
          </Box>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>

        {/* Scrollable Content */}
        <Box 
          sx={{ 
            flex: 1,
            overflowY: "auto",
            backgroundColor: "#f8f9fa",
            '&::-webkit-scrollbar': {
              width: '6px',
            },
            '&::-webkit-scrollbar-track': {
              background: '#f1f1f1',
            },
            '&::-webkit-scrollbar-thumb': {
              background: '#c1c1c1',
              borderRadius: '3px',
            },
          }}
        >
          <Box sx={{ p: 3 }}>
            {/* Main description */}
            <Typography
              variant="body1"
              sx={{
                fontSize: "15px",
                fontWeight: 500,
                mb: 2,
                color: "#333",
              }}
            >
              {t("simplifiedManagement", { ns: "AllTickets" })}
            </Typography>
            
            <Typography
              variant="body2"
              sx={{
                fontSize: "14px",
                mb: 3,
                color: "#666",
                lineHeight: 1.6,
              }}
            >
              {t("combinedViewsDescription", { ns: "AllTickets" })}
            </Typography>

            {/* Ticket types */}
            <Box sx={{ mb: 3 }}>
              {/* All Tickets */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2.5 }}>
                <Box sx={{ 
                  width: 36, 
                  height: 36, 
                  backgroundColor: '#e3f2fd',
                  borderRadius: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <Box sx={{ 
                    width: 18, 
                    height: 18, 
                    backgroundColor: '#2196f3',
                    borderRadius: 1
                  }} />
                </Box>
                <Box>
                  <Typography sx={{ 
                    fontSize: '15px', 
                    fontWeight: 600, 
                    color: '#333',
                    mb: 0.5
                  }}>
                    {t("allTicketsTitle", { ns: "AllTickets" })}
                  </Typography>
                  <Typography sx={{ fontSize: '13px', color: '#666' }}>
                    {t("allTicketsDescription", { ns: "AllTickets" })}
                  </Typography>
                </Box>
              </Box>

              {/* My Tickets */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2.5 }}>
                <Box sx={{ 
                  width: 36, 
                  height: 36, 
                  backgroundColor: '#f3e5f5',
                  borderRadius: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <Box sx={{ 
                    width: 18, 
                    height: 18, 
                    backgroundColor: '#9c27b0',
                    borderRadius: '50%'
                  }} />
                </Box>
                <Box>
                  <Typography sx={{ 
                    fontSize: '15px', 
                    fontWeight: 600, 
                    color: '#333',
                    mb: 0.5
                  }}>
                    {t("myTicketsTitle", { ns: "AllTickets" })}
                  </Typography>
                  <Typography sx={{ fontSize: '13px', color: '#666' }}>
                    {t("myTicketsDescription", { ns: "AllTickets" })}
                  </Typography>
                </Box>
              </Box>

              {/* My Group Tickets */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2.5 }}>
                <Box sx={{ 
                  width: 36, 
                  height: 36, 
                  backgroundColor: '#e8f5e8',
                  borderRadius: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0
                }}>
                  <Box sx={{ 
                    width: 18, 
                    height: 14, 
                    backgroundColor: '#4caf50',
                    borderRadius: 1,
                    display: 'flex',
                    gap: 0.5
                  }}>
                    <Box sx={{ width: 5, height: '100%', backgroundColor: 'white', borderRadius: 0.25 }} />
                    <Box sx={{ width: 5, height: '100%', backgroundColor: 'white', borderRadius: 0.25 }} />
                  </Box>
                </Box>
                <Box>
                  <Typography sx={{ 
                    fontSize: '15px', 
                    fontWeight: 600, 
                    color: '#333',
                    mb: 0.5
                  }}>
                    {t("myGroupTicketsTitle", { ns: "AllTickets" })}
                  </Typography>
                  <Typography sx={{ fontSize: '13px', color: '#666' }}>
                    {t("myGroupTicketsDescription", { ns: "AllTickets" })}
                  </Typography>
                </Box>
              </Box>
            </Box>

            {/* Benefits section */}
            <Box sx={{ 
              backgroundColor: '#e8f5e8',
              borderRadius: 2,
              padding: 2.5,
              mb: 3
            }}>
              <Typography sx={{ 
                fontSize: '15px', 
                fontWeight: 600, 
                color: '#2e7d32',
                mb: 2,
                display: 'flex',
                alignItems: 'center',
                gap: 1
              }}>
                {t("benefitsTitle", { ns: "AllTickets" })}
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Typography sx={{ 
                  fontSize: '14px', 
                  color: '#2e7d32', 
                  display: 'flex', 
                  alignItems: 'flex-start', 
                  gap: 1.5 
                }}>
                  <span style={{ color: '#4caf50', fontWeight: 'bold', fontSize: '16px', marginTop: '1px' }}>✓</span>
                  {t("benefit1", { ns: "AllTickets" })}
                </Typography>
                <Typography sx={{ 
                  fontSize: '14px', 
                  color: '#2e7d32', 
                  display: 'flex', 
                  alignItems: 'flex-start', 
                  gap: 1.5 
                }}>
                  <span style={{ color: '#4caf50', fontWeight: 'bold', fontSize: '16px', marginTop: '1px' }}>✓</span>
                  {t("benefit2", { ns: "AllTickets" })}
                </Typography>
                <Typography sx={{ 
                  fontSize: '14px', 
                  color: '#2e7d32', 
                  display: 'flex', 
                  alignItems: 'flex-start', 
                  gap: 1.5 
                }}>
                  <span style={{ color: '#4caf50', fontWeight: 'bold', fontSize: '16px', marginTop: '1px' }}>✓</span>
                  {t("benefit3", { ns: "AllTickets" })}
                </Typography>
                <Typography sx={{ 
                  fontSize: '14px', 
                  color: '#2e7d32', 
                  display: 'flex', 
                  alignItems: 'flex-start', 
                  gap: 1.5 
                }}>
                  <span style={{ color: '#4caf50', fontWeight: 'bold', fontSize: '16px', marginTop: '1px' }}>✓</span>
                  {t("benefit4", { ns: "AllTickets" })}
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>

        {/* Footer */}
        <Box
          sx={{
            padding: "20px",
            backgroundColor: "#fff",
            borderTop: "1px solid #e0e0e0",
          }}
        >
          <Button
            variant="contained"
            onClick={onClose}
            fullWidth
            sx={{
              backgroundColor: '#ff5722',
              color: 'white',
              fontSize: '15px',
              fontWeight: 600,
              textTransform: 'none',
              padding: '12px',
              borderRadius: 2,
              '&:hover': {
                backgroundColor: '#e64a19',
              },
            }}
          >
            {t("gotIt", { ns: "AllTickets" })}
          </Button>
        </Box>
      </Box>
    </InfoDrawer>
  );
};

export default InfoTooltip;