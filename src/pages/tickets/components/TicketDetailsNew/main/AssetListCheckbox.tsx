import { Checkbox, FormControlLabel, Grid, Typography } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import {
  setAssetListData,
  setAttendedAssetsList,
  setFormErrors,
} from "../../../redux/TicketsRedux";
import { useEffect, useState } from "react";
import { ERROR, FormVariable } from "../../../constants/TicketsConstants";
import {
  getAssetList,
  getAssetByAssetName,
} from "../../../providers/TicketsProvider";
import { showToast } from "../../../../../components/toast/Toast";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../../theme/palette";

const AssetListCheckbox = ({
  AllVariable,
  handleLocalFieldChange,
  fieldPath,
}: {
  AllVariable: FormVariable[];
  handleLocalFieldChange: (path: string, value: string) => void;
  fieldPath: string;
}) => {
  const dispatch = useDispatch();
  const colors = palette();
  const { t } = useTranslation(["common", "AllTickets"]);

  const selectedList = useSelector(
    (state: any) => state.TicketsState?.attendedAssetsList ?? []
  );
  const assetsList = useSelector(
    (state: any) => state.TicketsState?.assetListData ?? []
  );
  const formErrors = useSelector(
    (state: any) => state.TicketsState?.formErrors ?? {}
  );

  const [isInitialDataLoaded, setIsInitialDataLoaded] =
    useState<boolean>(false);

  const siteId = useSelector((store: any) => store.appState).defaultSiteID;

  const setFieldByLabel = (
    variables: any[],
    fieldLabel: string,
    value: string
  ) => {
    const index = variables.findIndex(
      (v: any) =>
        v.formVariableLabel.replace(/\s/g, "") === fieldLabel.replace(/\s/g, "")
    );
    if (index !== -1) {
      const prefix = fieldPath.split("[")[0];
      const path = `${prefix}[${index}].variableValue`;
      handleLocalFieldChange(path, value);
    }
  };
  const isGroupedAssetValue = AllVariable.find(
    (v) => v.formVariableName === "IsGroupedAsset"
  )?.variableValueInfo;

  useEffect(() => {
    const isAssetGroup =
      isGroupedAssetValue === "Yes"
        ? true
        : isGroupedAssetValue === "No"
        ? false
        : null;

    if (!siteId || isAssetGroup === null) return;
    const attendedAssetsString =
      AllVariable.find((v) => v.formVariableName === "Attended")
        ?.variableValue ?? "";
    const initialAttendedAssets = attendedAssetsString.length
      ? attendedAssetsString.split(",").map(Number)
      : [];

    const asset_assetGroup_name =
      AllVariable.find((v) => v.formVariableName === "Asset")?.variableValue ??
      "";

    if (isAssetGroup) {
      getAssetList({
        SiteId: siteId,
        groupCode: asset_assetGroup_name,
      })
        .then((res: any) => {
          dispatch(setAssetListData(res?.data ? res?.data : []));
          dispatch(setAttendedAssetsList(initialAttendedAssets));
        })
        .catch((_err: any) => {
          showToast("Error Fetching Asset List", ERROR);
        })
        .finally(() => {
          setIsInitialDataLoaded(true);
        });
    } else {
      getAssetByAssetName({
        siteId: siteId,
        assetName: asset_assetGroup_name,
      })
        .then((res: any) => {
          const assetDetails = res?.data
            ? [{ id: res?.data?.id, name: res?.data?.assetName }]
            : [];

          dispatch(setAssetListData(assetDetails));
          dispatch(setAttendedAssetsList(initialAttendedAssets));
        })
        .catch((_err: any) => {
          showToast("Error Fetching Asset", "info");
        })
        .finally(() => {
          setIsInitialDataLoaded(true);
        });
    }
  }, [siteId, isGroupedAssetValue]);

  useEffect(() => {
    if (!isInitialDataLoaded) return;

    const attendedAssets = selectedList.join(",");
    const unAttendedAssets = assetsList
      .filter((asset: any) => !selectedList.includes(asset.id))
      .map((asset: any) => asset.id)
      .join(",");

    setFieldByLabel(AllVariable, "Attended", attendedAssets);
    setFieldByLabel(AllVariable, "UnAttended", unAttendedAssets);
  }, [selectedList, assetsList]);

  const handleCheckboxChange = (id: number) => {
    const updatedSet = new Set(selectedList);
    dispatch(setFormErrors({}));

    if (updatedSet.has(id)) {
      updatedSet.delete(id);
    } else if (assetsList.some((asset: any) => asset.id === id)) {
      updatedSet.add(id);
    }
    dispatch(setAttendedAssetsList([...updatedSet]));
  };

  return (
    <>
      <Typography
        variant="body2"
        sx={{
          fontWeight: 600,
          color: "#666",
          mb: 1,
          ml: "31px",
          fontSize: "1.1rem",
        }}
      >
        {assetsList.length > 1 ? "Assets" : "Asset"}
      </Typography>
      <Grid container direction="column" spacing={0.5}>
        {!assetsList.length ? (
          <Typography
            sx={{
              fontWeight: 400,
              color: "#666",
              mb: 1,
              ml: "31px",
              fontSize: "0.887rem",
            }}
          >
            {t("NoAssetFound", { ns: ["AllTickets"] })}
          </Typography>
        ) : (
          assetsList.map(({ name, id }: { name: string; id: number }) => (
            <Grid item key={id}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={selectedList.includes(id)}
                    onChange={() => handleCheckboxChange(id)}
                    name={name}
                  />
                }
                label={
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 8 }}
                  >
                    <span>{name}</span>
                    {selectedList.includes(id) && (
                      <span
                        style={{
                          fontWeight: "400",
                          fontStyle: "italic",
                          color: "grey",
                        }}
                      >
                        {"(Attended)"}
                      </span>
                    )}
                  </div>
                }
              />
            </Grid>
          ))
        )}
      </Grid>
      {formErrors?.submit?.some((err: any) => err.field === "UnAttended") && (
        <Typography
          sx={{
            color: colors.common.red,
            fontSize: "0.75rem",
            ml: "5px",
          }}
        >
          {t("AttendingAllAssetsMandatory", { ns: ["AllTickets"] })}
        </Typography>
      )}
    </>
  );
};

export default AssetListCheckbox;
