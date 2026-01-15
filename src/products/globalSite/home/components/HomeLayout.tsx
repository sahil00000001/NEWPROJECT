import React from "react";
import { Responsive, WidthProvider } from "react-grid-layout";
import { Card } from "@mui/material";
// import { palette } from "../../../../theme/palette";
import HomeLayoutHandler from "../handlers/HomeLayoutHandler";

import { useMediaQuery } from "@mui/material";

const ResponsiveReactGridLayout = WidthProvider(Responsive);

const HomeLayout: React.FC<any> = (props) => {
  // const colors = palette();
  const {
    layoutData,
    compactType,
    mounted,
    layouts,
    onLayoutChanges,
  } = HomeLayoutHandler(props);
  const isMobile = useMediaQuery("(max-width:600px)");
  const generateDOM = () => {
    return layouts.lg.map((l) => {
      const layoutItem = layoutData.find((item) => item.id.toString() === l.i);
      if (!layoutItem) return null;

      return (
        <Card key={l.i} className="widget-card" sx={{ overflow: "visible" }}>
          {/* {layoutItem.name !== "MapWidget" && (
            <CardHeader
              sx={{
                background: colors.common.orange,
                color: colors.common.white,
                borderTopLeftRadius: 10,
                borderTopRightRadius: 10,
              }}
              className="widget-header"
              title={layoutItem.title}
            />
          )} */}

          {/* <CardContent
            sx={
              layoutItem.name === "MapWidget"
                ? { "&.MuiCardContent-root": { padding: "10px !important" } }
                : undefined
            }
          >
            {Component ? (
              <Component />
            ) : (
              <span>{t("componentNotFound", { ns: ["widgets"] })}</span>
            )}
          </CardContent> */}
        </Card>
      );
    });
  };

  return (
    <div>
      <ResponsiveReactGridLayout
        {...props}
        layouts={layouts}
        onLayoutChange={onLayoutChanges}
        measureBeforeMount={false}
        useCSSTransforms={mounted}
        compactType={compactType}
        preventCollision={!compactType}
        draggableHandle=".draggable-header"
        margin={isMobile ? [10, 25] : [1, 18]}
        cols={{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }}
        rowHeight={isMobile ? 24 : 30}
      >
        {generateDOM()}
      </ResponsiveReactGridLayout>
    </div>
  );
};

HomeLayout.defaultProps = {
  className: "layout",
  rowHeight: 30,
  onLayoutChange: () => {},
  cols: { lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 },
};

export default HomeLayout;
