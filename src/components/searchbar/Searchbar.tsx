import {
  Autocomplete,
  Box,
  TextField,
  Typography,
  Popper,
  AutocompleteRenderGroupParams,
  InputAdornment,
  IconButton,
  Paper,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { palette } from "../../theme/palette";
import SearchIcon from "@mui/icons-material/Search";
import CloseIcon from "@mui/icons-material/Close";
import ErrorOutlineRoundedIcon from "@mui/icons-material/ErrorOutlineRounded";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTicket } from "@fortawesome/free-solid-svg-icons";
import DatasetIcon from "@mui/icons-material/Dataset";
import { useSearchbarHandler } from "./handlers/searchBarHandler";
import {
  SearchResult,
  SearchbarHandlerProps,
} from "./models/searchbarInterface";
import { HTMLAttributes, useState, useRef } from "react";
import { Search_Message } from "./constants/searchbarConstants";
import "./Searchbar.scss";

const colors = palette();

const StyledPopper = styled(Popper)({
  zIndex: 1500, // Higher than header z-index (1400) to appear above it
  "& .MuiAutocomplete-listbox": {
    maxHeight: "350px",
    overflow: "auto",
    borderRadius: "4px",
  },
  "& .MuiPaper-root": {
    zIndex: 1500, // Ensure Paper component is above header
  },
});

const scrollbarStyles = {
  overflowY: "auto",
  overflowX: "hidden",
  backgroundColor: colors.common.white,
  "&::-webkit-scrollbar": { width: "6px" },
  "&::-webkit-scrollbar-track": {
    background: colors.common.white,
    borderRadius: "3px",
  },
  "&::-webkit-scrollbar-thumb": {
    background: "white",
    borderRadius: "3px",
    "&:hover": { background: colors.grey[500] },
  },
  scrollbarWidth: "thin",
  scrollbarColor: colors.grey[300],
};

export default function Searchbar({}: SearchbarHandlerProps) {
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);
  const autocompleteRef = useRef<HTMLDivElement>(null);
  const {
    inputValue,
    options,
    showNoResults,
    currentSiteId,
    isOpen,
    handleInputChange,
    handleItemSelect,
    handleScroll,
    handleGroupScroll,
    handleBlur,
    handleFocus,
    splitDisplayText,
    setInputValue,
    ticketScrollRef,
    assetScrollRef,
    t,
  } = useSearchbarHandler();

  const handleMobileSearchClick = () => {
    setIsMobileExpanded(true);
  };
  const handleMobileClose = () => {
    setIsMobileExpanded(false);
    setInputValue("");
  };

