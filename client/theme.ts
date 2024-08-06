/* eslint-disable @typescript-eslint/naming-convention */
import { createTheme } from "@mui/material";
import * as React from "react";

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#1b94d1',
    },
    secondary: {
      main: '#2a2b3a',
    },
    background: {
      default: '#2D2D2D',
      paper: '#353535',
    },
  },
  components: {
    MuiContainer: {
      defaultProps: {
        maxWidth: "xl",
      },
    },
  },
  typography: {
    fontFamily: '"Noto Sans JP", sans-serif',
    fontFamilySerif: '"Noto Serif JP", sans-serif',
    fontSize: 16,
    h1: {
      fontSize: 40,
    },
    h2: {
      fontSize: 36,
    },
    h3: {
      fontSize: 32,
    },
    h4: {
      fontSize: 24,
    },
    h5: {
      fontSize: 20,
    },
    h6: {
      fontSize: 18,
    },
  },
});

export default theme;

declare module '@mui/material/styles' {
  interface Theme {}
  
  interface ThemeOptions {}
  
  interface TypeBackground {}
  
  interface Palette {}
  
  interface PaletteOptions {}
}

declare module '@mui/material/styles/createTypography' {
  interface FontStyle {
    fontFamilySerif: React.CSSProperties['fontFamily'];
  }
}

