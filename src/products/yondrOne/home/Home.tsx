import React from "react";
import HomeLayout from "./components/HomeLayout";
import { IHomeProps } from "./model/HomeInterface";
import "./Home.scss";
import HomeLayoutHandler from "./handlers/HomeLayoutHandler";
import Divider from "@mui/material/Divider";
import { Box, TextField, Autocomplete, Popper } from "@mui/material";
import Welcome from "../../../pages/welcome/Welcome";
import { useManageDashboardStyles } from "../dashboards/DashboardStyles";
import { palette } from "../../../theme/palette";
import CustomTooltip from "../../../components/Tooltip/portalTooltip";

const Home: React.FC<IHomeProps> = () => {
  const {
    layoutData,
    welcomeView,
    dashboardList,
    componentMapping,
    layouts,
    widgetsList,
    selectedDashboard,
    handleDashboardChange,
  } = HomeLayoutHandler({});
  const classes = useManageDashboardStyles();
  const colors = palette();

  return (
    <Box
      className="dashboard-layout"
      component="div"
      sx={{
        height: "100vh",
        minWidth: "100%",
      }}
    >
      {selectedDashboard && (
        <>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              height: "50px",
              padding: "0 0px",
            }}
          >
            <Box
              sx={{
                width: 200,
                height: "5px !important",
                margin: "30px",
              }}
            >
              <CustomTooltip
                value={selectedDashboard || "Select a dashboard from the list"}
              >
                <Autocomplete
                  size="small"
                  disableClearable
                  className={classes.autoComplete}
                  options={dashboardList}
                  defaultValue={selectedDashboard}
                  filterOptions={(options) => options}
                  renderInput={(params: any) => (
                    <TextField
                      {...params}
                      label=""
                      variant="outlined"
                      size="small"
                      autowidth="true"
                      inputProps={{
                        ...params.inputProps,
                        readOnly: true,
                      }}
                    />
                  )}
                  sx={{
                    "& .MuiAutocomplete-popupIndicator": {
                      color: colors.common.orange,
                      marginRight: `${Math.max(
                        32,
                        160 -
                          (typeof selectedDashboard === "string"
                            ? selectedDashboard.length
                            : selectedDashboard?.name?.length || 0) *
                            14
                      )}px !important`,
                    },
                    "& .MuiInputBase-root": {
                      height: "28px",
                      minHeight: "28px",
                      fontSize: "0.9rem",
                    },
                    "& .MuiOutlinedInput-root": {
                      padding: "0px",
                    },
                    "& .MuiAutocomplete-input": {
                      padding: "0px 8px",
                    },
                    "& .MuiAutocomplete-popupIndicator:hover": {
                      color: colors.common.orange,
                    },
                  }}
                  onChange={(_event: any, newValue: string | null) => {
                    if (newValue) {
                      handleDashboardChange(newValue);
                    }
                  }}
                  isOptionEqualToValue={(option, value) =>
                    option.id === value.id
                  }
                  clearIcon={null}
                  PopperComponent={(props) => (
                    <Popper
                      {...props}
                      style={{
                        zIndex: 1,
                        position: "absolute",
                        right: 0,
                        left: "auto",
                        maxHeight: 200,
                        overflowY: "auto",
                        width: "200px",
                        border: "1px solid #ccc",
                      }}
                    />
                  )}
                  renderOption={(props: any, option) => {
                    const { key, ...otherProps } = props;
                    return (
                      <li
                        key={key}
                        {...otherProps}
                        style={{
                          whiteSpace: "nowrap !important",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          width: "100%",
                          fontSize: 13,
                        }}
                      >
                        {option.label}
                      </li>
                    );
                  }}
                />
              </CustomTooltip>
            </Box>
          </Box>
          <Divider sx={{ paddingTop: "5px" }} />
        </>
      )}
      {welcomeView && (
        <>
          <Welcome
            application={"YondrOne"}
            myDashboard={selectedDashboard === "Dashboard" ? true : false}
          />
        </>
      )}
      {layoutData?.length > 0 && (
        <>
          <HomeLayout
            welcomeView={welcomeView}
            layouts={layouts}
            layoutData={layoutData}
            widgetsList={widgetsList}
            componentMapping={componentMapping}
          />
        </>
      )}
    </Box>
  );
};
export default Home;
