import { useState, useRef, useEffect, useMemo } from "react";
import {
  ColDef,
  DEFAULT_COL_WIDTH,
  MIN_COL_WIDTH,
  TOOGLE,
} from "../constants/CollapsibleTableConstants";
import { useExecuteWithCooldown } from "./ExecuteWithCooldown";
("./ExecuteWithCooldown");

const COLLDOWN_TIME_FOR_MOUSE_MOVE = 20; //in millisecs which equates to almost 60fps
// const TOTAL_COLUMN_WIDTH = "TotalColumnsWidth";

const useColumnResizing = (columns: ColDef[], showColumns: any) => {
  const visibleColumns = useMemo(
    () =>
      columns.filter((col) => showColumns?.[col.field] || col.field === TOOGLE),
    [columns, showColumns]
  );
  const [columnWidths, setColumnWidths] = useState<Map<string, number>>(
    extractColumnWidths(visibleColumns)
  );
  const [isResizing, setIsResizing] = useState<boolean>(false);
  const mouseDragStartFrom = useRef<number>(0);
  const columnBeingResized = useRef<any>(null);
  const executeWithCooldown = useExecuteWithCooldown();

  const handleMouseMove = (e: any) => {
    if (!isResizing || !columnBeingResized.current) return;

    const mouseMovedBy = e.clientX - mouseDragStartFrom.current;
    const newWidth = Math.max(
      MIN_COL_WIDTH,
      mouseMovedBy + columnBeingResized.current.initialWidth
    );
    setColumnWidths((prevMap) => {
      const newMap = new Map(prevMap);
      newMap.set(columnBeingResized.current!.field, newWidth);

      return newMap;
    });
  };

  const handleMouseUp = () => {
    setIsResizing(false);
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
  };

  const handleMouseDown = (e: any, columnField: string) => {
    setIsResizing(true);
    mouseDragStartFrom.current = e.clientX;
    columnBeingResized.current = {
      field: columnField,
      initialWidth: columnWidths.get(columnField),
    };
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    e.preventDefault();
  };

  const handleMouseMoveWithCooldown = (e: any) => {
    executeWithCooldown(handleMouseMove, COLLDOWN_TIME_FOR_MOUSE_MOVE, e);
  };

  useEffect(() => {
    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMoveWithCooldown);
      document.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMoveWithCooldown);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [handleMouseDown]);

  useEffect(() => {
    setColumnWidths(extractColumnWidths(visibleColumns));
  }, [showColumns]);

  return { columnWidths, handleMouseDown };
};

function extractColumnWidths(columns: ColDef[]) {
  const widthsMaped = new Map<string, number>();
  let totalWidth = 0;
  columns.forEach((col) => {
    const width = col.width ?? DEFAULT_COL_WIDTH;
    widthsMaped.set(col.field, width);
    totalWidth += width;
  });
  widthsMaped.delete(columns[columns.length - 1]?.field);
  return widthsMaped;
}

export default useColumnResizing;
