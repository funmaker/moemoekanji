/* eslint-disable @typescript-eslint/naming-convention */
import { backdropClasses, ColorSystemOptions, createTheme, Palette, PaletteColor, PaletteColorOptions } from "@mui/material";

export const parseColorScheme = (value: string | null | undefined) => value === "light" ? "light" : "dark";

export type Colors = keyof {
  [K in keyof Palette as Palette[K] extends PaletteColor ? K : never]: Palette[K];
};

const palette = (mode: "light" | "dark"): ColorSystemOptions["palette"] => ({
  primary: { main: '#1b94d1' },
  secondary: {
    main: mode === "light" ? '#000000' : '#ffffff',
  },
  gayming: {
    main: 'hsl(calc(200deg + var(--gayming-hue)) 77% 46%)',
    dark: "hsl(calc(200deg + var(--gayming-hue) 78% 32%)",
    light: "hsl(calc(200deg + var(--gayming-hue) 66% 57%)",
    contrastText: "#fff",
  },
  background: {
    default: mode === "light" ? "#f8f8f8" : "#111111",
  },
});

const theme = createTheme({
  colorSchemes: {
    light: { palette: palette("light") },
    dark: { palette: palette("dark") },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: ({ palette }) => ({
        a: {
          color: palette.primary.main,
        },
      }),
    },
    MuiPaper: {
      variants: [
        {
          props: { variant: "acrylic" },
          style: ({ theme }) => ({
            backgroundColor: '#f8f9fe70',
            backdropFilter: 'blur(30px)',
            border: `1px solid ${theme.palette.divider}`,
          }),
        },
      ],
    },
    MuiDialog: {
      styleOverrides: {
        root: {
          [`& .${backdropClasses.root}`]: {
            backdropFilter: 'blur(10px)',
          },
        },
      },
    },
    MuiDialogTitle: {
      defaultProps: { variant: 'h4' },
      styleOverrides: {
        root: ({ theme }) => ({
          padding: '1.5rem',
          borderBottom: `1px solid ${theme.palette.divider}`,
        }),
      },
    },
    MuiDialogActions: {
      styleOverrides: {
        root: ({ theme }) => ({
          padding: '1.5rem',
          borderTop: `1px solid ${theme.palette.divider}`,
        }),
      },
    },
    MuiDialogContent: {
      styleOverrides: {
        root: {
          padding: '1.5rem !important',
        },
      },
    },
    MuiContainer: {
      defaultProps: { maxWidth: "lg" },
    },
    MuiAccordion: {
      styleOverrides: {
        root: ({ color, theme }) => ({
          "borderBottom": `${color ? theme.palette[color as Colors].main : theme.palette.divider} 0 solid`,
          "&:last-of-type": {
            borderBottomWidth: "2px",
          },
        }),
      },
      variants: [
        {
          props: { expanded: true },
          style: ({ theme }) => ({
            borderBottomLeftRadius: theme.shape.borderRadius,
            borderBottomRightRadius: theme.shape.borderRadius,
            borderBottomWidth: "2px",
          }),
        },
      ],
    },
  },
  typography: {
    fontFamily: '"Noto Sans JP", sans-serif',
    fontFamilySerif: '"Noto Serif JP", sans-serif',
    fontSize: 16,
    h1: { fontSize: 40, fontWeight: 700 },
    h2: { fontSize: 36, fontWeight: 700 },
    h3: { fontSize: 32, fontWeight: 700 },
    h4: { fontSize: 24, fontWeight: 700 },
    h5: { fontSize: 20, fontWeight: 700 },
    h6: { fontSize: 18, fontWeight: 600 },
    subtitle1: { fontSize: 16, fontWeight: 200 },
    body1: { fontSize: 16 },
    body2: { fontSize: 12, lineHeight: 1.5 },
    button: { fontWeight: 700, textTransform: 'none' },
  },
});

export default theme;

declare module '@mui/material/styles' {
  interface Palette {
    gayming: PaletteColor;
  }
  
  interface PaletteOptions {
    gayming: PaletteColorOptions;
  }
  
  interface TypographyVariants {
    fontFamilySerif: React.CSSProperties['fontFamily'];
  }
  
  interface TypographyVariantsOptions {
    fontFamilySerif?: React.CSSProperties['fontFamily'];
  }
}

declare module '@mui/material/Paper' {
  interface PaperPropsVariantOverrides {
    acrylic: true;
  }
}

declare module '@mui/material/Button' {
  interface ButtonPropsColorOverrides {
    gayming: true;
  }
}

declare module '@mui/material/LinearProgress' {
  interface LinearProgressPropsColorOverrides {
    gayming: true;
  }
}

