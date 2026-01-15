import * as React from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import { palette } from "../../../theme/palette";
import DeleteForeverIcon from "@mui/icons-material/DeleteForever";
import { useTranslation } from "react-i18next";
import { Box } from "@mui/material";
import { useUserStyles } from "../UserStyles";

interface Permission {
  siteName: string;
  siteId: string;
  workflowRoleName: string;
}

interface WorkflowPermissionsListProps {
  workFlowRoleIdsList: Permission[];
  handleClearAllPermissions: any;
  HandleDeleteWorkFlow: any;
}

const WorkflowPermissionsList: React.FC<WorkflowPermissionsListProps> = ({
  workFlowRoleIdsList,
  HandleDeleteWorkFlow,
  handleClearAllPermissions,
}) => {
  const colors = palette();
  const { t } = useTranslation(["common", "users"]);
  const classes = useUserStyles();
  return (
    <div className="scrollable-list-container">
      <TableContainer className={classes.workflowtablecontainer}
        component={Paper}
      >
        {workFlowRoleIdsList.length > 0 && (
          <Table
            sx={{
              [`& .${tableCellClasses.root}`]: {
                borderBottom: "none",
              },
              backgroundColor: colors.grey[100],
            }}
          >
            <TableHead>
              <TableRow>
                <TableCell>
                  {" "}
                  {t("Workflow", { ns: ["common", "users"] })}{" "}
                </TableCell>
                <TableCell align="left">
                  {" "}
                  {t("Sites", { ns: ["common", "users"] })}
                </TableCell>
                <TableCell align="right">
                  <Box className={classes.workflowbox}
                    onClick={handleClearAllPermissions}
                    component="span"
                  >
                    {t("ClearAll", { ns: ["common", "users"] })}
                  </Box>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {workFlowRoleIdsList &&
                workFlowRoleIdsList.map((row: Permission, i: number) => (
                  <TableRow
                    key={`${row.siteId}-${i}`}
                    sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                  >
                    <TableCell component="th" scope="row">
                      {row.workflowRoleName}
                    </TableCell>
                    <TableCell align="left">{row.siteName}</TableCell>
                    <TableCell align="right">
                      <DeleteForeverIcon
                        className={classes.deleteicon}
                        onClick={() => HandleDeleteWorkFlow(row)}
                      />
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        )}
      </TableContainer>
    </div>
  );
};

export default WorkflowPermissionsList;
