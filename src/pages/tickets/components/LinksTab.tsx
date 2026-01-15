import { 
  Box, 
  Typography, 
} from "@mui/material";
import { useEffect } from "react";
import linksTabHandler from "../handlers/linksTabHandler";
import CostStaticTable from "./costs/CostTable";
import { palette } from "../../../theme/palette";
import NoDataFound from "./NoDataFound";

export default function Link({
  id,
  initialFormData,
  Greyout,
  formatDate,
}: any) {
  const { 
    LinkData, 
    columns,
    rawLinkData,
  } = linksTabHandler({
    id,
    initialFormData,
  });

  const tableData = LinkData || [];
  const colors = palette();

  useEffect(() => {
    const handleLinkClick = (e: Event) => {
      const target = e.target as HTMLTableCellElement;
      if (target.tagName === 'TD' && target.cellIndex === 0) { 
        const linkText = target.textContent || '';
        if (linkText && linkText !== 'No link' && linkText.startsWith('http')) {
          window.open(linkText, '_blank');
        }
      }
    };

    const table = document.querySelector('table');
    if (table) {
      table.addEventListener('click', handleLinkClick);
      return () => table.removeEventListener('click', handleLinkClick);
    }
  }, [tableData]);

  const processedTableData = tableData.map((row: any) => {
    const originalLink = row.linkRaw || row.link || '';
    const originalDescription = row.descriptionRaw || row.description || '';
    
    return {
      ...row,
      linkDisplay: (
        <Typography
          variant="body2"
          sx={{
            color: colors.orange.main,
            textDecoration: "none",
            cursor: "pointer",
            wordBreak: "break-all",
            overflowWrap: "break-word",
            whiteSpace: "normal",
            display: "block",
            "&:hover": { textDecoration: "underline" },
          }}
          component="a"
          href={originalLink}
          target="_blank"
          rel="noopener noreferrer"
        >
          {originalLink || "No link"}
        </Typography>
      ),
      descriptionDisplay: (
        <Typography
          variant="body2"
          sx={{
            wordBreak: "break-all",
            overflowWrap: "break-word",
            whiteSpace: "normal",
            display: "block",
          }}
        >
          {originalDescription || "No description"}
        </Typography>
      ),
      createdBy: <Typography variant="body2">{row.createdByRaw}</Typography>,
      createdDate: (
        <Typography variant="body2">
          {formatDate(row.createdOnRaw, true).replace(",", "")}
        </Typography>
      ),
      linkSort: originalLink,
      descriptionSort: originalDescription,
    };
  });

  const actions = {
    edit: () => {},
    delete: () => {}
  };

  if (!rawLinkData || rawLinkData.length === 0) {
       return <NoDataFound />;
  }

  return (
    <>
      <Box
        sx={{
          p: 0,
          borderRadius: 4,
          opacity: Greyout ? 0.5 : 1,
          "& .MuiDataGrid-cell:first-of-type, & td:first-child": {
            color: "#ff6600 !important",
            cursor: "pointer",
            "&:hover": {
              textDecoration: "underline",
            },
          },
        }}
      >
        <CostStaticTable
          data={processedTableData}
          columns={columns}
          currencySymbol=""
          actions={actions}
          showFooter={false}
          formatDate={formatDate}
        />
      </Box>
    </>
  );
}