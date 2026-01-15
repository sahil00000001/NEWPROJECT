import React from "react";
import {
  Button,
  TextField,
  List,
  ListItem,
  ListItemText,
  Checkbox,
  Collapse,
  InputAdornment,
  Typography,
} from "@mui/material";
import ExpandLess from "@mui/icons-material/ExpandLess";
import ExpandMore from "@mui/icons-material/ExpandMore";
import ArrowForwardIos from "@mui/icons-material/ArrowForwardIos";
import ArrowBackIos from "@mui/icons-material/ArrowBackIos";
import TransferListHandlers from "./handler/TransferListHandlers";
import { palette } from "../../theme/palette";
import { useTransferListStyles } from "./TransferListStyles";
import { useTranslation } from "react-i18next";
import KeyboardDoubleArrowLeftIcon from "@mui/icons-material/KeyboardDoubleArrowLeft";
import KeyboardDoubleArrowRightIcon from "@mui/icons-material/KeyboardDoubleArrowRight";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import "./Forms.scss";

interface Item {
  id: number;
  name: string;
}

interface TransferListProps {
  leftItemsLabel: string;
  rightItemsLabel: string;
  leftItems: Item[];
  rightItems: Item[];
  fieldName: string;
  value: number[];
  onChange: (fieldName: string, selectedItems: number[]) => void;
  collapseLabel?: string | React.ReactNode;
  disabled?: boolean;
  error?: any;
  datatestid?: string;
  isRequired?: boolean; 
}

