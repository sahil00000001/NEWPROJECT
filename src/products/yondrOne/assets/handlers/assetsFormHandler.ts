import { useSelector } from "react-redux";
import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";

import { RootState } from "../../../../store/Store";
import { showToast } from "../../../../components/toast/Toast";
import {
  AddAsset,
  ApprovalAsset,
  EditAsset,
  GetAssetById,
} from "../providers/AssetRegisterProviders";
import {
  ERROR,
  INITIALASSETDATES,
  INITIALASSETDETAILS,
  INITIALASSETOTHERS,
  SUCCESS,
  INITIALLOCATIONATTRIBUTE,
  INITIALCAPACITIESATTRIBUTE,
} from "../constants/AssetsConstants";

const assetVariationFactorsJson = [
  { id: 0, name: "N/A" },
  { id: 0.1, name: "0.1" },
  { id: 0.2, name: "0.2" },
  { id: 0.3, name: "0.3" },
  { id: 0.4, name: "0.4" },
  { id: 0.5, name: "0.5" },
  { id: 0.6, name: "0.6" },
  { id: 0.7, name: "0.7" },
  { id: 0.8, name: "0.8" },
  { id: 0.9, name: "0.9" },
  { id: 1, name: "1" },
  { id: 1.1, name: "1.1" },
  { id: 1.2, name: "1.2" },
  { id: 1.3, name: "1.3" },
  { id: 1.4, name: "1.4" },
  { id: 1.5, name: "1.5" },
  { id: 1.6, name: "1.6" },
  { id: 1.7, name: "1.7" },
  { id: 1.8, name: "1.8" },
  { id: 1.9, name: "1.9" },
  { id: 2, name: "2" },
  { id: 2.1, name: "2.1" },
  { id: 2.2, name: "2.2" },
  { id: 2.3, name: "2.3" },
  { id: 2.4, name: "2.4" },
];

