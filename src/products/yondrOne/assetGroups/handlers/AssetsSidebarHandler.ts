import { useState, useEffect } from "react";
import { AssociatedAssets } from "../providers/AssetGroupsProviders";
import { useSelector } from "react-redux";
import { RootState } from "../../../../store/Store";

const AssetsSidebarHandler = ({ groupName, assetTypeId }: any) => {
  const defaultSite = useSelector((store: RootState) => store.appState);

  const [filteredItems, setFilteredItems] = useState([]);

  useEffect(() => {
    if (defaultSite?.defaultSiteID) {
      getAssociatedAssets();
    }
  }, [defaultSite?.defaultSiteID]);

  const getAssociatedAssets = () => {
    const payload = {
      assetTypeId: assetTypeId,
      groupCode: groupName,
      searchTerm: "",
      siteId: defaultSite?.defaultSiteID,
    };
    AssociatedAssets(payload).then((res: any) => {
      const associatedAssetWithIds = res?.data;
      setFilteredItems(associatedAssetWithIds);
    });
  };

  const handleAssetDetails = (assetId: number) => {
    if (assetId) {
      const route = `/${defaultSite?.defaultSite}/Maintenance/AssetDetails?assetId=${assetId}&siteName=${defaultSite?.defaultSite}`;
      window.open(route, "_blank");
    }
  };

  return {
    filteredItems,
    handleAssetDetails,
  };
};

export default AssetsSidebarHandler;
