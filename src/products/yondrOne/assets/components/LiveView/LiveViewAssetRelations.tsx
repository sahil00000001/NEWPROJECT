import React, { useEffect, useState, useMemo } from "react";
import {
  Box,
  Typography,
  Card,
  Chip,
  Tooltip as MuiTooltip,
} from "@mui/material";
import "./liveview.scss";
import ReactECharts from "echarts-for-react";
import { Activity } from "lucide-react";
import { useSelector } from "react-redux";
import {
  RelatedAssets,
  AssetRelationData,
  AssetStatus,
  RelationshipTypes,
} from "./model/liveViewInterface";
import useUrlConfig from "../../../../../core/utilities/urlConfig";
import { palette } from "../../../../../theme/palette";
import { LiveViewAssetRelations } from "../../providers/AssetRegisterProviders";
import { useTranslation } from "react-i18next";

const colors = palette();

const getStatusColor = (status: string): string => {
  switch (status.toLowerCase()) {
    case "ok":
      return colors.success.main;
    case "fail":
      return colors.error.dark;
    case "concern":
      return colors.error.warningDark;
    default:
      return colors.grey[600];
  }
};

const getRelationshipColor = (relationship: string): string => {
  const normalizedRelationship = relationship.toLowerCase().replace(/\s/g, "");

  switch (normalizedRelationship) {
    case "electrical":
      return colors.blue.main;
    case "locations":
      return colors.statusColors.maroon.main;
    case "networking":
      return colors.orange.main;
    case "firealarm":
      return colors.alarms.activeBackground;
    case "powersystem":
      return colors.widgets.deepOrange;
    case "noncircular":
    case "noncircularcomponent":
      return colors.grey[500];
    case "mechanical":
      return colors.widgets.cambridgeBlue;
    case "component":
    case "logical":
      return colors.grey[600];
    default:
      return colors.grey[300];
  }
};

interface AssetLiveViewAssetRelationsProps {
  assetId: number;
}

const AssetLiveViewAssetRelations: React.FC<
  AssetLiveViewAssetRelationsProps
