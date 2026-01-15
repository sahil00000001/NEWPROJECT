import React from "react";
import { Button as MUIButton, SxProps, Theme } from "@mui/material";
import { palette } from "../../theme/palette";
import { CustomButtonProps } from "./modal/FormsInterface";
import { useThemeContext } from "../../theme/ThemeProvider";
const Button: React.FC<CustomButtonProps> = ({
  customStyle,
  label,
  variant,
  datatestid,
  ...props
}) => {
  const colors = palette();
  const { mode } = useThemeContext();
  const currentTheme =
    colors.FormButtonTheam[mode] || colors.FormButtonTheam.default;
  const defaultStyles: SxProps<Theme> = {
    textTransform: "none",
    borderRadius: "10px",
  };
  const combinedStyles = {
    ...defaultStyles,
    ...customStyle,
    ...(variant === "outlined" && {
      marginRight: "8px",
      color: "black",
      bgcolor: "white",
      borderColor: "text.primary",
      "&:hover": {
        color: "black",
        bgcolor: "white",
        borderColor: colors.common.black,
        boxShadow: 2,
      },
    }),
    ...(variant === "contained" && {
      backgroundColor: currentTheme.background,
      // color: currentTheme.text,
      "&:hover": {
        backgroundColor: currentTheme.background,
        boxShadow: 2,
      },
    }),
  } as SxProps<Theme>;
  return (
    <MUIButton
      data-testid={datatestid}
      sx={combinedStyles}
      variant={variant}
      {...props}
    >
      {label}
    </MUIButton>
  );
};

export default Button;
