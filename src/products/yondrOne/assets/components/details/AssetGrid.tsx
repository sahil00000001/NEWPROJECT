import React from "react";
import { Box, Typography, Paper, Grid, Chip, Button } from "@mui/material";
import {
  Inventory as InventoryIcon,
  Factory as FactoryIcon,
  CalendarMonth as CalendarIcon,
} from "@mui/icons-material";
import CustomSeparator from "../../../../../components/BreadCrumbs/Breadcrumbs";
import { BusinessCriticalChip } from "../../../../../components/chips/businessCriticalChip";
import { chips, palette } from "../../../../../theme/palette";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import useUrlConfig from "../../../../../core/utilities/urlConfig";
import { useConfig } from "../../../../../config/ConfigProvider";

import {
  AssetManagementUIProps,
  InfoRowProps,
} from "../../modal/AssetsInterface";
import { useTranslation } from "react-i18next";

const getAssetIdFromUrl = () => {
  const searchParams = new URLSearchParams(window.location.search);
  return Number(searchParams.get("assetId"));
};

const InfoRow: React.FC<InfoRowProps> = ({ label, value, isLast = false }) => (
  <Box
    sx={{
      display: "flex",
      justifyContent: "space-between",
      py: 2,

      borderBottom: isLast ? "none" : "1px solid #e0e0e0",
    }}
  >
    <Typography
      variant="body2"
      color="text.secondary"
      sx={{ whiteSpace: "nowrap" }}
    >
      {label}
    </Typography>
    <Typography variant="body2" fontWeight={500} textAlign="right">
      {value}
    </Typography>
  </Box>
);

