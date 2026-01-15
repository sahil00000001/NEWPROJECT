import { Box, Chip, Grid } from "@mui/material";
import React from "react";
import {
  ACTIVE,
  ASSET_DOCUMENTATION,
  BUSINESS_CRITICAL,
  CRITICAL,
  DOCUMENTATION_LINK,
  ERROR,
  IN_ACTIVE,
  NON_CRITICAL,
  NON_STATUARY,
  PURCHASE_PRICE,
  STATUARY,
  STATUTORY_COMPLIANCE,
  SUCCESS,
  PARENT_ASSET_ID,
  DATE_FIELDS,
  PARENT_ASSET,
  INACTIVE,
  UPDATED_DATE,
} from "../../constants/AssetsConstants";
import "./gridSection.scss";
import { GridSectionProps } from "../../modal/AssetsInterface";
import { FormattedDateTimeGrid } from "../../../../../components/DateDropDown/DateDropDown";
import { palette } from "../../../../../theme/palette";
import { useSelector } from "react-redux";

const GridSection: React.FC<GridSectionProps> = ({
  items,
  currencySymbol,
  spacing = { xs: 2, md: 2 },
  columns = { xs: 4, sm: 4, md: 16 },
  itemWidth = { xs: 2, sm: 4, md: 4 },
}) => {
  const colors = palette();
  const defaultSite = useSelector((store: any) => store.appState?.defaultSite);
  return (
    <>
      <Box sx={{ flexGrow: 1, padding: 2 }}>
        <Grid container spacing={spacing} columns={columns}>
          {items?.map((item, index) => (
            <Grid
              item
              xs={itemWidth.xs}
              sm={itemWidth.sm}
              md={itemWidth.md}
              key={index}
              sx={{
                padding: 1.5,
              }}
            >
              <div className="" style={{ fontWeight: "bold" }}>
                {item.label === STATUTORY_COMPLIANCE
                  ? "Statutory"
                  : item.label === "Assets Condition"
                  ? "Asset Condition"
                  : item.label === "Model No"
                  ? "Model Number"
                  : item.label === "Sku"
                  ? "EAN/SKU"
                  : item.label === PARENT_ASSET_ID
                  ? null
                  : item.label !== PARENT_ASSET
                  ? item.label
                  : item.label === PARENT_ASSET
                  ? PARENT_ASSET
                  : null}
              </div>

              <div
                className={``}
                style={{
                  fontSize: "14px",
                  width: "220px",
                  whiteSpace: "normal",
                  wordWrap: "break-word",
                }}
              >
                {item.label !== PARENT_ASSET &&
                  item.label !== PARENT_ASSET_ID &&
                  (item.value === ACTIVE || item.value === IN_ACTIVE ? (
                    <Chip
                      label={item?.value === ACTIVE ? ACTIVE : INACTIVE}
                      color={item?.value === ACTIVE ? SUCCESS : ERROR}
                    />
                  ) : item?.label === STATUTORY_COMPLIANCE ? (
                    <Chip
                      label={item?.value ? STATUARY : NON_STATUARY}
                      color={item?.value ? ERROR : SUCCESS}
                    />
                  ) : item?.label === BUSINESS_CRITICAL ? (
                    <Chip
                      label={item?.value ? CRITICAL : NON_CRITICAL}
                      color={item?.value ? ERROR : SUCCESS}
                    />
                  ) : item.value && DATE_FIELDS.includes(item?.label) ? (
                    <span>
                      <FormattedDateTimeGrid
                        date={item?.value}
                        showTime={item?.label === UPDATED_DATE ? true : false}
                      />
                    </span>
                  ) : item.label === ASSET_DOCUMENTATION ? (
                    <a
                      href={DOCUMENTATION_LINK + item?.value}
                      target="_blank"
                      style={{
                        color: colors.common.orange,
                        textDecoration: "none",
                      }}
                    >
                      {item?.value}
                    </a>
                  ) : item.label === PURCHASE_PRICE ? (
                    `${currencySymbol} ${item.value}`
                  ) : item.label === "Additional Costs" ? (
                    <div>
                      <span
                        className="additionalCostscontainer"
                        style={{
                          textDecoration: "underline dotted",
                          // cursor: "pointer",
                        }}
                      >
                        {Number(
                          item.value.reduce(
                            (sum: number, num: any) => sum + num.additionalCost,
                            0
                          )
                        ) > 0
                          ? `${currencySymbol} ${Number(
                              item.value.reduce(
                                (sum: number, num: any) =>
                                  sum + num.additionalCost,
                                0
                              )
                            ).toFixed(2)}`
                          : `${currencySymbol} 0`}
                      </span>
                      <table
                        style={{ display: "none" }}
                        className="additionalCostsTable"
                      >
                        <tr>
                          <th>Ticket</th>
                          <th>Cost</th>
                        </tr>
                        {item.value.map((pair: any) => (
                          <tr>
                            <td>
                              <a
                                style={{ color: "blue" }}
                                href={"" + pair.ticketId}
                              >
                                {pair.ticketId}
                              </a>
                            </td>
                            <td>{pair.additionalCost}</td>
                          </tr>
                        ))}
                      </table>
                    </div>
                  ) : item.value ? (
                    item.value
                  ) : (
                    ""
                  ))}
                {item.label === PARENT_ASSET && (
                  <a
                    href={`/${defaultSite}/assets/assetDetails/${
                      items.find((item) => item.label === PARENT_ASSET_ID)
                        ?.value
                    }`}
                    target="_self"
                    style={{
                      textDecoration: "none",
                      cursor: "pointer",
                      color: colors.common.orange,
                    }}
                  >
                    {item?.value}
                  </a>
                )}
              </div>
            </Grid>
          ))}
        </Grid>
      </Box>
    </>
  );
};

export default GridSection;
