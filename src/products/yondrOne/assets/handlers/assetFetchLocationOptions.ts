import { useCallback } from "react";
import { debounce } from "@mui/material";

import { fetchAssetData } from "../providers/AssetRegisterProviders";
import { showToast } from "../../../../components/toast/Toast";

interface Config {
  showLoader?: boolean;
  showToastOn404?: boolean;
  errorMessage?: string;
}

const assetFetchLocationOption = () => {
  const assetFetchLocationOption = useCallback(
    debounce(
      async (
        query: string,
        endpoint: string,
        siteName: string,
        setLocationOptions: (options: any) => void,
        setLoading: (loading: boolean) => void,
        config: Config = {
          showLoader: true,
          showToastOn404: true,
          errorMessage: "No results found",
        }
      ) => {
        const {
          showLoader,
          showToastOn404,
          errorMessage = "No results found",
        } = config;
        showLoader && setLoading(true);

        try {
          const response = await fetchAssetData(endpoint, query, siteName);
          if (response?.data) {
            setLocationOptions(response?.data);
          } else {
            setLocationOptions([]);
            if (showToastOn404) {
              showToast(errorMessage, "error");
            }
          }
        } catch (error) {
          setLocationOptions([]);
          if (showToastOn404) {
            showToast("An error occurred", "error");
          }
        } finally {
          if (showLoader) setLoading(false);
        }
      },
      500
    ),
    []
  );

  return {
    assetFetchLocationOption,
  };
};

export default assetFetchLocationOption;
