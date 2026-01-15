
import { Box } from "@mui/material";
import ExportToExcel from "../../../components/export/Export";
import {SearchBar , AdvanceFilterBtn } from "./SearchBar";
import { ManageColumns } from "./ManageColumns";
import { palette } from "../../../theme/palette";


type HeaderProps = {
    searchConfig:{
        search:boolean;
        setSearchTerm:any;
    };
    advancedFilterConfig:{
        advancedFilter:boolean;
        isActive:boolean;
        handleFilterDrawer:any;
    };
    exportConfig:{
        export:boolean;
        dataLength:number;
        filename:string;
        exportEndpoint:string;
        exportPayload:any;
    };
    manageColumnConfig:{
      manageColumn:boolean;
      type:string;
      columns:any;
      setColumnPreferences:any;
    }
};


const TableHeader: React.FC<HeaderProps> = ({ searchConfig, advancedFilterConfig, exportConfig, manageColumnConfig }) => {
  const colors = palette();
  return (
    <Box className="table-header"
    sx={{backgroundColor:colors.grey[200]}}>
      <Box component="div">
        {searchConfig.search && (
          <SearchBar
            setParentSearchTerm={searchConfig.setSearchTerm}
            />
        )}
        {advancedFilterConfig?.advancedFilter && (
          <AdvanceFilterBtn 
            isActive={advancedFilterConfig.isActive}
            handleFilterDrawer={advancedFilterConfig.handleFilterDrawer}
            />
        )}
        <Box
          component="span"
          sx={{
            margin: "0px 10px 0px 10px",
            position: "relative",
          }}
        ></Box>
      </Box>
      <Box component="div" className="buttons" sx={{ display: "flex" }}>
        <Box component="div">
          {exportConfig.export && (
            <ExportToExcel
              DisableExport={exportConfig.dataLength}
              filename={exportConfig.filename}
              exportPayload={exportConfig.exportPayload}
              exportEndpoint={exportConfig.exportEndpoint ?? ""}
            />
          )}
        </Box>
        {manageColumnConfig.manageColumn && (
          <ManageColumns
            columns={manageColumnConfig.columns}
            setColumnPreferences={manageColumnConfig.setColumnPreferences}
            preferenceType={manageColumnConfig.type}
          />
        )}
      </Box>
    </Box>
  );
};

export default TableHeader;
