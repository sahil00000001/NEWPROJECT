import React from "react";
import ReactECharts from "echarts-for-react";
import * as echarts from "echarts/core";
import { TooltipComponent, LegendComponent } from "echarts/components";
import { TreeChart } from "echarts/charts";
import { CanvasRenderer } from "echarts/renderers";
import { Box, Typography, Paper } from "@mui/material";

// Register the required components
echarts.use([TooltipComponent, LegendComponent, TreeChart, CanvasRenderer]);

// Types
interface StepperConfig {
  title: string;
  type: "linear" | "tree";
  items?: string[];
  treeData?: any;
}

interface DualStepperProps {
  stepperConfigs: StepperConfig[];
}

// Linear stepper
const LinearStepper: React.FC<{ title: string; items: string[] }> = ({
  title,
  items,
}) => (
  <Box mb={3}>
    <Typography
      variant="h6"
      sx={{ color: "text.primary", fontWeight: 500, mb: 1 }}
    >
      {title}
    </Typography>

    <Paper
      elevation={0}
      sx={{
        backgroundColor: "#e8e8e8",
        p: 2,
        borderRadius: 1,
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          minHeight: 40,
          width: "100%",
          py: 2,
          overflowY: "hidden",
          overflowX: "auto",
        }}
      >
        {items.map((label, index) => (
          <Box
            key={`${label}-${index}`}
            sx={{
              display: "flex",
              alignItems: "center",
              position: "relative",
              zIndex: 2,
            }}
          >
            {/* Step Label */}
            <Typography
              variant="body2"
              sx={{
                color: "text.primary",
                fontWeight: 400,
                mr: 1,
                ml: 1,
                whiteSpace: "nowrap",
              }}
            >
              {label}
            </Typography>

            {/* Step Circle */}
            {title === "Electrical" && index < items.length - 1 && (
              <Box
                sx={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  bgcolor: "#4caf50",
                  position: "relative",
                  ml: 0,
                  zIndex: 3,
                }}
              />
            )}
            {title === "Mechanical" && index < items.length - 1 && (
              <Box
                sx={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  bgcolor: "#4caf50",
                  position: "relative",
                  ml: 0,
                  zIndex: 3,
                }}
              />
            )}

            {/* Connector + Next Circle */}
            {index < items.length - 1 && (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                }}
              >
                {/* Connector Line */}
                <Box
                  sx={{
                    width: 40,
                    height: 2,
                    bgcolor: "grey.500",
                  }}
                />

                {/* Circle at end of connector */}
                {title === "Location" && (
                  <Box
                    sx={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      bgcolor: "#4caf50",
                      mr: 0,
                      zIndex: 3,
                    }}
                  />
                )}
              </Box>
            )}
          </Box>
        ))}
      </Box>
    </Paper>
  </Box>
);

// Tree stepper
const TreeStepper: React.FC<{ title: string; treeData: any }> = ({
  title,
  treeData,
}) => {
  const option = {
    tooltip: { trigger: "item", triggerOn: "mousemove", show: false },
    series: [
      {
        type: "tree",
        data: [treeData],
        top: "2%",
        left: "30%",
        bottom: "2%",
        right: "30%",
        symbolSize: 8,
        symbol: "circle",
        itemStyle: { color: "#4caf50", borderColor: "#4caf50" },
        label: {
          color: "#000",
          position: "left",
          verticalAlign: "middle",
          align: "right",
        },
        leaves: {
          label: { position: "right", verticalAlign: "middle", align: "left" },
        },
        expandAndCollapse: true,
        emphasis: { focus: "" },
        animationDuration: 550,
        animationDurationUpdate: 750,
      },
    ],
  };

  return (
    <Box mb={3}>
      <Typography
        variant="h6"
        sx={{ color: "text.primary", fontWeight: 500, mb: 1 }}
      >
        {title}
      </Typography>
      <Paper
        elevation={0}
        sx={{ backgroundColor: "#e8e8e8", p: 2, borderRadius: 1 }}
      >
        <ReactECharts option={option} notMerge lazyUpdate />
      </Paper>
    </Box>
  );
};

// Main wrapper - now accepts props
const DualStepper: React.FC<DualStepperProps> = ({ stepperConfigs }) => {
  return (
    <Box>
      {stepperConfigs.map((config, idx) => {
        const hasTreeChildren =
          config.type === "tree" &&
          config.treeData?.children?.[0]?.children &&
          config.treeData.children[0].children.length > 0;

        return config.type === "linear" && (config.items?.length ?? 0) > 0 ? (
          <LinearStepper
            key={idx}
            title={config.title}
            items={config.items ?? []}
          />
        ) : hasTreeChildren ? (
          <TreeStepper
            key={idx}
            title={config.title}
            treeData={config.treeData}
          />
        ) : null;
      })}
    </Box>
  );
};

export default DualStepper;