const AssetFormHandler = ({ rowId, handleDrawerClose, updateList }: any) => {
  const { t } = useTranslation(["common", "assetregister"]);
  const permissions = useSelector((state: any) => state.appState.permissions);
  const defaultSite = useSelector((store: RootState) => store.appState);

  const [warningDialogOpen, setWarningDialogOpen] = useState<boolean>(false);
  const [isDirty, setIsDirty] = useState<boolean>(false);
  const [isFormValid, setIsFormValid] = useState<boolean>(false);
  const [approvalModalOpen, setApprovalModalOpen] = useState<boolean>(false);

  const [approvalApiData, setApprovalApiData] = useState<any>(null);

  const currentSiteId = useSelector(
    (store: RootState) => store?.appState?.currentSiteId
  );
  // const handleApprovalModalOpen = () => {
  //   setApprovalModalOpen(true);
  // };

  // const handleApprovalModalClose = () => {
  //   setApprovalModalOpen(false);
  // };
  const [assetDetailState, setAssetDetailState] = useState({
    isDirty: false,
    isValid: false,
  });
  const [assetConfigureDatesState, setAssetConfigureDatesState] = useState({
    isDirty: false,
    isValid: false,
  });
  const [assetOthersState, setAssetOthersState] = useState({
    isDirty: false,
    isValid: false,
  });
  const [assetLocationState, setAssetLocationState] = useState({
    isDirty: false,
    isValid: false,
  });
  const [assetConditionState, setAssetConditionState] = useState({
    isDirty: false,
    isValid: false,
  });
  const [assetSubmitData, setAssetSubmitData] = useState<any>();
  const [assetDetailsData, setAssetDetailsData] = useState<any>();
  const [assetOthersData, setAssetOthersData] = useState<any>();
  const [assetDatesData, setAssetDatesData] = useState<any>();
  const [assetLocationData, setAssetLocationData] = useState<any>();
  const [assetConditionData, setAssetConditionData] = useState<any>();
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);

  const handleCancelDialog = () => {
    setOpenDialog(false);
  };
  const handleDialogClose = () => {
    setOpenDialog(false);
  };
  const handleApprovalModalOpen = () => {
    setApprovalModalOpen(true);
  };
  const handleApprovalModalClose = () => {
    setApprovalModalOpen(false);
  };
  const dialogCancelContent = {
    title: t("header.title", { ns: ["assetregister"] }),
    content: t("header.content", { ns: ["assetregister"] }),
    cancel: t("cancelForm", { ns: ["assetregister"] }),
    ok: t("cancelOk", { ns: ["assetregister"] }),
  };
  function formatDateString(dateString: string) {
    if (!dateString) return null;
    const divider = dateString.includes("/") ? "/" : " ";
    const [monthName, year] = dateString.split(divider);
    return monthName + " " + year;
  }
  const getAssetById = () => {
    GetAssetById(rowId).then((res: any) => {
      setAssetDetailsData({
        assetId: res?.data?.id,
        assetName: res?.data?.assetName,
        parentAssetId: res?.data?.parentAssetId,
        categoryId: res?.data?.categoryId,
        plantType: res?.data?.plantType,
        assetTypeId: res?.data?.assetTypeId,
        siteAssetAlias: res?.data?.siteAssetAlias,
        clientAssetAlias: res?.data?.clientAssetAlias,
        description: res?.data?.description,
        comments: res?.data?.comments || null,
        // isParent: res?.data?.isParent,
        manufacturerId: res?.data?.manufacturerId,
        status: res?.data?.status,
        sku: res?.data?.sku,
        isClientAsset: res?.data?.isClientAsset,
        quantity: res?.data?.quantity,
        hasRefrigerant: res?.data?.hasRefrigerant ?? false,
      });

      setAssetOthersData({
        expectedLifeCycleInYears: res?.data?.expectedLifeCycleInYears,
        replacementYear: formatDateString(res?.data?.replacementYear),
        varFactorExtEnv: res?.data?.varFactorExtEnv,
        varFactorIntEnv: res?.data?.varFactorIntEnv,
        varFactorTech: res?.data?.varFactorTech,
        varFactorHrsOperation: res?.data?.varFactorHrsOperation,
        varFactorMaint: res?.data?.varFactorMaint,
        adjustedYearOfReplacement: res?.data?.adjustedYearOfReplacement,
        additionalComments: "",
      });

      setAssetDatesData({
        warrantyStartDate: res?.data?.warrantyStartDate,
        warrantyEndDate: res?.data?.warrantyEndDate,
        installDate: res?.data?.installDate,
        deactivedDate: res?.data?.deactivedDate,
      });
      setAssetLocationData({
        locationId:
          res?.data?.locationName === "location" ? null : res?.data?.locationId,
        locationName:
          res?.data?.locationName === "location"
            ? null
            : res?.data?.locationName,
        building:
          res?.data?.locationName === "location"
            ? null
            : res?.data?.buildingName,
        floor:
          res?.data?.locationName === "location" ? null : res?.data?.floorName,
        room:
          res?.data?.locationName === "location" ? null : res?.data?.roomName,
      });
      setAssetConditionData({
        assetConditionId: res?.data?.assetConditionId,
        assetPurchasePrice: res?.data?.assetPurchasePrice,
        annualisedFailureRate: res?.data?.annualisedFailureRate,
        modelNo: res?.data?.modelNo,
        serialNumber: res?.data?.serialNumber,
        refrigerantTypeId: res?.data?.refrigerantTypeId,
        capacityTypeId: res?.data?.capacityTypeId,
        capacityMetricId: res?.data?.capacityMetricId,
        capacity: res?.data?.capacity,
        cobReferenceCode: res?.data?.cobReferenceCode,
        assetRating: res?.data?.assetRating,
      });
    });
  };

  const handleAssetDetailsFormStateChange = useCallback(
    (formState: {
      isValid: boolean;
      errors: Record<string, any>;
      isDirty: boolean;
    }) => {
      setAssetDetailState({
        isDirty: formState?.isDirty,
        isValid: formState?.isValid,
      });
    },
    []
  );

  const handleAssetOtherFormStateChange = useCallback(
    (formState: {
      isValid: boolean;
      errors: Record<string, any>;
      isDirty: boolean;
    }) => {
      setAssetOthersState({
        isDirty: formState?.isDirty,
        isValid: formState?.isValid,
      });
    },
    []
  );

  const handleAssetStatusFormStateChange = useCallback(
    (_formState: {
      isValid: boolean;
      errors: Record<string, any>;
      isDirty: boolean;
    }) => {},
    []
  );

  const handleAssetLocationFormStateChange = useCallback(
    (formState: {
      isValid: boolean;
      errors: Record<string, any>;
      isDirty: boolean;
    }) => {
      setAssetLocationState({
        isDirty: formState?.isDirty,
        isValid: formState?.isValid,
      });
    },
    []
  );

  const handleAssetConditionFormStateChange = useCallback(
    (formState: {
      isValid: boolean;
      errors: Record<string, any>;
      isDirty: boolean;
    }) => {
      setAssetConditionState({
        isDirty: formState?.isDirty,
        isValid: formState?.isValid,
      });
    },
    []
  );

  const handleAssetDateFormStateChange = useCallback(
    (formState: {
      isValid: boolean;
      errors: Record<string, any>;
      isDirty: boolean;
    }) => {
      setAssetConfigureDatesState({
        isDirty: formState?.isDirty,
        isValid: formState?.isValid,
      });
    },
    []
  );

  const handleCancelClick = () => {
    if (isDirty) {
      setOpenDialog(true);
    } else {
      setDrawerOpen(false);
    }
  };

  const handleSubmitApproval = () => {
    ApprovalAsset(approvalApiData).then((res: any) => {
      if (res?.status === 201 || res?.status === 200) {
        showToast(
          t("AssetCreatedforApproval", { ns: ["assetregister"] }),

          SUCCESS
        );

        handleDrawerClose();

        updateList();
      } else if (res === undefined) {
        showToast(t("Unauthorized", { ns: ["assetregister"] }), ERROR);
      } else {
        showToast(t("AssetNotCreated", { ns: ["assetregister"] }), ERROR);
      }
    });
  };

  const onSubmit = () => {
    const formatAdjustedDate = (
      date: string | Date | undefined
    ): string | null => {
      if (!date) return null;

      const localDate = new Date(date);
      const timezoneOffset = localDate.getTimezoneOffset() * 60000;
      const adjustedDate = new Date(localDate.getTime() - timezoneOffset);

      return adjustedDate.toISOString().split("T")[0];
    };

    const payload = {
      id: assetSubmitData?.assetId,
      assetName: assetSubmitData?.assetName,
      description: assetSubmitData?.description
        ? assetSubmitData?.description
        : null,
      categoryId: assetSubmitData?.categoryId,
      parentAssetId: assetSubmitData?.parentAssetId
        ? assetSubmitData?.parentAssetId
        : null,
      siteAssetAlias: assetSubmitData?.siteAssetAlias
        ? assetSubmitData?.siteAssetAlias
        : null,
      clientAssetAlias: assetSubmitData?.clientAssetAlias
        ? assetSubmitData?.clientAssetAlias
        : null,
      assetTypeId: assetSubmitData?.assetTypeId,
      locationId: assetSubmitData?.locationId,
      assetPurchasePrice:
        Number(assetSubmitData?.assetPurchasePrice) === 0
          ? null
          : Number(assetSubmitData?.assetPurchasePrice),
      assetRating: assetSubmitData?.assetRating,
      refrigerantQtyKg: null,
      refrigerantTypeId: assetSubmitData?.refrigerantTypeId,
      capacityTypeId: assetSubmitData?.capacityTypeId
        ? assetSubmitData?.capacityTypeId
        : null,
      capacity: assetSubmitData?.capacity,
      capacityMetricId: assetSubmitData?.capacityMetricId
        ? assetSubmitData?.capacityMetricId
        : null,
      manufacturerId: assetSubmitData?.manufacturerId,
      modelNo: assetSubmitData?.modelNo || null,
      serialNumber: assetSubmitData?.serialNumber || null,
      warrantyStartDate: assetSubmitData?.warrantyStartDate
        ? formatAdjustedDate(assetSubmitData?.warrantyStartDate)
        : null,
      warrantyEndDate: assetSubmitData?.warrantyEndDate
        ? formatAdjustedDate(assetSubmitData?.warrantyEndDate)
        : null,
      installDate: assetSubmitData?.installDate
        ? formatAdjustedDate(assetSubmitData?.installDate)
        : null,
      deactivedDate: assetSubmitData?.deactivedDate
        ? formatAdjustedDate(assetSubmitData?.deactivedDate)
        : null,
      annualisedFailureRate: assetSubmitData?.annualizedFailureRate || 0,
      expectedLifeCycleInYears:
        Number(assetSubmitData?.expectedLifeCycleInYears) === 0
          ? null
          : Number(assetSubmitData?.expectedLifeCycleInYears),
      replacementYear: assetSubmitData?.replacementYear
        ? new Date(assetSubmitData?.replacementYear).toLocaleString("en-US", {
            month: "long",
            year: "numeric",
          })
        : null,
      status: assetSubmitData?.status,
      comments: assetSubmitData?.comments,
      siteName: defaultSite?.defaultSite,
      plantType: assetSubmitData?.plantType || null,
      assetConditionId: assetSubmitData?.assetConditionId,
      varFactorExtEnv: assetSubmitData?.varFactorExtEnv
        ? assetSubmitData?.varFactorExtEnv
        : null,
      varFactorIntEnv: assetSubmitData?.varFactorIntEnv
        ? assetSubmitData?.varFactorIntEnv
        : null,
      varFactorTech: assetSubmitData?.varFactorTech
        ? assetSubmitData?.varFactorTech
        : null,
      varFactorHrsOperation: assetSubmitData?.varFactorHrsOperation
        ? assetSubmitData?.varFactorHrsOperation
        : null,
      varFactorMaint: assetSubmitData?.varFactorMaint
        ? assetSubmitData?.varFactorMaint
        : null,
      // isParent:
      //   assetSubmitData.parentAssetId === "" ? true : assetSubmitData?.isParent,
      sku: assetSubmitData?.sku ? assetSubmitData?.sku : null,
      isClientAsset: assetSubmitData?.isClientAsset,
      // QUANTITY IS ALREADY PROPERLY INCLUDED - Perfect!
      quantity: assetSubmitData?.quantity
        ? Number(assetSubmitData?.quantity)
        : null,
      hasRefrigerant: assetSubmitData?.hasRefrigerant ?? false,
    };
    // You can customize these conditions based on your business rules
    // const needsApproval = true;
    const needsApproval = permissions?.Engineer?.read;
    if (needsApproval) {
      handleApprovalModalOpen();
      const approvalPayload = {
        SiteId: currentSiteId,
        WorkflowName: "AssetApproval",
        Title: assetSubmitData?.assetName,
        Description: null,
        FormVariables: [
          {
            FormVariableName: "Id",
            VariableType: "String",
            VariableValue: assetSubmitData?.assetId
              ? String(assetSubmitData?.assetId)
              : null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "Asset",
            VariableType: "String",
            VariableValue: assetSubmitData?.assetName,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "Category",
            VariableType: "String",
            VariableValue: assetSubmitData?.categoryId
              ? String(assetSubmitData?.categoryId)
              : null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "ChildAsset",
            VariableType: "String",
            VariableValue: assetSubmitData?.parentAssetId
              ? String(assetSubmitData?.parentAssetId)
              : null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "AssetType",
            VariableType: "String",
            VariableValue: assetSubmitData?.assetTypeId
              ? String(assetSubmitData?.assetTypeId)
              : null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "PlantType",
            VariableType: "String",
            VariableValue: assetSubmitData?.plantType || null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "Description",
            VariableType: "String",
            VariableValue: assetSubmitData?.description || null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "ClientAssetAlias",
            VariableType: "String",
            VariableValue: assetSubmitData?.clientAssetAlias || null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "SiteAssetAlias",
            VariableType: "String",
            VariableValue: assetSubmitData?.siteAssetAlias || null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "LocationId",
            VariableType: "String",
            VariableValue: assetSubmitData?.locationId
              ? String(assetSubmitData?.locationId)
              : null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "SiteName",
            VariableType: "String",
            VariableValue: defaultSite?.defaultSite,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "AssetCondition",
            VariableType: "String",
            VariableValue: assetSubmitData?.assetConditionId
              ? String(assetSubmitData?.assetConditionId)
              : null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "ModelNo",
            VariableType: "String",
            VariableValue: assetSubmitData?.modelNo || null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "SerialNumber",
            VariableType: "String",
            VariableValue: assetSubmitData?.serialNumber || null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "RefrigerantType",
            VariableType: "String",
            VariableValue: assetSubmitData?.refrigerantTypeId
              ? String(assetSubmitData?.refrigerantTypeId)
              : null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "AssetPurchasePrice",
            VariableType: "String",
            VariableValue: assetSubmitData?.assetPurchasePrice
              ? String(assetSubmitData?.assetPurchasePrice)
              : null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "AssetRating",
            VariableType: "String",
            VariableValue: assetSubmitData?.assetRating
              ? String(assetSubmitData?.assetRating)
              : null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "InstallDate",
            VariableType: "String",
            VariableValue: assetSubmitData?.installDate
              ? formatAdjustedDate(assetSubmitData?.installDate)
              : null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "RefrigerantQtyKg",
            VariableType: "String",
            VariableValue: assetSubmitData?.refrigerantQtyKg
              ? String(assetSubmitData?.refrigerantQtyKg)
              : null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "CapacityMetric",
            VariableType: "String",
            VariableValue: assetSubmitData?.capacityMetricId
              ? assetSubmitData?.capacityMetricId
              : null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "CapacityType",
            VariableType: "String",
            VariableValue: assetSubmitData?.capacityTypeId || null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "Capacity",
            VariableType: "String",
            VariableValue: assetSubmitData?.capacity || null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "Manufacturer",
            VariableType: "String",
            VariableValue: assetSubmitData?.manufacturerId
              ? String(assetSubmitData?.manufacturerId)
              : null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "Status",
            VariableType: "String",
            VariableValue: assetSubmitData?.status
              ? String(assetSubmitData?.status)
              : null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "DeActiveDate",
            VariableType: "String",
            VariableValue: assetSubmitData?.deactivedDate
              ? formatAdjustedDate(assetSubmitData?.deactivedDate)
              : null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "WarrantyStartDate",
            VariableType: "String",
            VariableValue: assetSubmitData?.warrantyStartDate
              ? formatAdjustedDate(assetSubmitData?.warrantyStartDate)
              : null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "WarrantyEndDate",
            VariableType: "String",
            VariableValue: assetSubmitData?.warrantyEndDate
              ? formatAdjustedDate(assetSubmitData?.warrantyEndDate)
              : null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "Comments",
            VariableType: "String",
            VariableValue: assetSubmitData?.comments || null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "ExpectedLifeCycleInYears",
            VariableType: "String",
            VariableValue: assetSubmitData?.expectedLifeCycleInYears
              ? String(assetSubmitData?.expectedLifeCycleInYears)
              : null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "ReplacementOfYear",
            VariableType: "String",
            VariableValue: assetSubmitData?.replacementYear
              ? formatAdjustedDate(assetSubmitData?.replacementYear)
              : null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "UnitType",
            VariableType: "String",
            VariableValue: assetSubmitData?.unitType
              ? String(assetSubmitData?.unitType)
              : null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "ReferenceCode",
            VariableType: "String",
            VariableValue: assetSubmitData?.cobReferenceCode
              ? String(assetSubmitData?.cobReferenceCode)
              : null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "VarFactorExtEnv",
            VariableType: "String",
            VariableValue: assetSubmitData?.varFactorExtEnv
              ? String(assetSubmitData?.varFactorExtEnv)
              : null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "VarFactorIntEnv",
            VariableType: "String",
            VariableValue: assetSubmitData?.varFactorIntEnv
              ? String(assetSubmitData?.varFactorIntEnv)
              : null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "VarFactorHrsOperation",
            VariableType: "String",
            VariableValue: assetSubmitData?.varFactorHrsOperation
              ? String(assetSubmitData?.varFactorHrsOperation)
              : null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "VarFactorMaint",
            VariableType: "String",
            VariableValue: assetSubmitData?.varFactorMaint
              ? String(assetSubmitData?.varFactorMaint)
              : null,
            VariableValueInfo: "",
          },
          {
            FormVariableName: "VarFactorTech",
            VariableType: "String",
            VariableValue: assetSubmitData?.varFactorTech
              ? String(assetSubmitData?.varFactorTech)
              : null,
            VariableValueInfo: "",
          },
        ],
      };
      setApprovalApiData(approvalPayload);

      return;
    }

    if (assetSubmitData?.assetId === 0) {
      AddAsset(payload)
        .then((res: any) => {
          if (res?.status === 201 || res?.status === 200) {
            showToast(t("AssetCreated", { ns: ["assetregister"] }), SUCCESS);
            handleDrawerClose();
            updateList();
          } else if (res === undefined) {
            // TODO: Throw error
          }
        })
        .catch((error: any) => {
          if (error?.response?.status === 400) {
            showToast(error?.response?.data?.message, ERROR);
          } else if (error?.response?.status === 500) {
            showToast(t("AssetNotCreated", { ns: ["assetregister"] }), ERROR);
          } else if (error?.response?.status === 401) {
            showToast(t("Unauthorized", { ns: ["assetregister"] }), ERROR);
          }
        });
    } else {
      EditAsset(payload)
        .then((res: any) => {
          if (res?.status === 201 || res?.status === 200) {
            showToast(t("AssetUpdated", { ns: ["assetregister"] }), SUCCESS);
            handleDrawerClose();
            updateList();
          } else if (res === undefined) {
            // TODO: Throw error
          }
        })
        .catch((error: any) => {
          if (error?.response?.status === 400) {
            showToast(error?.response?.data?.message, ERROR);
          } else if (error?.response?.status === 500) {
            showToast(t("AssetNotCreated", { ns: ["assetregister"] }), ERROR);
          } else if (error?.response?.status === 401) {
            showToast(t("Unauthorized", { ns: ["assetregister"] }), ERROR);
          }
        });
    }
  };

  useEffect(() => {
    if (rowId > 0) {
      getAssetById();
    } else {
      setAssetDetailsData(INITIALASSETDETAILS);
      setAssetOthersData(INITIALASSETOTHERS);
      setAssetDatesData(INITIALASSETDATES);
      setAssetLocationData(INITIALLOCATIONATTRIBUTE);
      setAssetConditionData(INITIALCAPACITIESATTRIBUTE);
    }
  }, [rowId]);

  useEffect(() => {
    if (
      assetDetailState?.isDirty ||
      assetOthersState?.isDirty ||
      assetConfigureDatesState?.isDirty ||
      assetLocationState?.isDirty ||
      assetConditionState?.isDirty
    ) {
      setIsDirty(true);
    } else {
      setIsDirty(false);
    }
  }, [
    assetDetailState?.isDirty,
    assetOthersState?.isDirty,
    assetConfigureDatesState?.isDirty,
    assetLocationState?.isDirty,
    assetConditionState?.isDirty,
  ]);

  useEffect(() => {
    if (
      assetDetailState?.isValid &&
      assetLocationState?.isValid &&
      assetConditionState?.isValid &&
      assetConfigureDatesState?.isValid &&
      assetOthersState?.isValid
    ) {
      setIsFormValid(true);
    } else {
      setIsFormValid(false);
    }
  }, [
    assetDetailState?.isValid,
    assetOthersState?.isValid,
    assetConfigureDatesState?.isValid,
    assetLocationState?.isValid,
    assetConditionState?.isValid,
  ]);

  return {
    dialogCancelContent,
    assetLocationData,
    assetConditionData,
    assetSubmitData,
    drawerOpen,
    isDirty,
    isFormValid,
    openDialog,
    warningDialogOpen,
    assetVariationFactorsJson,
    assetDetailsData,
    assetDatesData,
    assetOthersData,
    handleAssetDateFormStateChange,
    handleAssetStatusFormStateChange,
    handleAssetOtherFormStateChange,
    handleCancelClick,
    setWarningDialogOpen,
    setAssetSubmitData,
    handleAssetLocationFormStateChange,
    onSubmit,
    handleDialogClose,
    handleCancelDialog,
    handleAssetDetailsFormStateChange,
    handleAssetConditionFormStateChange,
    approvalModalOpen,
    handleApprovalModalOpen,
    handleApprovalModalClose,
    handleSubmitApproval,
  };
};

export default AssetFormHandler;
