import {
  Box,
  Divider,
  IconButton,
  InputAdornment,
  TextField,
  Typography,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import { palette } from "../../../../theme/palette";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import { useEffect, useState } from "react";
import SearchIcon from "@mui/icons-material/Search";
import { Assets } from "../model/FormInterface";
import AssetsSidebarHandler from "../handlers/AssetsSidebarHandler";
import CustomTooltip from "../../../../components/Tooltip/portalTooltip";

const AssetsSidebar: React.FC<any> = ({
  handleClose,
  assetGroupName,
  assetTypeId,
}: any) => {
  const { t } = useTranslation(["common", "assetGroups", "home"]);
  const colors = palette();
  const iconColor = colors.common.orange;
  const nameTextLimit = 20;
  const [searchKeyword, setSearchKeyword] = useState("");
  const { filteredItems , handleAssetDetails } = AssetsSidebarHandler({groupName:assetGroupName,assetTypeId});

  useEffect(() => {
    filteredItems?.filter((asset: any) => {
      return searchKeyword
        .toLowerCase()
        .split(" ")
        .some((keyword) => asset?.name?.toLowerCase().includes(keyword));
    });
  }, [filteredItems]);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchKeyword(
      event.target.value.replace(/^\s+|\s{2,}|\s+$/g, (_, offset) =>
        offset === 0 ? "" : " "
      )
    );
  };
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflow: "hidden",
        backgroundColor: colors.common.white,
      }}
    >
      <Box
        sx={{
          display: "flex",
          backgroundColor: colors.grey[1000],
          justifyContent: "space-between",
          alignItems: "center",
          padding: "16px 13px 13px 13px",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {" "}
          <AddIcon sx={{ color: iconColor }} />
          <Typography sx={{ fontWeight: "bold" }}>{assetGroupName}</Typography>
        </Box>
        <IconButton onClick={handleClose}>
          <CloseIcon />
        </IconButton>
      </Box>
      <Divider />
      <Box
        sx={{
          height: "70px",
          padding: "15px 13px",
        }}
      >
        <TextField
          variant="outlined"
          size="small"
          fullWidth
          value={searchKeyword}
          onChange={handleSearchChange}
          placeholder={t("searchAssetsPlaceholder", { ns: "search" })}
          data-testId="searchbar"
          sx={{
            "& .MuiOutlinedInput-root": {
              height: "50",
              "&:hover .MuiOutlinedInput-notchedOutline": {
                borderColor: colors.grey[500],
              },
              "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                borderColor: colors.grey[400],
              },
            },
            "& .MuiInputBase-input": {
              fontSize: "1rem",
              scrollbarWidth: "thin",
              "@media (max-width: 600px)": {
                fontSize: "0.85rem",
              },
            },
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
            endAdornment: searchKeyword ? (
              <InputAdornment position="end">
                <IconButton
                  size="small"
                  onClick={() => {
                    setSearchKeyword("");
                  }}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            ) : null,
          }}
        />
      </Box>
      <Divider />
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          overflowY: "auto",
        }}
      >
        {filteredItems
          ?.filter((asset: Assets) => {
            return asset?.name
              ?.toLowerCase()
              .includes(searchKeyword.trim().toLowerCase());
          })
          ?.map((asset: Assets) => (
            <>
              <Box
                sx={{
                  padding: "16px 20px",
                  "&:hover": {
                    backgroundColor: colors.grey[300],
                  },
                }}
              >
                <Box
                  sx={{
                    cursor: "pointer",
                    color: colors.common.orange,
                  }}
                  onClick={(_e) => {
                    handleAssetDetails(asset?.id);
                  }}
                >
                  {(asset?.name?.length > nameTextLimit && (
                    <CustomTooltip value={asset?.name}>
                      <Typography
                        sx={{
                          textOverflow: "ellipsis",
                          overflow: "hidden",
                        }}
                      >
                        {asset?.name}
                      </Typography>
                    </CustomTooltip>
                  )) ||
                    asset?.name}
                </Box>
              </Box>
              <Divider />
            </>
          ))}
      </Box>
    </Box>
  );
};

export default AssetsSidebar;