const TransferList: React.FC<TransferListProps> = ({
  leftItems,
  rightItems,
  fieldName,
  onChange,
  collapseLabel,
  leftItemsLabel,
  rightItemsLabel,
  disabled,
  error,
  datatestid,
  isRequired = false, 
}) => {
  const {
    leftSearch,
    rightSearch,
    selectedLeftIds,
    selectedRightIds,
    isCollapsed,
    isMoveRightDisabled,
    isMoveLeftDisabled,
    isMoveAllRightDisabled,
    isMoveAllLeftDisabled,
    filteredRightItems,
    filteredLeftItems,
    moveRight,
    moveLeft,
    moveAllRight,
    moveAllLeft,
    setLeftSearch,
    setRightSearch,
    setIsCollapsed,
    handleCheckboxChange,
    handleClearSearch,
  } = TransferListHandlers({ leftItems, rightItems, fieldName, onChange });

  const colors = palette();
  const classes = useTransferListStyles();
  const { t } = useTranslation(["search", "common"]);

  const renderLabel = (label: string) => {
    if (typeof label === "string" && label.includes("*")) {
      const parts = label.split("*");
      return (
        <>
          {parts[0]}
          <span style={{ color: colors.error.main }}>*</span>
          {parts[1] || ""}
        </>
      );
    }
    return label;
  };

  // Create the final collapse label with red asterisk if required
  const finalCollapseLabel = isRequired ? (
    <span>
      {collapseLabel}
      <span style={{ color: "red" }}>*</span>
    </span>
  ) : (
    collapseLabel
  );

  return (
    <div data-testId={datatestid}>
      <Button
        fullWidth
        variant="contained"
        onClick={() => setIsCollapsed(!isCollapsed)}
        endIcon={isCollapsed ? <ExpandLess /> : <ExpandMore />}
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          height: "50px",
          borderRadius: isCollapsed ? "10px" : "10px 10px 0px 0px",
          fontWeight: "600",
          textTransform: "capitalize",
          backgroundColor: colors.grey[1000],
          color: colors.common.black,
          boxShadow: "unset",
          "&:focus": {
            border: "none",
            outline: "none",
          },
          "&:active": {
            border: "none",
          },
          "&:hover": {
            backgroundColor: colors.grey[1000],
            boxShadow: "unset",
          },
        }}
      >
        {finalCollapseLabel}
      </Button>
      <Collapse
        in={!isCollapsed}
        style={{ height: "calc(100vh - 480px)", minHeight: "auto" }}
      >
        <div
          className="customgap"
          style={{
            display: "flex",
            alignItems: "flex-start",
            gap: "20px",
            height: "100%",
            backgroundColor: colors.grey[1200],
            padding: "10px 20px 20px 20px",
          }}
        >
          <div
            className="item-container1"
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              gap: "10px",
              fontSize: "0.875rem",
              height: "calc(100vh - 500px)",
              minHeight: "300px",
            }}
          >
            <span className={classes.itemLabel}>
              {renderLabel(leftItemsLabel)}
            </span>
            <TextField
              fullWidth
              variant="outlined"
              placeholder={t("searchHere", { ns: ["search"] })}
              value={leftSearch}
              className={classes.searchBox}
              onChange={(e) => setLeftSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start" sx={{ marginRight: "-8px" }}>
                    <SearchIcon />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    {leftSearch && (
                      <CloseIcon
                        onClick={() => handleClearSearch("left")}
                        sx={{ cursor: "pointer", fontSize: "15px" }}
                      />
                    )}
                  </InputAdornment>
                ),
              }}
              sx={{
                "@media (max-width: 600px)": {
                  paddingLeft: "8px",
                  paddingRight: "8px",
                  "& .MuiInputBase-root": {
                    paddingLeft: "30px",
                  },
                  "& .MuiInputLabel-root": {
                    left: "50px",
                  },
                  "& .MuiInputAdornment-root": {
                    marginLeft: "-35px",
                  },
                },
              }}
              disabled={disabled}
            />
            <List className={classes.listContainer}>
              {filteredLeftItems.length > 0 ? (
                filteredLeftItems.map((item: any) => (
                  <ListItem
                    key={item.id}
                    className={classes.listItem}
                    sx={{
                      flexWrap: "wrap",
                      "&:hover": {
                        backgroundColor: colors.grey[1100],
                      },
                    }}
                  >
                    <Checkbox
                      sx={{
                        "&, &.Mui-checked": {
                          color: colors.common.black,
                          borderRadius: "10px",
                          padding: "5px",
                        },
                      }}
                      checked={selectedLeftIds.includes(item.id)}
                      onChange={() => handleCheckboxChange(item.id, "left")}
                    />
                    <ListItemText
                      primary={item.name}
                      sx={{
                        wordBreak: "break-all",
                        whiteSpace: "normal",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        width: "0",
                        flex: "1 1 auto",
                      }}
                    />
                  </ListItem>
                ))
              ) : (
                <div
                  className="nodata"
                  style={{
                    textAlign: "center",
                    margin: "auto",
                    padding: "1px",
                  }}
                >
                  {t("noData", { ns: ["common"] })}
                </div>
              )}
            </List>
          </div>

          <div
            className={classes.buttonContainer}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "10px",
              alignSelf: "flex-start",
              paddingTop: "45px",
            }}
          >
            <Button
              variant="contained"
              onClick={moveAllRight}
              disabled={isMoveAllRightDisabled}
              sx={{
                minWidth: "40px",
                width: "40px",
                height: "40px",
                padding: "0",
                borderRadius: "8px",
                backgroundColor: colors.grey[1200],
                color: colors.common.black,
                "&:hover": {
                  backgroundColor: colors.grey[1200],
                },
                "@media (max-width: 600px)": {
                  minWidth: "30px",
                  width: "30px",
                  height: "30px",
                  borderRadius: "6px",
                },
              }}
            >
              <KeyboardDoubleArrowRightIcon fontSize="small" />
            </Button>
            <Button
              variant="contained"
              onClick={moveRight}
              disabled={isMoveRightDisabled}
              sx={{
                minWidth: "40px",
                width: "40px",
                height: "40px",
                padding: "0",
                borderRadius: "8px",
                backgroundColor: colors.grey[1200],
                color: colors.common.black,
                "&:hover": {
                  backgroundColor: colors.grey[1200],
                },
                "@media (max-width: 600px)": {
                  minWidth: "30px",
                  width: "30px",
                  height: "30px",
                  borderRadius: "6px",
                },
              }}
            >
              <ArrowForwardIos fontSize="small" />
            </Button>
            <Button
              variant="contained"
              onClick={moveLeft}
              disabled={isMoveLeftDisabled}
              sx={{
                minWidth: "40px",
                width: "40px",
                height: "40px",
                paddingLeft: "23px",
                borderRadius: "8px",
                backgroundColor: colors.grey[1200],
                color: colors.common.black,
                "&:hover": {
                  backgroundColor: colors.grey[1200],
                },
                "@media (max-width: 600px)": {
                  minWidth: "30px",
                  width: "30px",
                  height: "30px",
                  paddingLeft: "15px",
                  borderRadius: "6px",
                },
              }}
            >
              <ArrowBackIos fontSize="small" />
            </Button>
            <Button
              variant="contained"
              onClick={moveAllLeft}
              disabled={isMoveAllLeftDisabled}
              sx={{
                minWidth: "40px",
                width: "40px",
                height: "40px",
                padding: "0",
                borderRadius: "8px",
                backgroundColor: colors.grey[1200],
                color: colors.common.black,
                "&:hover": {
                  backgroundColor: colors.grey[1200],
                },
                "@media (max-width: 600px)": {
                  minWidth: "30px",
                  width: "30px",
                  height: "30px",

                  borderRadius: "6px",
                },
              }}
            >
              <KeyboardDoubleArrowLeftIcon fontSize="small" />
            </Button>
          </div>

          <div
            className="item-container2"
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              gap: "10px",
              fontSize: "0.875rem",
              height: "calc(100vh - 500px)",
              minHeight: "300px",
            }}
          >
            <span className={classes.itemLabel}>
              {renderLabel(rightItemsLabel)}
            </span>
            <TextField
              fullWidth
              variant="outlined"
              placeholder={t("searchHere", { ns: ["search"] })}
              value={rightSearch}
              className={classes.searchBox}
              onChange={(e) => setRightSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start" sx={{ marginRight: "-8px" }}>
                    <SearchIcon />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    {rightSearch && (
                      <CloseIcon
                        onClick={() => handleClearSearch("right")}
                        sx={{ cursor: "pointer", fontSize: "15px" }}
                      />
                    )}
                  </InputAdornment>
                ),
              }}
              sx={{
                "@media (max-width: 600px)": {
                  paddingLeft: "8px",
                  paddingRight: "8px",
                  "& .MuiInputBase-root": {
                    paddingLeft: "30px",
                  },
                  "& .MuiInputLabel-root": {
                    left: "50px",
                  },
                  "& .MuiInputAdornment-root": {
                    marginLeft: "-35px",
                  },
                },
              }}
              disabled={disabled}
            />
            <List className={classes.listContainer}>
              {filteredRightItems.length > 0 ? (
                filteredRightItems.map((item: any) => (
                  <ListItem
                    key={item.id}
                    className={classes.listItem}
                    sx={{
                      flexWrap: "wrap",
                      "&:hover": {
                        backgroundColor: colors.grey[1100],
                        fontSize: "14px",
                      },
                    }}
                  >
                    <Checkbox
                      sx={{
                        "&, &.Mui-checked": {
                          color: colors.common.black,
                          borderRadius: "10px",
                          padding: "5px",
                        },
                      }}
                      checked={selectedRightIds.includes(item.id)}
                      onChange={() => handleCheckboxChange(item.id, "right")}
                    />
                    <ListItemText
                      primary={item.name}
                      sx={{
                        wordBreak: "break-all",
                        fontSize: "12px !important",
                        whiteSpace: "normal",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        width: "0",
                        flex: "1 1 auto",
                      }}
                    />
                  </ListItem>
                ))
              ) : (
                <div
                  style={{
                    textAlign: "center",
                    margin: "auto",
                    padding: "1px",
                  }}
                >
                  {t("noData", { ns: ["common"] })}
                </div>
              )}
            </List>
          </div>
        </div>
        {error && (
          <Typography
            sx={{
              color: colors.common.orange,
              fontSize: "10px",
              marginTop: 1,
              marginBottom: 2,
            }}
          >
            {error}
          </Typography>
        )}
      </Collapse>
    </div>
  );
};

export default TransferList;
