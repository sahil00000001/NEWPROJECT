import Button from "@mui/material/Button";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import UserWorkflowPermissionHandler from "../handlers/UserWorkflowPermissionsHandler";
import {
  Box,
  FormControlLabel,
  Paper,
  Radio,
  RadioGroup,
  Typography,
  Checkbox,
  ListItem,
  ListItemText,
  Grid,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import WorkflowPermissionsList from "./WorkflowPermissionsList";
import { useTranslation } from "react-i18next";
import { useUserStyles } from "../UserStyles";
import { palette } from "../../../theme/palette";
const colors = palette();
import "./Users.scss";

export default function WorkflowPermissions({
  sites,
  workFlowRoleList,
  defaultValue,
  defaultWorkFlowList,
  handleWorkflow,
}: any) {
  const { t } = useTranslation(["common", "users"]);

  const {
    handleClearAllPermissions,
    selectAllWorkflow,
    handleAddPermission,
    workFlowRoleIdsList,
    handleClick,
    handleWorkflowChange,
    workflowExpanded,
    selectedWorkflow,
    handleSiteChange,
    selectedSite,
    HandleDeleteWorkFlow,
  } = UserWorkflowPermissionHandler({
    defaultValue,
    defaultWorkFlowList,
    sites,
    handleWorkflow,
  });
  const classes = useUserStyles();

  return (
    <div style={{ width: "100%" }}>
      <Button
        id="demo-customized-button"
        aria-haspopup="true"
        variant="contained"
        disableElevation
        onClick={handleClick}
        endIcon={<KeyboardArrowDownIcon />}
        fullWidth
        className={classes.workflowbutton}
        sx={{
          height: "54px",
          textTransform: "capitalize",
          borderRadius: "10px",
          justifyContent: "space-between",
          background: "#f5f5f5 !important",
          color: "#9e9e9e !important",
          border: "1px solid" + colors.grey[300],
          fontWeight: "400",
          "&:hover ": {
            backgroundColor: colors.grey[400],
            borderColor: colors.grey[300],
          },
          "&.Mui-focused .MuiButton-root": {
            borderColor: colors.grey[100],
            background: colors.grey[300],
          },
        }}
      >
        {t("SelectWorkflow", { ns: ["common", "users"] })}
      </Button>
      {workflowExpanded && (
        <>
          <Paper
            variant="outlined"
            sx={{
              padding: "15px",
              borderStyle: "none",
              background: colors.common.white,
            }}
            className={classes.workflowpaper}
          >
            <Box
              sx={{
                borderRadius: "10px",
                width: "100%",
                color: colors.common.black,
                background: colors.grey[200],
                padding: "10px",
              }}
            >
              <Typography
                sx={{ fontWeight: "bold", fontSize: "14px" }}
                className={classes.selectwokflowtext}
                variant="body1"
              >
                {t("SelectWorkflow", { ns: ["common", "users"] })}
              </Typography>
            </Box>
            <div>
              <div className="scrollable-list-container">
                <Grid
                  container
                  spacing={0}
                  className={classes.workflowgrid}
                >
                  {workFlowRoleList?.map((item: any, index: number) => (
                    <Grid item key={`${item.id}-${index}`} xs={6}>
                      <ListItem dense>
                        <Checkbox className={classes.workflowradiobtn}
                          edge="start"
                          checked={selectedWorkflow?.some(
                            (selectedItem) => selectedItem === item.id
                          )}
                          tabIndex={-1}
                          disableRipple
                          onChange={handleWorkflowChange(item.id)}
                          sx={{
                            "&, &.Mui-checked": {
                              color: colors.common.black,
                              borderRadius: "5px",
                            },
                          }}
                        />
                        <ListItemText primary={item.name} />
                      </ListItem>
                    </Grid>
                  ))}
                </Grid>
              </div>
              <div className="select-all-section">
                <Button
                  onClick={() => selectAllWorkflow(workFlowRoleList)}
                  sx={{ color: colors.orange.main }}
                  className={classes.selectAllWorkflowbutton}
                >
                  {" "}
                  {selectedWorkflow.length === workFlowRoleList.length
                    ? `${t("UnselectAll", { ns: ["common", "users"] })}`
                    : `${t("SelectAll", { ns: ["common", "users"] })}`}
                </Button>
              </div>
            </div>
            <Box
              sx={{
                borderRadius: "10px",
                width: "100%",
                color: colors.common.black,
                background: colors.grey[200],
                padding: "10px",
              }}
            >
              <Typography className={classes.selectsitetext}
                sx={{ fontWeight: "bold", fontSize: "14px" }}
                variant="body1"
              >
                {t("SelectSite", { ns: ["common", "users"] })}
              </Typography>
            </Box>
            {sites?.length === 0 && (
              <p className="error-message">
                {" "}
                {t("SelectSomeSites", { ns: ["common", "users"] })}{" "}
              </p>
            )}
            <div className="scrollable-list-container">
              <RadioGroup value={selectedSite} onChange={handleSiteChange}>
                <div className="grid-container">
                  {sites?.map((item: any, index: number) => {
                    return (
                      <FormControlLabel
                        key={index}
                        value={item.id}
                        control={
                          <Radio
                            sx={{
                              "&, &.Mui-checked": {
                                color: colors.common.black,
                                borderRadius: "5px",
                              },
                            }}
                            className={classes.workflowradiobtn}
                          />
                        }
                        label={item.name}
                      />
                    );
                  })}
                </div>
              </RadioGroup>
            </div>
            <Box className={classes.workflowbtnbox}
            >
              <Button
                disabled={
                  selectedSite === "0" || selectedWorkflow?.length === 0
                }
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => handleAddPermission(workFlowRoleList, sites)}
                className={classes.addButton}
                sx={{
                  marginTop: "10px",
                  color: colors.common.white,
                  borderRadius: "10px",
                  backgroundColor: colors.common.orange,
                  "&:hover": {
                    backgroundColor: colors.common.orange,
                  },
                  textTransform: "capitalize",
                }}

              >
                {t("Add", { ns: ["common", "users"] })}
              </Button>
            </Box>
          </Paper>
        </>
      )}
      {workFlowRoleIdsList?.length > 0 && (
        <WorkflowPermissionsList
          handleClearAllPermissions={handleClearAllPermissions}
          HandleDeleteWorkFlow={HandleDeleteWorkFlow}
          workFlowRoleIdsList={defaultWorkFlowList}
        />
      )}
    </div>
  );
}
