import React from "react";
import { Box } from "@mui/material";
import ManufacturerStatusHandler from "../handlers/AssetManufacturerStatusHandler";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../theme/palette";
import SearchableDropdown from "../../../../components/formComponents/SearchableDropdown";
import { TestId } from "../constants/AssetsConstants";
import { useNavigate } from "react-router-dom";

const AssetManufacturerStatus: React.FC<any> = ({
  assetOptions,
  onFormStateChange,
  defaultValues,
  onInputChange,
}) => {
  const { control, errors, hasManufacturerPermission } = ManufacturerStatusHandler({
    assetOptions,
    onFormStateChange,
    defaultValues,
    onInputChange,
  });
  const { t } = useTranslation(["assetregister"]);
  const colors = palette();
  const Navigate = useNavigate();
  if (!hasManufacturerPermission?.hasAnyAccess) {
    Navigate("/unauthorized");
  }
  return (
    <div>
      <form>
        <Box sx={{ display: "flex", gap: 2, marginTop: 1 }}>
          <SearchableDropdown
            errorMessage={t("NoDataFound", { ns: ["assetregister"] })}
            name="manufacturerId"
            control={control}
            isMultiple={true}
            formData={defaultValues}
            errors={errors}
            options={assetOptions?.assetManufacturer}
            label={t("manufacturer", { ns: ["assetregister"] }) + "*"}
            backGroundColor={colors.common.white}
            datatestid={TestId.manufacturers}
          />
          <SearchableDropdown
            errorMessage={t("NoDataFound", { ns: ["assetregister"] })}
            name="statusId"
            control={control}
            isMultiple={true}
            formData={defaultValues}
            errors={errors}
            options={assetOptions?.assetStatus}
            label={t("status", { ns: ["assetregister"] }) + "*"}
            backGroundColor={colors.common.white}
            datatestid={TestId.assetStatus}
          />
        </Box>
      </form>
    </div>
  );
};

export default AssetManufacturerStatus;
