import React from "react";
import { Responsive, WidthProvider } from "react-grid-layout";
import { Card, CardContent, CardHeader } from "@mui/material";
import { palette } from "../../../../theme/palette";
import { useTranslation } from "react-i18next";
import { useMediaQuery } from "@mui/material";
import LazyWidgetWrapper from "./LazyWidgetWrapper";

const ResponsiveReactGridLayout = WidthProvider(Responsive);

const HomeLayout: React.FC<any> = ({
  className = "layout",
  rowHeight = 30,
  onLayoutChange = () => {},
  cols = { lg: 12, md: 8, sm: 6, xs: 4, xxs: 2 },
  ...props
}) => {
  const colors = palette();
  const { t } = useTranslation(["common", "widgets"]);
  const isMobile = useMediaQuery("(max-width:600px)");

  const generateDOM = () => {
    return props.layouts.lg.map((l: any) => {
      const layoutItem = props.layoutData.find((item: any) => item.i === l.i);
      if (!layoutItem) return null;
      let widget = props.widgetsList?.find(
        (item: any) => item.id.toString() === l.i
      );
      const Component =
        props?.componentMapping[widget?.name.replace(/\s+/g, "")];
      return (
        <Card
          key={l.i}
          id={l.i}
          className="widget-card"
          sx={{
            overflow: "visible",
            display: "flex",
            flexDirection: "column",
            borderRadius: 2,
            boxShadow: 3,
            height: "100%",
          }}
        >
          <CardHeader
            sx={{
              background: colors.common.orange,
              color: colors.common.white,
              borderTopLeftRadius: 10,
              borderTopRightRadius: 10,
            }}
            className="widget-header"
            title={t(widget?.title, { ns: ["widgets"] })}
          />
          <CardContent
            sx={{ flexGrow: 1, padding: "15px 10px", height: "100%" }}
          >
            {Component ? (
              <LazyWidgetWrapper
                widgetName={widget?.title || widget?.name}
                rootMargin="100px"
                threshold={0.1}
              >
                <Component />
              </LazyWidgetWrapper>
            ) : (
              <span>{t("Loading...", { ns: ["widgets"] })}</span>
            )}
          </CardContent>
        </Card>
      );
    });
  };

  return (
    <div>
      <ResponsiveReactGridLayout
        {...props}
        layouts={props.layouts}
        measureBeforeMount={false}
        useCSSTransforms={true}
        compactType="vertical"
        preventCollision={false}
        draggableHandle=".draggable-header"
        margin={isMobile ? [10, 25] : [25, 25]}
        rowHeight={30} // Use the original row height
        cols={{
          lg: 12,
          md: 12,
          sm: 2,
          xs: 1,
          xxs: 1,
        }}
      >
        {generateDOM()}
      </ResponsiveReactGridLayout>
    </div>
  );
};

export default HomeLayout;
