import { useEffect, useRef, useState } from "react";
import { Layout, Layouts } from "react-grid-layout";
// import { useTranslation } from "react-i18next";
import RecentIncident from "../components/widgets/RecentIncident";
import MapWidget from "../components/widgets/mapWidget/MapWidget";
import MaintenanceCompliance from "../components/widgets/MaintenanceCompliance";

// Define static layout configuration for Map and Incident Performance
const staticLayoutConfig = [
  {
    id: 1,
    name: "MapWidget",
    title: "Site Comparison",
    x: 0,
    y: 1,
    w: 12,
    h: 8,
    isStatic: false,
  },
  {
    id: 2,
    name: "RecentIncident",
    title: "Incident Performance",
    x: 0,
    y: 9,
    w: 5.9,
    h: 9,
    isStatic: false,
  },
  {
    id: 3,
    name: "MaintenanceCompliance",
    title: "Maintenance Compliance",
    x: 6,
    y: 9,
    w: 6,
    h: 9,
    isStatic: false,
  },
];

const HomeLayoutHandler = (props: {
  onLayoutChange?: (layout: Layout[], layouts: Layouts) => void;
}) => {
  const [layoutData, setLayoutData] = useState<any[]>([]);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedCardId, setSelectedCardId] = useState(null);
  const [pinnedItems, setPinnedItems] = useState<
    Record<string | number, boolean>
  >({});
  const [mounted, setMounted] = useState(false);
  const [compactType, _setCompactType] = useState<
    "vertical" | "horizontal" | null
  >("vertical");
  const [layouts, setLayouts] = useState<Layouts>({ lg: [] });
  const elementRef = useRef<HTMLDivElement | null>(null);
  const [heightInVH, setHeightInVH] = useState<number>(0);

  useEffect(() => {
    setLayoutData(staticLayoutConfig);
  }, []);

  const handleMenuOpen = (event: any, cardId: any) => {
    setAnchorEl(event.currentTarget);
    setSelectedCardId(cardId);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedCardId(null);
  };

  const handleLayout = (id: any) => {
    const updatedLayout = layoutData.map((item) =>
      item.id === id ? { ...item, isStatic: !item.isStatic } : item
    );
    setLayoutData(updatedLayout);
    setPinnedItems((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const componentMapping: { [key: string]: React.FC } = {
    RecentIncident: RecentIncident,
    MapWidget: MapWidget,
    MaintenanceCompliance: MaintenanceCompliance,
  };

  const generateLayout = (): Layout[] => {
    return layoutData.map(({ id, x, y, w, h, name }) => ({
      i: id.toString(),
      x,
      y,
      w,
      h,
      static: true,
      name,
    }));
  };

  const onLayoutChanges = (layout: Layout[], layouts: Layouts) => {
    if (props.onLayoutChange) {
      props.onLayoutChange(layout, layouts);
    }
  };

  useEffect(() => {
    const newLayout = generateLayout();
    setLayouts({ lg: newLayout });
    setMounted(true);
  }, [layoutData]);

  useEffect(() => {
    const updateHeight = () => {
      if (elementRef.current) {
        const elementHeight = elementRef.current.offsetHeight;
        const viewportHeight = window.innerHeight;
        const heightInVH = (elementHeight / viewportHeight) * 100;
        setHeightInVH(heightInVH);
      }
    };
    updateHeight();
    window.addEventListener("resize", updateHeight);
    return () => {
      window.removeEventListener("resize", updateHeight);
    };
  }, []);

  return {
    layoutData,
    anchorEl,
    compactType,
    mounted,
    selectedCardId,
    componentMapping,
    pinnedItems,
    layouts,
    heightInVH,
    elementRef,
    setMounted,
    handleMenuOpen,
    handleMenuClose,
    handleLayout,
    onLayoutChanges,
  };
};

export default HomeLayoutHandler;