> = ({ assetId }) => {
  const [assetRelation, setAssetRelation] = useState<AssetRelationData | null>(
    null
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const { redirectToAssetLiveView } = useUrlConfig();
  const defaultSite = useSelector((store: any) => store.appState);
  const { t } = useTranslation(["common", "liveView"]);

  const [relationshipTypes, setVisibleTypes] = useState<RelationshipTypes>({
    electrical: true,
    location: true,
    component: true,
    mechanical: true,
    networking: true,
    fireAlarm: true,
    powerSystem: true,
  });

  const [visibleStatuses, setVisibleStatuses] = useState<AssetStatus>({
    Ok: true,
    Fail: true,
    Concern: true,
    unknown: true,
  });

  useEffect(() => {
    getAssetRelationData(assetId);
  }, [assetId]);

  const getAssetRelationData = async (id: number) => {
    try {
      const response = await LiveViewAssetRelations(id);
      setAssetRelation(response.data);
    } catch (err) {
      setError(
        t("failedToLoadAssetData", { ns: ["liveView"] }) ||
          "Failed to load asset data"
      );
    } finally {
      setLoading(false);
    }
  };

  const parentedAssets: RelatedAssets[] = assetRelation?.parent || [];
  const childedAssets: RelatedAssets[] = assetRelation?.children || [];

  const centerAsset = {
    id: assetRelation?.id || 0,
    name: assetRelation?.name || "Asset",
    status: assetRelation?.status || "unknown",
  };

  const availableTypes = useMemo(() => {
    const allRelations = [...parentedAssets, ...childedAssets].map((a) =>
      a.relationType.toLowerCase()
    );

    return {
      electrical: allRelations.some((r) => r.includes("electrical")),
      location: allRelations.some((r) => r.includes("location")),
      mechanical: allRelations.some((r) => r.includes("mechanical")),
      networking: allRelations.some((r) => r.includes("networking")),
      fireAlarm: allRelations.some((r) => r.includes("fire")),
      powerSystem: allRelations.some((r) => r.includes("power")),
      component: allRelations.some(
        (r) =>
          r.includes("component") ||
          r.includes("noncircular") ||
          r.includes("logical")
      ),
    };
  }, [parentedAssets, childedAssets]);

  const isStatusVisible = (status: string) => {
    const normalizedStatus = status.toLowerCase();
    if (normalizedStatus === "ok") return visibleStatuses.Ok;
    if (normalizedStatus === "fail") return visibleStatuses.Fail;
    if (normalizedStatus === "concern") return visibleStatuses.Concern;
    return visibleStatuses.unknown;
  };

  const isTypeVisible = (relationType: string) => {
    const normalizedType = relationType.toLowerCase();

    if (normalizedType.includes("electrical"))
      return relationshipTypes.electrical;
    if (normalizedType.includes("location")) return relationshipTypes.location;
    if (normalizedType.includes("mechanical"))
      return relationshipTypes.mechanical;
    if (normalizedType.includes("networking"))
      return relationshipTypes.networking;
    if (normalizedType.includes("fire")) return relationshipTypes.fireAlarm;
    if (normalizedType.includes("power")) return relationshipTypes.powerSystem;
    if (
      normalizedType.includes("component") ||
      normalizedType.includes("noncircular") ||
      normalizedType.includes("logical")
    )
      return relationshipTypes.component;

    return true;
  };

  const filteredParents = parentedAssets.filter(
    (p) => isStatusVisible(p.status) && isTypeVisible(p.relationType)
  );

  const filteredChildren = childedAssets.filter(
    (c) => isStatusVisible(c.status) && isTypeVisible(c.relationType)
  );

  const hasNoVisibleRelations =
    filteredParents.length === 0 && filteredChildren.length === 0;

  const childLabelFontSize = useMemo(() => {
    const count = filteredChildren.length;
    if (count <= 20) return 11;
    if (count <= 50) return 9;
    if (count <= 100) return 7;
    return 4;
  }, [filteredChildren.length]);

  const dynamicChartHeight = useMemo(() => {
    const maxNodes = Math.max(
      filteredParents.length,
      filteredChildren.length,
      1
    );

    if (maxNodes <= 5) {
      return 150;
    }
    if (maxNodes <= 15) {
      return 250;
    }
    if (maxNodes <= 30) {
      return 350;
    }
    const nodeHeight = 20;
    const calculatedHeight = maxNodes * nodeHeight;
    return Math.min(calculatedHeight, 600);
  }, [filteredParents.length, filteredChildren.length]);

  const sankeyOption = useMemo(() => {
    if (!assetRelation) {
      return {};
    }

    const onlySelectedVisible =
      filteredParents.length === 0 && filteredChildren.length === 0;

    const nodes = [
      ...filteredParents.map((parent) => ({
        name: parent.name,
        depth: 0,
        itemStyle: {
          color: getStatusColor(parent.status),
        },
        label: {
          position: "right",
          fontSize: 11,
          color: "#1f2937",
          overflow: "truncate",
          width: 120,
        },
      })),
      {
        name: centerAsset.name,
        depth: onlySelectedVisible ? 0 : 1,
        itemStyle: {
          color: getStatusColor(centerAsset.status),
          shadowBlur: 10,
          shadowColor: "rgba(0,0,0,0.2)",
        },
        label: {
          position: onlySelectedVisible ? "inside" : "bottom",
          fontWeight: "bold",
          fontSize: 12,
          color: "#1f2937",
        },
      },
      ...filteredChildren.map((child) => ({
        name: child.name,
        depth: 2,
        itemStyle: {
          color: getStatusColor(child.status),
        },
        label: {
          position: "right",
          fontSize: childLabelFontSize,
          color: "#1f2937",
          overflow: "truncate",
          width: 120,
        },
      })),
    ];

    const links = [
      ...filteredParents.map((parent) => ({
        source: parent.name,
        target: centerAsset.name,
        value: 1,
        lineStyle: {
          color: getRelationshipColor(parent.relationType),
          curveness: 0.5,
          opacity: 0.6,
        },
      })),
      ...filteredChildren.map((child) => ({
        source: centerAsset.name,
        target: child.name,
        value: 1,
        lineStyle: {
          color: getRelationshipColor(child.relationType),
          curveness: 0.5,
          opacity: 0.6,
        },
      })),
    ];

    return {
      animation: true,
      animationDuration: 800,
      animationEasing: "cubicInOut",
      backgroundColor: "transparent",
      tooltip: {
        trigger: "item",
        backgroundColor: "rgba(255,255,255,0.95)",
        borderColor: "#e5e7eb",
        borderWidth: 1,
        padding: 12,
        textStyle: {
          color: "#1f2937",
          fontSize: 13,
        },
        formatter: function (params: any) {
          if (params.dataType === "node") {
            const asset =
              [...parentedAssets, ...childedAssets].find(
                (a) => a.name === params.name
              ) ||
              (params.name === centerAsset.name
                ? { status: centerAsset.status, relationType: "Center" }
                : null);

            if (asset) {
              const statusColor = getStatusColor(
                asset.status || centerAsset.status
              );
              return `
                <div style="font-weight: 600; margin-bottom: 6px;">${
                  params.name
                }</div>
                <div>${t("status", {
                  ns: ["liveView"],
                })}: <span style="color: ${statusColor}">${
                asset.status || centerAsset.status
              }</span></div>
              `;
            }
          }
          if (params.dataType === "edge") {
            const sourceAsset = [...parentedAssets, ...childedAssets].find(
              (a) => a.name === params.data.source
            );
            const targetAsset = [...parentedAssets, ...childedAssets].find(
              (a) => a.name === params.data.target
            );
            const relationType =
              sourceAsset?.relationType ||
              targetAsset?.relationType ||
              "Unknown";

            return `
              <div style="font-weight: 600; margin-bottom: 6px;">Connection</div>
              <div>${params.data.source} → ${params.data.target}</div>
              <div>Type: ${relationType}</div>
            `;
          }
          return params.name;
        },
      },
      series: [
        {
          type: "sankey",
          layout: "none",
          data: nodes,
          links: links,
          emphasis: {
            focus: "adjacency",
            lineStyle: {
              opacity: 1,
            },
          },
          lineStyle: {
            curveness: 0.5,
            opacity: 0.2,
            color: "source",
          },
          nodeWidth: 10,
          nodeGap: 8,
          layoutIterations: 32,
          draggable: false,
          top: 10,
          bottom: 20,
          label: {
            fontSize: 9,
          },
          orient: "horizontal",
        },
      ],
    };
  }, [
    assetRelation,
    filteredParents,
    filteredChildren,
    centerAsset,
    childLabelFontSize,
    t,
  ]);

  const onChartClick = (params: any) => {
    if (params.dataType === "node" && params.name !== centerAsset.name) {
      const clickedAsset = [...parentedAssets, ...childedAssets].find(
        (a) => a.name === params.name
      );
      const siteNameFromState = defaultSite?.defaultSite;

      if (clickedAsset && siteNameFromState) {
        redirectToAssetLiveView(clickedAsset.id, siteNameFromState);
      } else {
        console.warn(
          "Navigation skipped: Missing clicked asset or default site data."
        );
      }
    }
  };

  if (loading) {
    return (
      <Card className="sankey-card">
        <Box className="sankey-loading-container">
          <Typography color="text.secondary">
            {t("loadingAssetRelationships", { ns: ["liveView"] }) ||
              "Loading asset relationships..."}
          </Typography>
        </Box>
      </Card>
    );
  }

  if (error || !assetRelation) {
    return (
      <Card className="sankey-card">
        <Typography color="error" variant="body1">
          {error || "Failed to load asset data"}
        </Typography>
      </Card>
    );
  }

  const hasNoRelations =
    parentedAssets.length === 0 && childedAssets.length === 0;

  if (hasNoRelations) {
    return (
      <Card className="sankey-card">
        {/* Header */}
        <Box className="sankey-header">
          <Activity style={{ width: 20, height: 20, color: "#9333ea" }} />
          <Typography variant="h6" fontWeight={600}>
            {t("assetRelationshipView", { ns: ["liveView"] })}
          </Typography>
          <Chip
            label={t("liveData", { ns: ["liveView"] })}
            size="small"
            className="live-data-chip"
          />
        </Box>

        {/* No Data Display */}
        <Box className="sankey-no-data-container">
          <img
            src={"/image/generic/no-data.svg"}
            alt="No Data"
            style={{ width: "120px" }}
          />
          <Typography color="text.secondary" className="sankey-no-data-text">
            {t("noAssetRelationsFound", { ns: ["liveView"] })}{" "}
            {centerAsset.name}
          </Typography>
        </Box>
      </Card>
    );
  }

  return (
    <Card className="sankey-card">
      {/* Header */}
      <Box className="sankey-header">
        <Activity style={{ width: 20, height: 20, color: "#9333ea" }} />
        <Typography variant="h6" fontWeight={600}>
          {t("assetRelationshipView", { ns: ["liveView"] })}
        </Typography>
        <Chip
          label={t("liveData", { ns: ["liveView"] })}
          size="small"
          sx={{
            ml: 1,
            backgroundColor: "#dcfce7",
            color: "#166534",
            fontSize: "11px",
            height: "24px",
            fontWeight: 500,
          }}
        />
      </Box>

      {/* Sankey Chart with Side Legend */}
      <Box className="sankey-content">
        <Box className="legend-container">
          {/* OK Status */}
          <MuiTooltip
            title={t("statusOkTooltip", { ns: ["liveView"] })}
            placement="right"
            arrow
          >
            <Box
              className="legend-item"
              onClick={() =>
                setVisibleStatuses((prev) => ({ ...prev, Ok: !prev.Ok }))
              }
            >
              <Box
                className="color-box"
                style={{
                  backgroundColor: getStatusColor("Ok"),
                  opacity: visibleStatuses.Ok ? 1 : 0.3,
                }}
              />

              <Typography
                variant="caption"
                className="legend-text"
                style={{
                  fontWeight: 500,
                  opacity: visibleStatuses.Ok ? 1 : 0.5,
                }}
              >
                {t("ok", { ns: ["liveView"] })}
              </Typography>
            </Box>
          </MuiTooltip>

          {/* Fail Status */}
          <MuiTooltip
            title={t("statusFailTooltip", { ns: ["liveView"] })}
            placement="right"
            arrow
          >
            <Box
              className="legend-item"
              onClick={() =>
                setVisibleStatuses((prev) => ({
                  ...prev,
                  Fail: !prev.Fail,
                }))
              }
            >
              <Box
                className="color-box"
                style={{
                  backgroundColor: getStatusColor("Fail"),
                  opacity: visibleStatuses.Fail ? 1 : 0.3,
                }}
              />
              <Typography
                variant="caption"
                className="legend-text"
                style={{
                  opacity: visibleStatuses.Fail ? 1 : 0.5,
                  whiteSpace: "nowrap",
                }}
              >
                {t("fail", { ns: ["liveView"] })}
              </Typography>
            </Box>
          </MuiTooltip>

          {/* Concern Status */}
          <MuiTooltip
            title={t("statusConcernTooltip", { ns: ["liveView"] })}
            placement="right"
            arrow
          >
            <Box
              className="legend-item"
              onClick={() =>
                setVisibleStatuses((prev) => ({
                  ...prev,
                  Concern: !prev.Concern,
                }))
              }
            >
              <Box
                className="color-box"
                style={{
                  backgroundColor: getStatusColor("Concern"),
                  opacity: visibleStatuses.Concern ? 1 : 0.3,
                }}
              />
              <Typography
                variant="caption"
                className="legend-text"
                style={{
                  opacity: visibleStatuses.Concern ? 1 : 0.5,
                  whiteSpace: "nowrap",
                }}
              >
                {t("concern", { ns: ["liveView"] })}
              </Typography>
            </Box>
          </MuiTooltip>

          {/* Unknown / Not Mapped Status */}
          <MuiTooltip
            title={t("statusUnknownTooltip", { ns: ["liveView"] })}
            placement="right"
            arrow
          >
            <Box
              className="legend-item"
              onClick={() =>
                setVisibleStatuses((prev) => ({
                  ...prev,
                  unknown: !prev.unknown,
                }))
              }
            >
              <Box
                className="color-box"
                style={{
                  backgroundColor: getStatusColor("unknown"),
                  opacity: visibleStatuses.unknown ? 1 : 0.3,
                }}
              />
              <Typography
                variant="caption"
                className="legend-text"
                style={{
                  opacity: visibleStatuses.unknown ? 1 : 0.5,
                  whiteSpace: "nowrap",
                }}
              >
                {t("notMapped", { ns: ["liveView"] })}
              </Typography>
            </Box>
          </MuiTooltip>
        </Box>

        {/* Sankey Chart */}
        {hasNoVisibleRelations ? (
          <Box className="sankey-empty-state">
            <img
              src={"/image/generic/no-data.svg"}
              alt="No Data"
              style={{ width: "100px" }}
            />
            <Typography color="text.secondary" className="sankey-empty-text">
              {t("noVisibleRelationships", { ns: ["liveView"] })}
            </Typography>
          </Box>
        ) : (
          <Box
            className="sankey-chart-wrapper"
            style={{ height: `${dynamicChartHeight}px` }}
          >
            <ReactECharts
              option={sankeyOption}
              style={{ height: "100%", width: "100%" }}
              opts={{ renderer: "canvas" }}
              onEvents={{ click: onChartClick }}
            />
          </Box>
        )}
      </Box>

      <Box className="relationship-legend-container">
        {/* Electrical */}
        {availableTypes.electrical && (
          <Box
            className="relationship-legend-item"
            onClick={() =>
              setVisibleTypes((prev) => ({
                ...prev,
                electrical: !prev.electrical,
              }))
            }
          >
            <Box
              className="color-box"
              style={{
                backgroundColor: getRelationshipColor("electrical"),
                opacity: relationshipTypes.electrical ? 1 : 0.3,
              }}
            />
            <Typography
              variant="caption"
              fontWeight={500}
              sx={{ opacity: relationshipTypes.electrical ? 1 : 0.5 }}
            >
              {t("electrical", { ns: ["liveView"] })}
            </Typography>
          </Box>
        )}

        {/* Location */}
        {availableTypes.location && (
          <Box
            className="relationship-legend-item"
            onClick={() =>
              setVisibleTypes((prev) => ({ ...prev, location: !prev.location }))
            }
          >
            <Box
              className="color-box"
              style={{
                backgroundColor: getRelationshipColor("locations"),
                opacity: relationshipTypes.location ? 1 : 0.3,
              }}
            />
            <Typography
              variant="caption"
              fontWeight={500}
              sx={{ opacity: relationshipTypes.location ? 1 : 0.5 }}
            >
              {t("location", { ns: ["liveView"] })}
            </Typography>
          </Box>
        )}

        {/* Mechanical */}
        {availableTypes.mechanical && (
          <Box
            className="relationship-legend-item"
            onClick={() =>
              setVisibleTypes((prev) => ({
                ...prev,
                mechanical: !prev.mechanical,
              }))
            }
          >
            <Box
              className="color-box"
              style={{
                backgroundColor: getRelationshipColor("mechanical"),
                opacity: relationshipTypes.mechanical ? 1 : 0.3,
              }}
            />
            <Typography
              variant="caption"
              fontWeight={500}
              sx={{ opacity: relationshipTypes.mechanical ? 1 : 0.5 }}
            >
              {t("mechanical", { ns: ["liveView"] })}
            </Typography>
          </Box>
        )}

        {/* Networking */}
        {availableTypes.networking && (
          <Box
            className="relationship-legend-item"
            onClick={() =>
              setVisibleTypes((prev) => ({
                ...prev,
                networking: !prev.networking,
              }))
            }
          >
            <Box
              className="color-box"
              style={{
                backgroundColor: getRelationshipColor("networking"),
                opacity: relationshipTypes.networking ? 1 : 0.3,
              }}
            />
            <Typography
              variant="caption"
              fontWeight={500}
              sx={{ opacity: relationshipTypes.networking ? 1 : 0.5 }}
            >
              {t("networking", { ns: ["liveView"] })}
            </Typography>
          </Box>
        )}

        {/* Fire Alarm */}
        {availableTypes.fireAlarm && (
          <Box
            className="relationship-legend-item"
            onClick={() =>
              setVisibleTypes((prev) => ({
                ...prev,
                fireAlarm: !prev.fireAlarm,
              }))
            }
          >
            <Box
              className="color-box"
              style={{
                backgroundColor: getRelationshipColor("firealarm"),
                opacity: relationshipTypes.fireAlarm ? 1 : 0.3,
              }}
            />
            <Typography
              variant="caption"
              fontWeight={500}
              sx={{ opacity: relationshipTypes.fireAlarm ? 1 : 0.5 }}
            >
              {t("fireAlarm", { ns: ["liveView"] })}
            </Typography>
          </Box>
        )}

        {/* Power System */}
        {availableTypes.powerSystem && (
          <Box
            className="relationship-legend-item"
            onClick={() =>
              setVisibleTypes((prev) => ({
                ...prev,
                powerSystem: !prev.powerSystem,
              }))
            }
          >
            <Box
              className="color-box"
              style={{
                backgroundColor: getRelationshipColor("powersystem"),
                opacity: relationshipTypes.powerSystem ? 1 : 0.3,
              }}
            />
            <Typography
              variant="caption"
              fontWeight={500}
              sx={{ opacity: relationshipTypes.powerSystem ? 1 : 0.5 }}
            >
              {t("powerSystem", { ns: ["liveView"] })}
            </Typography>
          </Box>
        )}

        {/*Noncircular & Logical*/}
        {availableTypes.component && (
          <Box
            className="relationship-legend-item"
            onClick={() =>
              setVisibleTypes((prev) => ({
                ...prev,
                component: !prev.component,
              }))
            }
          >
            <Box
              className="color-box"
              style={{
                backgroundColor: getRelationshipColor("component"),
                opacity: relationshipTypes.component ? 1 : 0.3,
              }}
            />
            <Typography
              variant="caption"
              fontWeight={500}
              sx={{ opacity: relationshipTypes.component ? 1 : 0.5 }}
            >
              {t("component", { ns: ["liveView"] })}
            </Typography>
          </Box>
        )}
      </Box>
    </Card>
  );
};

export default AssetLiveViewAssetRelations;
