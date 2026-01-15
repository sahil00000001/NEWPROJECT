import { useConfig } from "../../config/ConfigProvider";

const useUrlConfig = () => {
  const { config } = useConfig();
    const redirectToTicketDetails = (ticketId: number, siteName: string, isV2Ticket: boolean) => {
    if (!ticketId || !siteName) {
      return false;
    }
  
    const ticketDetailsURL = config?.ticketURL?.replace(
      "{defaultsite}",
      siteName
    );
    const url = `${ isV2Ticket ? ticketDetailsURL : config.ticketURLV1 }/${ticketId}?siteName=${siteName}`;
    window.open(url);
    return true;
  };
  const redirectToAssetDetails = (assetId: number, siteName: string) => {
    if (!assetId || !siteName) {
      return false;
    }
    const assetDetailsURL = config?.assetURL?.replace(
      "{defaultsite}",
      siteName
    );
    const url = `${assetDetailsURL}${assetId}&siteName=${siteName}`;
    window.open(url);
    return true;
  };

  const redirectToAssetLiveView = (assetId: number, siteName: string) => {
    if (!assetId || !siteName) {
      return false;
    }
    const assetLiveViewURL = config?.assetLiveViewUrlV2?.replace(
      "{defaultsite}",
      siteName
    );
    const url = `${assetLiveViewURL}${assetId}&siteName=${siteName}`;
    window.open(url, "_blank");
    return true;
  };

  return {
    redirectToAssetDetails,
    redirectToTicketDetails,
    redirectToAssetLiveView,
  };
};

export default useUrlConfig;
