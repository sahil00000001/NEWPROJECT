import React, { useEffect, useState } from "react";
import { Box, Card, Typography, CircularProgress, Alert } from "@mui/material";
import { styled } from "@mui/material/styles";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../../theme/palette";
import AssetLiveViewAssetRelations from "./LiveViewAssetRelations";
import AssetLiveViewEndpoints from "./LiveViewEndpoints";

const RootContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  flexDirection: "column",
  minHeight: "100vh",
  backgroundColor: "#f9fafb",
  [theme.breakpoints.down("md")]: {
    maxHeight: "none",
    overflow: "auto",
  },
}));

const ScrollableContent = styled(Box)(({ theme }) => ({
  flex: 1,
  overflow: "visible",
  overflowX: "hidden",
  padding: "10px 24px 24px 24px",
  [theme.breakpoints.down("md")]: {
    padding: "0px 16px 16px 16px",
  },
  "&::-webkit-scrollbar": {
    width: "8px",
  },
  "&::-webkit-scrollbar-track": {
    background: "#f1f1f1",
    borderRadius: "4px",
  },
  "&::-webkit-scrollbar-thumb": {
    background: "#888",
    borderRadius: "4px",
    "&:hover": {
      background: "#555",
    },
  },
}));

const HeaderWrapper = styled(Box)(({ theme }) => ({
  padding: "24px 24px 0 24px",
  backgroundColor: "#f9fafb",
  [theme.breakpoints.down("md")]: {
    padding: "16px 16px 0 16px",
  },
}));

const HeaderCard = styled(Card)(({ theme }) => ({
  backgroundColor: "#fff",
  borderRadius: "12px",
  padding: "16px 24px",
  marginBottom: "16px",
  boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
  border: "1px solid #e5e7eb",
  [theme.breakpoints.down("sm")]: {
    padding: "12px 16px",
  },
}));

interface AssetLiveViewProps {
  assetId?: number;
}

const AssetLiveView: React.FC<AssetLiveViewProps> = ({ assetId: AssetId }) => {
  const { t } = useTranslation(["common", "assetregister", "liveView"]);
  const colors = palette();

  const [assetId, setAssetId] = useState<number | null>(AssetId || null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!AssetId) {
      const searchParams = new URLSearchParams(window.location.search);
      const id = Number(searchParams.get("assetId"));
      if (!isNaN(id) && id !== 0) {
        setAssetId(id);
      }
    }
    setLoading(false);
  }, [AssetId]);

  if (loading) {
    return (
      <RootContainer>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "400px",
            gap: 2,
          }}
        >
          <CircularProgress size={48} sx={{ color: colors.orange.main }} />
          <Typography color="text.secondary">
            {t("loadingAssetdata", { ns: ["liveView"] })}
          </Typography>
        </Box>
      </RootContainer>
    );
  }

  if (!assetId) {
    return (
      <RootContainer>
        <HeaderWrapper>
          <HeaderCard>
            <Typography
              variant="h5"
              sx={{ color: colors.orange.main, fontWeight: 600 }}
            >
              {t("liveView", { ns: ["liveView"] })}
            </Typography>
          </HeaderCard>
        </HeaderWrapper>
        <ScrollableContent>
          <Alert severity="error" sx={{ borderRadius: "8px" }}>
            <Typography variant="body1" fontWeight={500}>
              {t("assetIdIsRequired", { ns: ["liveView"] })}
            </Typography>
            <Typography variant="body2" sx={{ mt: 1 }}>
              {t("validAssetId", { ns: ["liveView"] })}
            </Typography>
          </Alert>
        </ScrollableContent>
      </RootContainer>
    );
  }

  return (
    <RootContainer>
      <ScrollableContent>
        {/* Asset Relationship View - Sankey Diagram */}
        <AssetLiveViewAssetRelations assetId={assetId} />

        {/* Live Charts - Endpoints Component */}
        <AssetLiveViewEndpoints assetId={assetId} />
      </ScrollableContent>
    </RootContainer>
  );
};

export default AssetLiveView;
