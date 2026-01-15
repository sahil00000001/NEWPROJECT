import { useState } from "react";
import { useThemeContext } from "../../../../theme/ThemeProvider";
import { palette } from "../../../../theme/palette";
import { GetAssetDrawerDetails } from "../../providers/TicketsProvider";
import { useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { AssetData, AssetProperty } from "../../model/TicketsInterface";
import { setAssetDrawerDetails } from "../../redux/TicketsRedux";

const AssetDrawerHandler = () => {
  const { mode } = useThemeContext();
  const colors = palette();
  const currentTheme = colors.TabSection[mode] || colors.TabSection.default;
  const [isOpenAssetsModal, setIsOpenAssetsModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();

  const { id } = useParams();
  const handleOpenAssetsModal = () => {
    if (!isOpenAssetsModal && !isLoading) {
      getAssetDrawerDetails();
    }
  };
  const handleCloseAssetsModal = () => {
    setIsOpenAssetsModal(false);
  };
  const getRotatedButtonSx = (topPosition: number) => ({
    mt: -4,
    mr: -5,
    position: "fixed",
    top: topPosition,
    right: 32,
    zIndex: 1000,
    display: "none",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textTransform: "none",
    fontWeight: "bold",
    lineHeight: 1,
    padding: "4px 10px 4px 10px",
    boxShadow: "0 5px 3px rgba(244, 67, 54, 0.3)",
    minWidth: "auto",
    borderColor: currentTheme.text,
    backgroundColor: currentTheme.activeBGcolor,

    color: currentTheme.text,
    "&:hover": {
      backgroundColor: currentTheme.activeBGcolor,
      borderColor: currentTheme.text,
    },
    ".rotated-text": {
      transform: "rotate(-90deg)",
      whiteSpace: "nowrap",
      transformOrigin: "center",
      height: "100px",
      width: "20px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    },
  });

  function convertAssetDataToArray(assetData: AssetData) {
    const filtered = Object.fromEntries(
      Object.entries(assetData).filter(
        ([key]) => key !== "id" && key !== "approval"
      )
    );

    if (!filtered || typeof filtered !== "object" || Array.isArray(filtered)) {
      return [];
    }

    try {
      return Object.entries(filtered).map(
        ([key, value]: [string, AssetProperty]) => ({
          fieldName: key, // keep the original key
          ...value,
        })
      );
    } catch (error) {
      console.error("Error converting asset data to array:", error);
      return [];
    }
  }

  const getAssetDrawerDetails = async () => {
    setIsLoading(true);
    try {
      const response = await GetAssetDrawerDetails(Number(id));
      if (response?.data) {
        dispatch(setAssetDrawerDetails(response.data));
        setIsOpenAssetsModal(true);
      } else {
        console.warn("No asset data received from API");
      }
    } catch (error) {
      console.error("Error fetching asset drawer details:", error);
      // Optionally show an error toast or handle the error case
    } finally {
      setIsLoading(false);
    }
  };
  return {
    handleOpenAssetsModal,
    handleCloseAssetsModal,
    convertAssetDataToArray,
    isOpenAssetsModal,
    isLoading,
    getRotatedButtonSx,
    getAssetDrawerDetails,
  };
};

export default AssetDrawerHandler;