interface SectionHeaderProps {
  icon: React.ReactNode;
  title: string;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({ icon, title }) => (
  <Box
    sx={{
      display: "flex",
      alignItems: "center",
      gap: 1,
      bgcolor: "#DDE6ED",
      px: 1,
      py: 1,
      borderRadius: "8px 8px 0 0",
    }}
  >
    {icon}
    <Typography variant="subtitle1" fontWeight={600}>
      {title}
    </Typography>
  </Box>
);

const AssetManagementUI = ({
  breadcrumbs,
  items,
  currencySymbol,
  formatDate,
}: AssetManagementUIProps) => {
  const colors = palette();
  const urlConfig = useUrlConfig();
  const { redirectToAssetLiveView } = urlConfig;

  const { t } = useTranslation(["common", "assetregister"]);
  const { config } = useConfig();
  const hasAssetLiveViewV2 = Boolean(
    config?.assetLiveViewUrlV2 && config.assetLiveViewUrlV2.toString().trim()
  );
  return (
    <Box>
      {/* Header */}

      <Box sx={{ mb: 2 }}>
        {/* First Row: Asset Name, Chips, and Button */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 1,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Typography variant="h5" fontWeight={600}>
              {items?.assetName}
            </Typography>

            <BusinessCriticalChip value={items?.businessCritical} />
            <Chip
              label={
                items?.status === "Active"
                  ? t("statusActive", { ns: ["assetregister"] })
                  : t("statusInactive", { ns: ["assetregister"] })
              }
              sx={{
                backgroundColor:
                  items?.status === "Active" ? chips.successBg : chips.errorBg,
                color:
                  items?.status === "Active"
                    ? chips.successText
                    : chips.errorText,
                "& .MuiChip-label": {
                  color:
                    items?.status === "Active"
                      ? chips.successText
                      : chips.errorText,
                },
              }}
            />
          </Box>

          {hasAssetLiveViewV2 && (
            <Button
              variant="contained"
              onClick={() => {
                const assetId = getAssetIdFromUrl();
                const siteName = items?.siteName;
                if (assetId && siteName) {
                  redirectToAssetLiveView(assetId, siteName);
                } else {
                  console.error("Missing assetId or siteName", {
                    assetId,
                    siteName,
                  });
                }
              }}
              sx={{
                backgroundColor: colors.common.orange,
                color: "#fff",
                textTransform: "none",
                fontWeight: 500,
                px: 1.5,
                "&:hover": {
                  backgroundColor: colors.common.orange,
                  opacity: 0.9,
                },
              }}
            >
              {t("assetLiveView", { ns: ["assetregister"] })}
            </Button>
          )}
        </Box>

        <Box
          sx={{
            display: "flex",
            alignItems: "baseline",
            gap: 0.5,
            whiteSpace: "nowrap",
            overflow: "hidden",
          }}
        >
          <CustomSeparator bgColor="transparent" data={breadcrumbs} />
          <Typography
            variant="body2"
            component="span"
            title={items?.assetName}
            sx={{
              color: "text.primary",
              fontWeight: 500,
              overflow: "hidden",
              textOverflow: "ellipsis",
              maxWidth: 300,
            }}
          >
            {items?.assetName || "-"}
          </Typography>
        </Box>
      </Box>

      {/* Main Grid */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {/* Asset Overview */}
        <Grid item xs={12} md={4} sx={{ display: "flex" }}>
          <Paper
            elevation={1}
            sx={{
              borderRadius: 2,
              overflow: "hidden",
              width: "100%",
              display: "flex",
              flexDirection: "column",
              backgroundColor: "#fff",
            }}
          >
            <SectionHeader
              icon={<InventoryIcon sx={{ color: colors.common.orange }} />}
              title={t("sectionAssetOverview", { ns: ["assetregister"] })}
            />
            <Box sx={{ px: 3, backgroundColor: "#fff" }}>
              <InfoRow
                label={t("labelAssetName", { ns: ["assetregister"] })}
                value={items?.assetName || "-"}
              />

              <InfoRow
                label={t("labelAssetType", { ns: ["assetregister"] })}
                value={items?.assetType || "-"}
              />
              <InfoRow
                label={t("labelAssetCondition", { ns: ["assetregister"] })}
                value={items?.assetsCondition || "-"}
              />

              <InfoRow
                label={t("parentAsset", { ns: ["assetregister"] })}
                value={
                  items?.parentAsset ? (
                    <span
                      onClick={() =>
                        window.open(
                          `AssetDetails?assetId=${items.parentAssetId}`,
                          "_blank"
                        )
                      }
                      style={{
                        color: colors.common.orange,
                        cursor: "pointer",
                        textDecoration: "underline",
                      }}
                    >
                      {items.parentAsset}
                    </span>
                  ) : (
                    "-"
                  )
                }
              />
              <InfoRow
                label={t("labelLocation", { ns: ["assetregister"] })}
                value={items?.location || "-"}
              />
              <InfoRow
                label={t("labelPlantType", { ns: ["assetregister"] })}
                value={items?.plantType || "-"}
              />
              <InfoRow
                label={t("siteAssetAlias", { ns: ["assetregister"] })}
                value={items?.siteAssetAlias || "-"}
              />
              <InfoRow
                label={t("clientAssetAlias", { ns: ["assetregister"] })}
                value={items?.clientAssetAlias || "-"}
                isLast
              />
            </Box>
          </Paper>
        </Grid>

        {/* Manufacturing */}
        <Grid item xs={12} md={4}>
          <Paper
            elevation={1}
            sx={{
              borderRadius: 2,
              overflow: "hidden",
              width: "100%",
              backgroundColor: "#fff",
            }}
          >
            <SectionHeader
              icon={<FactoryIcon sx={{ color: colors.common.orange }} />}
              title={t("sectionManufacturing", { ns: ["assetregister"] })}
            />
            <Box sx={{ px: 3, backgroundColor: "#fff" }}>
              <InfoRow
                label={t("labelManufacturer", { ns: ["assetregister"] })}
                value={items?.manufacturer || "-"}
              />
              <InfoRow
                label={t("labelModelNo", { ns: ["assetregister"] })}
                value={items?.modelNo || "-"}
              />
              <InfoRow
                label={t("labelSerialNumber", { ns: ["assetregister"] })}
                value={items?.serialNumber || "-"}
              />
              <InfoRow
                label={t("labelEanSku", { ns: ["assetregister"] })}
                value={items.sku || "-"}
              />
              <InfoRow
                label={t("labelClientAsset", { ns: ["assetregister"] })}
                value={items?.isClientAsset || "-"}
                isLast
              />
            </Box>
          </Paper>
          <br></br>
          <Paper
            elevation={1}
            sx={{
              borderRadius: 2,
              overflow: "hidden",
              width: "100%",
              backgroundColor: "#fff",
            }}
          >
            <SectionHeader
              icon={<AccountBalanceIcon sx={{ color: colors.common.orange }} />}
              title={t("sectionFinancialDetails", { ns: ["assetregister"] })}
            />
            <Box sx={{ px: 3, backgroundColor: "#fff" }}>
              <InfoRow
                label={t("labelPurchasePrice", { ns: ["assetregister"] })}
                value={currencySymbol + items?.purchasePrice?.toFixed(2) || "-"}
              />
              <InfoRow
                label={t("labelAdditionalCost", { ns: ["assetregister"] })}
                value={
                  currencySymbol + items?.additionalCost?.toFixed(2) || "-"
                }
                isLast
              />
            </Box>
          </Paper>
        </Grid>

        {/* Lifecycle & Management */}
        <Grid item xs={12} md={4} sx={{ display: "flex" }}>
          <Paper
            elevation={1}
            sx={{
              borderRadius: 2,
              overflow: "hidden",
              width: "100%",
              display: "flex",
              flexDirection: "column",
              backgroundColor: "#fff",
            }}
          >
            <SectionHeader
              icon={<CalendarIcon sx={{ color: colors.common.orange }} />}
              title={t("sectionLifecycleManagement", { ns: ["assetregister"] })}
            />
            <Box sx={{ px: 3, backgroundColor: "#fff" }}>
              <InfoRow
                label={t("labelInstallationDate", { ns: ["assetregister"] })}
                value={formatDate(items?.installDate, false)}
              />
              <InfoRow
                label={t("labelDeactivationDate", { ns: ["assetregister"] })}
                value={formatDate(items?.deactivateDate, false)}
              />

              <InfoRow
                label={t("labelWarrantyStartDate", { ns: ["assetregister"] })}
                value={formatDate(items?.warrantyStartDate, false)}
              />
              <InfoRow
                label={t("labelWarrantyEndDate", { ns: ["assetregister"] })}
                value={formatDate(items?.warrantyEndDate, false)}
              />
              <InfoRow
                label={t("labelExpectedLifecycle", { ns: ["assetregister"] })}
                value={
                  (items?.expectedLifeCycle &&
                    items?.expectedLifeCycle +
                      " " +
                      t("unitYears", { ns: ["assetregister"] })) ||
                  "-"
                }
              />

              <InfoRow
                label={t("labelChangedBy", { ns: ["assetregister"] })}
                value={items?.changedBy || "-"}
              />

              <InfoRow
                label={t("labelLastUpdated", { ns: ["assetregister"] })}
                value={formatDate(items?.updatedDate, true)}
                isLast
              />
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AssetManagementUI;
