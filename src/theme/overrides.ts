import { alpha } from "@mui/material";

export function overrides(theme: any){
    return{
        MuiCssBaseline: {
            styleOverrides: {
              '*': {
                boxSizing: 'border-box',
              },
              html: {
                margin: 0,
                padding: 0,
                width: '100%',
                height: '100%',
                WebkitOverflowScrolling: 'touch',
              },
              body: {
                margin: 0,
                padding: 0,
                width: '100%',
                height: '100%',
              },
              '#root': {
                width: '100%',
                height: '100%',
              },
              MuiBackdrop: {
                styleOverrides: {
                  root: {
                    backgroundColor: alpha(theme.palette.grey[900], 0.8),
                  },
                  invisible: {
                    background: 'transparent',
                  },
                },
              },
              img: {
                width: "230px",
                padding: "5px",
                margin: "0 5px"
              },
             
            },
          },
    }
}