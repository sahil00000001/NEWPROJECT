import { Box, Pagination as MuiPagination, Stack } from '@mui/material';

const ClientSidePagination = ({showPagination, totalPages, currentPage, handlePageChange}: any) => {
    return (
    <>
         <Box sx={{ paddingTop: 4, paddingBottom: 4 }}>
            <Stack spacing={2} direction="row" justifyContent="center">
              {showPagination && <MuiPagination
                count={totalPages}
                page={currentPage}
                onChange={handlePageChange}
              />}
            </Stack>
          </Box>
    </>
  );
};

export default ClientSidePagination;
