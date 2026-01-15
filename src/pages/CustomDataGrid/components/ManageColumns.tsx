//icons
import SearchIcon from "@mui/icons-material/Search";
import AppsIcon from "@mui/icons-material/Apps";

import { Box, Button, ClickAwayListener, InputAdornment, Paper, Popper, styled, Switch, TextField, Typography } from "@mui/material"
import { useTranslation } from "react-i18next";
import { palette } from "../../../theme/palette";
import { TestId } from "../../../components/table/constant/TableConstant";
import useManageColumns from "../handler/ManageColumnsHandler";
import CustomTooltip from "../../../components/Tooltip/portalTooltip";


const colors = palette();


//Ant Switches for ManageColumn
const AntSwitch = styled(Switch)(({ theme }) => ({
    width: 28,
    height: 16,
    padding: 0,
    display: "flex",
    "&:active": {
      "& .MuiSwitch-thumb": {
        width: 15,
      },
      "& .MuiSwitch-switchBase.Mui-checked": {
        transform: "translateX(9px)",
      },
    },
    "& .MuiSwitch-switchBase": {
      padding: 2,
      "&.Mui-checked": {
        transform: "translateX(12px)",
        color: "black",
        "& + .MuiSwitch-track": {
          backgroundColor: "#e6e6e6",
          opacity: 1,
        },
      },
      "&.Mui-unchecked": {
        color: "#000",
        "& + .MuiSwitch-track": {
          backgroundColor: "#e6e6e6",
          opacity: 1,
        },
      },
    },
    "& .MuiSwitch-thumb": {
      backgroundColor: "black",
      boxShadow: "0 2px 4px 0 rgb(0 35 11 / 20%)",
      width: 12,
      height: 12,
      borderRadius: 6,
      transition: theme.transitions.create(["width"], {
        duration: 200,
      }),
    },
    "& .MuiSwitch-track": {
      borderRadius: 16 / 2,
      backgroundColor: "#e6e6e6",
      opacity: 1,
      boxSizing: "border-box",
    },
  }));
  
  type ManageColumnProps = {
    preferenceType:string;
    columns:any;
    setColumnPreferences:any;
  };
  
  export const ManageColumns : React.FC<ManageColumnProps> = ({columns,setColumnPreferences,preferenceType}) => {
    const { t } = useTranslation(["common", "search"]);

    const {
        searchColumnQuery,
        setSearchColumnQuery,
        popperRef,
        anchorEl,
        handleToggleList,
        handleClickAway,
        handleReset,
        handleColumnSave,
        isSaveDisabled,
        columnStates,
        handleSelectedColumnToggle,
    } = useManageColumns({manageColumnConfig:{setColumnPreferences,columns,preferenceType}});

    return (
      <Box sx={{ marginRight: "15px" }} component="div">
        <div className="apps-icon-wrapper">
          <CustomTooltip value={t("manageColumns", { ns: ["home"] })} alwaysShow isText={false}>
            <AppsIcon
              className="icon-custom"
              sx={{ cursor: "pointer" }}
              onClick={handleToggleList}
              data-testid={TestId.columndropdownBtn}
            />
          </CustomTooltip>
        </div>
        {Boolean(anchorEl) && (
          <ClickAwayListener
            onClickAway={handleClickAway}
            mouseEvent="onMouseDown"
            touchEvent="onTouchStart"
          >
            <Popper
              open={Boolean(anchorEl)}
              anchorEl={anchorEl}
              placement="bottom-start"
              sx={{ zIndex: 999 }}
              ref={popperRef}
            >
              <Paper
                elevation={3}
                sx={{
                  borderRadius: 2.4,
                  padding: 1.7,
                  width: 190,
                  height: 240,
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <Box sx={{ marginBottom: 1.3 }}>
                  <TextField
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon
                            sx={{
                              height: "14px",
                              width: "20px",
                              transform: "scaleX(1.1)",
                              marginLeft: "-10px",
                              marginRight: "-5px",
                              marginTop: "2px",
                            }}
                          />
                        </InputAdornment>
                      ),
                      sx: {
                        borderRadius: "7px",
                        "& input": { fontSize: "13px" },
                        "& input::placeholder": { fontSize: "11px" },
                      },
                    }}
                    value={searchColumnQuery}
                    onChange={(e) =>
                      setSearchColumnQuery(
                        e.target.value.replace(
                          /^\s+|\s{2,}|\s+$/g,
                          (_, offset) => (offset === 0 ? "" : " ")
                        )
                      )
                    }
                    placeholder={t("seachhere", { ns: ["common"] })}
                    data-testid={TestId.searchbar}
                    size="medium"
                    variant="outlined"
                    sx={{
                      width: "155px",
                      height: "10px",
                      "& .MuiOutlinedInput-root": {
                        height: "24px",
                        width: "163px",
                        marginLeft: "-5px",
                        borderRadius: "4px",
                        borderColor: "grey !important",
                        "&:hover fieldset": {
                          borderColor: "grey !important",
                        },
                        "&.Mui-focused fieldset": {
                          borderColor: "grey !important",
                        },
                      },
                      borderRadius: "15px",
                      marginLeft: "5px",
                      marginRight: "5px",
                    }}
                  />
                </Box>

                <Box
                  sx={{
                    flexGrow: 1,
                    maxHeight: 180,
                    overflowY: "auto",
                    marginBottom: 0.1,
                  }}
                >
                  {columns?.length > 0 ? (
                    columns
                      ?.filter((column: any) =>
                        column?.headerName
                          ?.toLowerCase()
                          .includes(searchColumnQuery.trim().toLowerCase())
                      )
                      .map((column: any) => (
                        <Box
                          key={column.field}
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "4px 0",
                          }}
                        >
                          <Typography sx={{ fontSize: "0.75rem" }}>
                            {t(column.headerName, { ns: ["common"] })}
                          </Typography>
                          <AntSwitch
                            sx={{ marginRight: "4px" }}
                            color="default"
                            size="small"
                            checked={columnStates[column?.field]}
                            onChange={() =>
                              handleSelectedColumnToggle(column?.field)
                            }
                            data-testid={TestId.antswitch}
                          />
                        </Box>
                      ))
                  ) : (
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        height: "100%",
                        textAlign: "center",
                      }}
                    >
                      <Typography
                        variant="body2"
                        color="textSecondary"
                        sx={{ fontSize: "12px" }}
                      >
                        {t("matchingnotfound", { ns: ["common"] })}
                      </Typography>
                    </Box>
                  )}
                </Box>

                <Box
                  sx={{
                    display: "flex",
                    gap: "10px",
                    justifyContent: "center",
                    marginTop: "3px",
                  }}
                >
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={handleReset}
                    data-testid={TestId.clearbtn}
                    sx={{
                      textTransform: "none",
                      minWidth: "auto",
                      lineHeight: 1.2,
                      borderColor: "black",
                      color: "black",
                      "&:hover": {
                        borderColor: "black",
                        boxShadow:
                          "0px 3px 1px -2px rgba(0,0,0,0.2),0px 2px 2px 0px rgba(0,0,0,0.14),0px 1px 5px 0px rgba(0,0,0,0.12)",
                      },
                      "&:active": {
                        borderColor: "black",
                      },
                    }}
                  >
                    {t("clear", { ns: ["common"] })}
                  </Button>
                  <Button
                    variant="contained"
                    size="small"
                    color="error"
                    data-testid={TestId.savebtn}
                    sx={{
                      textTransform: "none",
                      minWidth: "auto",
                      lineHeight: 1.2,
                      color: colors.common.white,
                      backgroundColor: colors.orange.main,
                      "&:hover": {
                        backgroundColor: colors.orange.main,
                      },
                    }}
                    onClick={handleColumnSave}
                    disabled={isSaveDisabled}
                  >
                    {t("save", { ns: ["common"] })}
                  </Button>
                </Box>
              </Paper>
            </Popper>
          </ClickAwayListener>
        )}
      </Box>
    );
  };