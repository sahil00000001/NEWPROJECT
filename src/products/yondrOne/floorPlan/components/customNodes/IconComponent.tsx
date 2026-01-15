import React from "react";
import { SvgIconComponent } from "@mui/icons-material";

interface IconComponentProps {
  icon: SvgIconComponent;
  size?: string | number;
  color?: string;
}

const IconComponent: React.FC<IconComponentProps> = ({
  icon: Icon,
  size = "24px",
  color = "currentColor",
}) => {
  return <Icon sx={{ fontSize: size, color }} />;
};

export default IconComponent;