const renderGroup = (params: AutocompleteRenderGroupParams) => {
  const isTicketGroup = params.group === "Ticket";
  const scrollRef = isTicketGroup ? ticketScrollRef : assetScrollRef;

    return (
      <Box key={params.key} sx={{ margin: 0 }}>
        <Box
          sx={{
            bgcolor: colors.grey[300],
            px: 1,
            py: 1,
            fontWeight: 500,
            fontSize: "0.85rem",
          }}
        >
          {isTicketGroup ? (
            <>
              <FontAwesomeIcon
                icon={faTicket}
                style={{
                  color: colors.orange.main,
                  marginRight: 8,
                  fontSize: "0.9rem",
                }}
              />
              {t("Tickets", { ns: ["search"] })}
            </>
          ) : (
            <>
              <DatasetIcon
                sx={{
                  color: colors.orange.main,
                  marginRight: 1,
                  fontSize: "1rem",
                  verticalAlign: "middle",
                }}
              />
              {t("Asset Codes", { ns: ["search"] })}
            </>
          )}
        </Box>

      <Box
        ref={(el: HTMLDivElement | null) => {
          if (el && scrollRef.current > 0) {
            el.scrollTop = scrollRef.current;
          }
        }}
        sx={{
          maxHeight: "160px",
          minHeight: "120px",
          ...scrollbarStyles,
        }}
        onScroll={handleGroupScroll(isTicketGroup)}
      >
        {params.children}
      </Box>
    </Box>
  );
};

  const CustomPopper = (props: any) => {
    return (
      <StyledPopper
        {...props}
        style={{
          ...props.style,
          width: autocompleteRef.current?.offsetWidth,
          zIndex: 1500, // Ensure it's above the header
        }}
        modifiers={[
          {
            name: "offset",
            options: {
              offset: [0, 2], // No gap between input and dropdown
            },
          },
          {
            name: "preventOverflow",
            options: {
              padding: 8,
              boundariesElement: "viewport",
            },
          },
        ]}
        placement="bottom-start"
      />
    );
  };

  const renderOption = (
    props: HTMLAttributes<HTMLLIElement>,
    option: SearchResult
  ) => {
    const { first, second } = splitDisplayText(option);

    return (
      <Box component="li" {...props} key={option.id}>
        <Typography
          variant="body2"
          sx={{ fontSize: "0.85rem", lineHeight: 1.4, wordBreak: "break-word" }}
        >
          <span style={{ color: colors.orange.main, fontWeight: 500 }}>
            {first}
          </span>
          <span style={{ color: colors.common.black, fontWeight: 400 }}>
            {second}
          </span>
        </Typography>
      </Box>
    );
  };

  const renderInput = (params: Parameters<typeof TextField>[0]) => (
    <TextField
      {...params}
      placeholder={t("searchHere", { ns: "search" })}
      variant="outlined"
      onBlur={handleBlur}
      onFocus={handleFocus}
      InputProps={{
        ...params.InputProps,
        startAdornment: (
          <InputAdornment position="start">
            <SearchIcon sx={{ color: colors.grey[400], fontSize: "1.2rem" }} />
          </InputAdornment>
        ),
        endAdornment: (
          <InputAdornment position="end" className="mobile-close-btn">
            <IconButton size="small" onClick={handleMobileClose}>
              <CloseIcon />
            </IconButton>
          </InputAdornment>
        ),
        sx: {
          height: "35px",
          backgroundColor: "white",
          border: "1px solid",
          borderColor: colors.grey[300],
          "& .MuiOutlinedInput-notchedOutline": { border: "none" },
        },
      }}
    />
  );

  const trimmedInput = inputValue.trim();
  const hasResults = options.length > 0;
  const shouldShowMinChars = trimmedInput.length > 0 && trimmedInput.length < 3;
  const shouldShowNoResults = showNoResults && trimmedInput.length >= 3;

  const shouldOpenResultsDropdown =
    isOpen && hasResults && trimmedInput.length >= 3;
  const shouldShowMessagePopper =
    isOpen && (shouldShowMinChars || shouldShowNoResults);

  return (
    <Box className="searchbar-wrapper">
      {/* Mobile Search Icon */}
      <IconButton
        className="mobile-search-icon"
        onClick={handleMobileSearchClick}
      >
        <SearchIcon />
      </IconButton>
      <Box
        className={`searchbar-container ${
          isMobileExpanded ? "mobile-expanded" : ""
        }`}
      >
        <Autocomplete<SearchResult, false, true, true>
          ref={autocompleteRef}
          freeSolo
          disableClearable={true}
          inputValue={inputValue}
          options={currentSiteId ? options : []}
          groupBy={(option: SearchResult) => option.type}
          getOptionLabel={(option: SearchResult | string) =>
            typeof option === "string"
              ? option
              : option.type === "Ticket"
              ? `${option.id}`
              : option.name.replace("-", "")
          }
          filterOptions={(x: SearchResult[]) => x}
          onInputChange={(_, value: string) => {
            if (currentSiteId) {
              handleInputChange(value);
            }
          }}
          onChange={(_, value: SearchResult | string | null) => {
            if (value && typeof value === "object") {
              console.log(value);
              handleItemSelect(value);
              setInputValue("");
              setIsMobileExpanded(false);
            }
          }}
          PopperComponent={CustomPopper}
          renderGroup={renderGroup}
          open={shouldOpenResultsDropdown}
          ListboxProps={{
            onScroll: handleScroll,
            sx: {
              padding: 0,
              "& .MuiAutocomplete-option": {
                padding: "12px 15px",
                margin: 0,
                borderBottom: "1px solid",
                borderBottomColor: colors.grey[300],
                minHeight: "auto",
                cursor: "pointer",
                lineHeight: 1.4,
                "&:last-child": { borderBottom: "none" },
              },
            },
          }}
          sx={{
            "& .MuiInputBase-root": {
              marginTop: "20px",
              marginLeft: "20px",
            },
          }}
          renderInput={renderInput}
          renderOption={renderOption}
        />

        {/* Custom Message Popper */}
        {shouldShowMessagePopper && (
          <Popper
            open={true}
            anchorEl={
              autocompleteRef.current?.querySelector("input") as HTMLElement
            }
            placement="bottom-start"
            style={{
              width: autocompleteRef.current?.offsetWidth,
              zIndex: 1500, // Higher than header z-index (1400) to appear above it
            }}
            modifiers={[
              {
                name: "offset",
                options: {
                  offset: [-35, 0], // No gap between input and message paper
                },
              },
            ]}
          >
            <Paper
              elevation={3}
              sx={{
                mt: 0, // No margin-top to remove gap
                borderRadius: "4px",
                border: "1px solid",
                borderColor: colors.grey[300],
                zIndex: 1500, // Ensure Paper component is above header
              }}
            >
              <Box
                sx={{
                  p: 2,
                  textAlign: "center",
                }}
              >
                {shouldShowNoResults ? (
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <ErrorOutlineRoundedIcon
                      sx={{
                        color: colors.grey[600],
                        fontSize: "1.2rem",
                        mr: 1,
                      }}
                    />
                    <Typography
                      variant="body2"
                      sx={{
                        color: colors.grey[600],
                        fontSize: "0.95rem",
                      }}
                    >
                      {t(Search_Message.M1, { ns: ["search"] })}
                    </Typography>
                  </Box>
                ) : (
                  <Typography
                    variant="body2"
                    sx={{
                      color: colors.grey[500],
                      fontSize: "0.85rem",
                      lineHeight: 1.4,
                    }}
                  >
                    {t(Search_Message.M2, { ns: ["search"] })}
                  </Typography>
                )}
              </Box>
            </Paper>
          </Popper>
        )}
      </Box>
    </Box>
  );
}
