import { useSelector } from "react-redux";
import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";

import { RootState } from "../../../../store/Store";
import { showToast } from "../../../../components/toast/Toast";
import {
  AddYNMSAsset,
  EditYNMSAsset,
  GetAssetById,
} from "../providers/YNMSAssetsRegisterProviders";
import {
  ERROR,
  INITIALASSETDETAILS,
  SUCCESS,
} from "../constants/YNMSAssetsConstants";

/**
 * Form handler for YNMS Asset Form
 * This manages the overall form state and submission
 */
const AssetFormHandler = ({ rowId, handleDrawerClose, updateList }: any) => {
  const { t } = useTranslation(["common", "assetregister", "ynms"]);

  const defaultSite = useSelector((store: RootState) => store.appState);

  const [warningDialogOpen, setWarningDialogOpen] = useState<boolean>(false);
  const [isDirty, setIsDirty] = useState<boolean>(false);
  const [isFormValid, setIsFormValid] = useState<boolean>(false);
  
  // SIMPLIFIED: Only need asset details state
  const [assetDetailState, setAssetDetailState] = useState({
    isDirty: false,
    isValid: false,
  });

  const [assetSubmitData, setAssetSubmitData] = useState<any>();
  const [assetDetailsData, setAssetDetailsData] = useState<any>();
  
  const [openDialog, setOpenDialog] = useState<boolean>(false);
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);

  const handleCancelDialog = () => {
    setOpenDialog(false);
  };
  
  const handleDialogClose = () => {
    setOpenDialog(false);
  };
  
  const dialogCancelContent = {
    title: t("header.title", { ns: ["assetregister"] }),
    content: t("header.content", { ns: ["assetregister"] }),
    cancel: t("cancelForm", { ns: ["assetregister"] }),
    ok: t("cancelOk", { ns: ["assetregister"] }),
  };

  // Load asset details (SKU not loaded)
  const getAssetById = () => {
    GetAssetById(rowId).then((res: any) => {
      setAssetDetailsData({
        assetId: res?.data?.id,
        assetName: res?.data?.assetName,
        categoryId: res?.data?.categoryId,
        assetTypeId: res?.data?.assetTypeId || null,
        siteAssetAlias: res?.data?.siteAssetAlias,
        clientAssetAlias: res?.data?.clientAssetAlias,
        description: res?.data?.description,
        comments: res?.data?.comments || null,
        status: res?.data?.status,
        // SKU NOT LOADED - will remain null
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

  const handleCancelClick = () => {
    if (isDirty) {
      setOpenDialog(true);
    } else {
      setDrawerOpen(false);
    }
  };

  const onSubmit = () => {
    // Validate required fields before submitting
    if (!assetSubmitData?.assetTypeId) {
      showToast(t("AssetTypeRequired", { ns: ["assetregister"] }), ERROR);
      return;
    }

    const payload = {
      id: assetSubmitData?.assetId,
      assetName: assetSubmitData?.assetName,
      description: assetSubmitData?.description || null,
      categoryId: assetSubmitData?.categoryId,
      assetTypeId: assetSubmitData?.assetTypeId,
      siteAssetAlias: assetSubmitData?.siteAssetAlias || null,
      clientAssetAlias: assetSubmitData?.clientAssetAlias || null,
      status: assetSubmitData?.status,
      comments: assetSubmitData?.comments || null,
      siteName: defaultSite?.defaultSite,
      sku: null, 
    };

    // CREATE
    if (assetSubmitData?.assetId === 0) {
      AddYNMSAsset(payload)
        .then((res: any) => {
          if (res?.status === 201 || res?.status === 200) {
            showToast(t("YNMSAssetCreated", { ns: ["ynms"] }), SUCCESS);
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
    // EDIT
    else {
      EditYNMSAsset(payload)
        .then((res: any) => {
          if (res?.status === 201 || res?.status === 200) {
            showToast(t("YNMSAssetUpdated", { ns: ["ynms"] }), SUCCESS);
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
    }
  }, [rowId]);

  // SIMPLIFIED: Only check asset detail state for dirty
  useEffect(() => {
    if (assetDetailState?.isDirty) {
      setIsDirty(true);
    } else {
      setIsDirty(false);
    }
  }, [assetDetailState?.isDirty]);

  // SIMPLIFIED: Only check asset detail state for validity (including assetTypeId)
  useEffect(() => {
    // Check if assetTypeId is selected before marking form as valid
    const hasAssetType = assetSubmitData?.assetTypeId !== null && 
                         assetSubmitData?.assetTypeId !== undefined;
    
    if (assetDetailState?.isValid && hasAssetType) {
      setIsFormValid(true);
    } else {
      setIsFormValid(false);
    }
  }, [assetDetailState?.isValid, assetSubmitData?.assetTypeId]);

  return {
    dialogCancelContent,
    assetSubmitData,
    drawerOpen,
    isDirty,
    isFormValid,
    openDialog,
    warningDialogOpen,
    assetDetailsData,
    handleCancelClick,
    setWarningDialogOpen,
    setAssetSubmitData,
    onSubmit,
    handleDialogClose,
    handleCancelDialog,
    handleAssetDetailsFormStateChange,
  };
};

export default AssetFormHandler;