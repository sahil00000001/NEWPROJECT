import { Box, TextField } from "@mui/material";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../theme/palette";
import AssetLocationAttributesHandler from "../handlers/assetLocationAttributesHandler";
//import QAutoComplete from "../../../components/formComponents/QDropDownChange";
import QAutoComplete from "../../../../components/formComponents/QDropdown";
import { TestId } from "../constants/AssetsConstants";
import { sortFunction } from "../../../../core/utilities/Misc";

const AssetLocationAttributes = ({
  defaultValues,
  onInputChange,
  onFormStateChange,
  location,
}: any) => {
  const { t } = useTranslation(["assetregister"]);
  const colors = palette();
  const {
    control,
    options,
    loading,
    assetLocationData,
    searchTerm,
    setSearchTerm,
    getLocationData,
    reset,
  } = AssetLocationAttributesHandler({
    onFormStateChange,
    defaultValues,
    onInputChange,
    location,
  });
  return (
    <form>
      <Box sx={{ marginTop: 1 }}>
        <QAutoComplete
          options={options ? sortFunction(options, "name") : []}
          backGroundColor={colors.common.white}
          noOptionsText={t("No Location", {
            ns: ["assetregister"],
          })}
          defaultValues={defaultValues}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          name={`locationId`}
          label={`${t("Location", { ns: ["assetregister"] })}`}
          isRequired = {true}
          control={control}
          loading={loading}
          getLocationData={getLocationData}
          datatestid={TestId.Location}
          reset={reset}
          onBlur={() => setSearchTerm("")}
          crossIcon
        />
      </Box>
      <Box sx={{ display: "flex", gap: 3, marginTop: 1, marginBottom: -1.5 }}>
        <TextField
          disabled
          sx={{
            "&.MuiFormControl-root": {
              width: "100%",
            },
          }}
          InputProps={{
            sx: {
              borderRadius: "10px",
              width: "100%",
              height: "54px",
              background: colors.common.white,
            },
          }}
          InputLabelProps={{
            shrink: Boolean(assetLocationData?.building),
          }}
          name="building"
          label={`${t("Building", { ns: ["assetregister"] })}`}
          defaultValue={assetLocationData ? assetLocationData?.building : ""}
          value={assetLocationData ? assetLocationData?.building : ""}
          data-testId={TestId.Building}
        />

        <TextField
          disabled
          sx={{
            "&.MuiFormControl-root": {
              width: "100%",
            },
          }}
          InputProps={{
            sx: {
              borderRadius: "10px",
              width: "100%",
              height: "54px",
              background: colors.common.white,
            },
          }}
          InputLabelProps={{
            shrink: Boolean(assetLocationData?.room),
          }}
          name="room"
          // helperText={assetLocationData?.room ? "Room" : ""}
          label={`${t("Room", { ns: ["assetregister"] })}`}
          defaultValue={assetLocationData ? assetLocationData?.room : ""}
          value={assetLocationData ? assetLocationData?.room : ""}
          data-testId={TestId.Room}
        />

        <TextField
          disabled
          sx={{
            "&.MuiFormControl-root": {
              width: "100%",
            },
          }}
          InputProps={{
            sx: {
              borderRadius: "10px",
              width: "100%",
              height: "54px",
              background: colors.common.white,
            },
          }}
          InputLabelProps={{
            shrink: Boolean(assetLocationData?.room),
          }}
          name="floor"
          // helperText={assetLocationData?.floor ? "Floor" : ""}
          label={`${t("Floor", { ns: ["assetregister"] })}`}
          defaultValue={assetLocationData ? assetLocationData?.floor : ""}
          value={assetLocationData ? assetLocationData?.floor : ""}
          data-testId={TestId.Floor}
        />
      </Box>
    </form>
  );
};

export default AssetLocationAttributes;
