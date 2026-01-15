import { Link as RouterLink } from "react-router-dom";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Stack from "@mui/material/Stack";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import { palette } from "../../theme/palette";
import { CustomSeparatorProps } from "./model/Breadcrumb";
import "./BreadCrumbs.scss";
import React from "react";
import BreadcrumbsHandler from "./handler/BreadcrumbsHandler";

export default function CustomSeparator({
  data,
  bgColor,
}: CustomSeparatorProps) {
  const colors = palette();
  const { handleBreadcrumbClick } = BreadcrumbsHandler();
  return (
    <Stack
      spacing={1}
      sx={{
        padding: "0px 0px 8px 0px",
        backgroundColor: bgColor ?? "#f5f5f5",
      }}
    >
      <Breadcrumbs aria-label="breadcrumb">
        {data?.map((breadcrumb, index) => (
          <span key={index}>
            {breadcrumb.isActive ? (
              <RouterLink
                className="breadcrumb-link"
                to={breadcrumb.parentPath}
                style={{ color: colors.grey[900], cursor: "pointer" }}
                onClick={handleBreadcrumbClick}
              >
                {breadcrumb.parent}
              </RouterLink>
            ) : (
              <span
                className="breadcrumb-text"
                style={{ color: colors.grey[900], cursor: "default" }}
              >
                {breadcrumb.parent}
              </span>
            )}
            {breadcrumb.children && breadcrumb.children.length > 0 && (
              <KeyboardArrowRightIcon
                sx={{ margin: "0px 8px -4px 8px" }}
                fontSize="small"
              />
            )}
            {breadcrumb.children &&
              breadcrumb.children.map((child, childIndex) => (
                <React.Fragment key={childIndex}>
                  {child.isActive ? (
                    <RouterLink
                      className="breadcrumb-link"
                      to={child.path}
                      style={{ color: colors.grey[900], cursor: "pointer" }}
                    >
                      {child.value}
                    </RouterLink>
                  ) : (
                    <span
                      className="breadcrumb-text"
                      style={{ color: colors.grey[500], cursor: "default" }}
                    >
                      {child.value}
                    </span>
                  )}
                  {childIndex !== breadcrumb.children.length - 1 && (
                    <KeyboardArrowRightIcon
                      sx={{ margin: "0px 8px -4px 8px" }}
                      fontSize="small"
                    />
                  )}
                </React.Fragment>
              ))}
          </span>
        ))}
      </Breadcrumbs>
    </Stack>
  );
}
