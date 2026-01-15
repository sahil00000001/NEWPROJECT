import { Box, Typography } from "@mui/material";
import React, { useState, useRef, useEffect } from "react";
import ReactDOM from "react-dom";
import FilterAltIcon from "@mui/icons-material/FilterAlt";
import { palette } from "../../../theme/palette";
import { useTranslation } from "react-i18next";
import Button from "../../../components/formComponents/Button";

// Type definitions
type FilterCondition =
  | ""
  | "Is equal to"
  | "Is not equal to"
  | "Contains"
  | "Does not contain"
  | "Statutory"
  | "Non-Statutory"
  | "Critical"
  | "Non-Critical"
  | "All";

interface FilterState {
  condition: FilterCondition;
  value: string;
}

interface ButtonStyle extends React.CSSProperties {
  backgroundColor: string;
  border: string;
  padding: string;
  fontSize: string;
  cursor: string;
  display: string;
  alignItems: string;
  gap: string;
  borderRadius: string;
  transition: string;
}

type FilterDialogProps = {
  position: { x: number; y: number };
  isVisible?: boolean;
  setIsVisible: any;
  columnName: string;
  defaultFilterValue: any;
  setFilterValues: any;
  onFilter?: any;
  onClear?: any;
};

// Wrapper component to manage menu state
const MenuManager: React.FC<any> = ({
  filters,
  setFilters,
}: {
  filters: any;
  setFilters: any;
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [columnName, setColumnName] = useState("");

  const handleDocumentClick = (event: MouseEvent) => {
    const clickedMenu = (event.target as Element).closest(".menu-for-col");
    setColumnName(clickedMenu?.getAttribute("data-column-name") ?? "");

    if (!clickedMenu) {
      setIsVisible(false);
    } else if (!isVisible) {
      const optionsIcon = clickedMenu.querySelector("svg");
      const rect = optionsIcon
        ? optionsIcon.getBoundingClientRect()
        : clickedMenu.getBoundingClientRect();
      setPosition({ x: rect.left, y: rect.bottom });
      setIsVisible(true);
    }
  };

  useEffect(() => {
    document.addEventListener("click", handleDocumentClick);
    return () => {
      document.removeEventListener("click", handleDocumentClick);
    };
  }, []);

  return (
    <FilterDialog
      position={position}
      isVisible={isVisible}
      setIsVisible={setIsVisible}
      columnName={columnName}
      defaultFilterValue={filters}
      setFilterValues={setFilters}
      onFilter={(newfilter: any) => {
        setFilters({ ...filters, ...newfilter });
        setIsVisible(false);
      }}
      onClear={(newfilter: any) => {
        setFilters({ ...filters, ...newfilter });
        setIsVisible(false);
      }}
    />
  );
};

const stringOptions: FilterCondition[] = [
  "Is equal to",
  "Is not equal to",
  "Contains",
  "Does not contain",
];

const statutoryOptions: FilterCondition[] = [
  "All",
  "Statutory",
  "Non-Statutory",
];

const businessCriticalOptions: FilterCondition[] = [
  "All",
  "Critical",
  "Non-Critical",
];

const hideValueFieldFor = ["statutory", "business_critical"];

const FilterDialog: React.FC<FilterDialogProps> = ({
  position,
  isVisible = true,
  setIsVisible,
  columnName,
  defaultFilterValue,
  onFilter,
  onClear,
}) => {
  if (!isVisible) return null;

  const colors = palette();
  const { t } = useTranslation(["common"]);

  const [isOpen, setIsOpen] = useState<boolean>(false);

  const [filters, setFilters] = useState<FilterState>(
    defaultFilterValue[columnName] ?? {
      condition: "",
      value: "",
    }
  );

  const isDirty = defaultFilterValue[columnName]?.value !== filters.value;
  const isValid =
    (hideValueFieldFor.includes(columnName) || filters?.value) &&
    filters?.condition
      ? true
      : false;

  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const conditionOptions: FilterCondition[] = (() => {
    switch (columnName) {
      case "statutory":
        return statutoryOptions;
      case "business_critical":
        return businessCriticalOptions;
      default:
        return stringOptions;
    }
  })();

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent): void => {
      const target = event.target as Node;

      if (triggerRef.current && !triggerRef.current.contains(target)) {
        if (menuRef.current && !menuRef.current.contains(target)) {
          setIsOpen(false);
          setIsVisible(false);
        } else if (!menuRef.current) {
          setIsVisible(false);
        }
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const toggleMenu = (e: React.MouseEvent<HTMLButtonElement>): void => {
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  const handleInputChange = (field: keyof FilterState, value: string): void => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleFilter = (): void => {
    if (onFilter) {
      if (hideValueFieldFor.includes(columnName)) {
        filters.value = filters.condition;
      }
      onFilter({ [columnName]: filters });
    }
    setIsOpen(false);
  };

  const handleClear = (): void => {
    const clearedFilters: FilterState = {
      condition: "",
      value: "",
    };
    setFilters(clearedFilters);
    if (onClear) {
      onClear({ [columnName]: clearedFilters });
    }
  };

  const triggerButtonStyle: ButtonStyle = {
    backgroundColor: isOpen ? "#e3f2fd" : "#fff",
    border: `1px solid ${isOpen ? "#2196f3" : "#ddd"}`,
    padding: "8px 16px",
    fontSize: "14px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "6px",
    borderRadius: "4px",
    transition: "background-color 0.2s",
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "8px 12px",
    border: "1px solid #ddd",
    borderRadius: "4px",
    fontSize: "13px",
    backgroundColor: "white",
    boxSizing: "border-box",
  };

  const selectStyle: React.CSSProperties = {
    width: "100%",
    padding: "8px 12px",
    border: "1px solid #ddd",
    borderRadius: "4px",
    fontSize: "13px",
    backgroundColor: "white",
    cursor: "pointer",
    marginBottom: "8px",
  };

  const dialog = (
    <div
      style={{
        position: "absolute",
        left: position?.x || 100,
        top: position?.y || 100,
        zIndex: 1,
        boxShadow: "rgba(0, 0, 0, 0.15) 0px 4px 12px",
        borderRadius: "4px",
      }}
    >
      <button
        ref={triggerRef}
        onClick={toggleMenu}
        style={triggerButtonStyle}
        onMouseEnter={(e: React.MouseEvent<HTMLButtonElement>) => {
          if (!isOpen) {
            (e.target as HTMLButtonElement).style.backgroundColor = "#f8f9fa";
          }
        }}
        onMouseLeave={(e: React.MouseEvent<HTMLButtonElement>) => {
          if (!isOpen) {
            (e.target as HTMLButtonElement).style.backgroundColor = "#fff";
          }
        }}
      >
        <span id="filter-option-btn"> {t("filter", { ns: ["common"] })}</span>
        <span
          style={{
            fontSize: "12px",
            color: "#666",
            transform: isOpen ? "rotate(0deg)" : "rotate(-90deg)",
            transition: "transform 0.1s",
          }}
        >
          ▼
        </span>
      </button>

      {isOpen && (
        <div
          ref={menuRef}
          style={{
            position: "absolute",
            top: "100%",
            left: 0,
            backgroundColor: "white",
            border: "1px solid #ddd",
            borderRadius: "4px",
            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
            zIndex: 1000,
            minWidth: "280px",
            padding: "16px",
            marginTop: "4px",
          }}
          onClick={(e: React.MouseEvent<HTMLDivElement>) => e.stopPropagation()}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <FilterAltIcon
              sx={{ color: colors.common.orange, fontSize: "20px" }}
            />
            <Typography sx={{ fontWeight: "bold" }}>
              {t("filter", { ns: ["common"] })}
            </Typography>
          </Box>
          <div
            style={{
              fontSize: "13px",
              color: "#333",
              marginBottom: "16px",
            }}
          >
            {t("showItemsWithValueThat", { ns: ["planner"] })}:
          </div>

          <div style={{ marginBottom: "16px" }}>
            <select
              value={filters.condition}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                handleInputChange(
                  "condition",
                  e.target.value as FilterCondition
                )
              }
              style={selectStyle}
            >
              <option value="" disabled selected>
                {t("selectCondition", { ns: ["planner"] })}
              </option>
              {conditionOptions.map((option: FilterCondition) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            {!hideValueFieldFor.includes(columnName) && (
              <input
                type="text"
                value={filters.value}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  handleInputChange("value", e.target.value)
                }
                placeholder={t("enterValue", { ns: ["planner"] })}
                style={inputStyle}
              />
            )}
          </div>

          <Box
            sx={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 2,
            }}
          >
            <Button
              variant="outlined"
              sx={{
                textTransform: "capitalize",
                borderRadius: "8px",
                color: colors.grey[600],
                borderColor: colors.grey[600],
              }}
              label={t("clear", { ns: "common" })}
              onClick={handleClear}
            />

            <Button
              variant="contained"
              disabled={!isValid || !isDirty}
              onClick={handleFilter}
              sx={{
                textTransform: "capitalize",
                backgroundColor: colors.common.orange,
                borderRadius: "8px",
                "&:hover": {
                  backgroundColor: colors.buttonStates.active.hover,
                },
              }}
              label={t("apply", { ns: "common" })}
            />
          </Box>
        </div>
      )}
    </div>
  );
  // Use React Portal to render the dialog into body
  return typeof window !== "undefined"
    ? ReactDOM.createPortal(dialog, document.body)
    : null;
};

export default MenuManager;
