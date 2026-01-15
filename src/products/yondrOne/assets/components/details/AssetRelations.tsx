import { Box, Typography } from "@mui/material";
import DualStepper from "./CustomStepper";
import { useTranslation } from "react-i18next";

const AssetRelations = ({ assetRelationData, noRelationsFound }: any) => {
  const { t } = useTranslation(["common", "assetregister"]);
  return (
    <Box component="div">
      {noRelationsFound ? (
        <Box
          display="flex"
          justifyContent="center"
          alignItems="center"
          minHeight="0px"
        >
          <Typography variant="body2" color="textSecondary">
            {t(" No Relation Data Found.", { ns: ["assetregister"] })}
          </Typography>
        </Box>
      ) : (
        <DualStepper stepperConfigs={assetRelationData} />
      )}
    </Box>
  );
};

export default AssetRelations;
