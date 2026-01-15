import { useCallback } from "react";
import { debounce } from "@mui/material";

import { showToast } from "../../../../components/toast/Toast";
import { fetchAssetData } from "../../assets/providers/AssetRegisterProviders";

interface Config {
  showLoader?: boolean;
  showToastOn404?: boolean;
  errorMessage?: string;
  showToastOn500?: boolean;
}

const assetFetchOptions = () => {
  const fetchOptions = useCallback(
    debounce(
      async (
        query: string,
        endpoint: string,
        siteName: string,
        setOptions: (options: any) => void,
        setLoading: (loading: boolean) => void,
        config: Config = {
          showLoader: true,
          showToastOn404: true,
          showToastOn500: false,
          errorMessage: "No results found",
        }
      ) => {
        const {
          showLoader,
          showToastOn404,
          errorMessage = "No results found",
        } = config;

        showLoader && setLoading(true);
        setOptions([]);
        try {
          const response = await fetchAssetData(endpoint, query, siteName);
          if (response?.data) {
            setOptions(response?.data);
          } else {
            setOptions([]);
            if (showToastOn404) {
              showToast(errorMessage, "error");
            }
          }
        } catch (error) {
          setOptions([]);
          if (showToastOn404) {
            showToast("An error occurred", "error");
          }
        } finally {
          if (showLoader) setLoading(false);
        }
      },
      300
    ),
    []
  );

  return {
    fetchOptions,
  };
};

export default assetFetchOptions;
