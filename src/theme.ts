import { createTheme } from '@mui/material/styles';

export const gepoqTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1D4ED8',
      dark: '#1E40AF',
      light: '#EFF6FF',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#334155',
      contrastText: '#FFFFFF',
    },
    success: {
      main: '#15803D',
      light: '#F0FDF4',
    },
    warning: {
      main: '#B45309',
      light: '#FFFBEB',
    },
    error: {
      main: '#B91C1C',
      light: '#FEF2F2',
    },
    background: {
      default: '#F8FAFC',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#0F172A',
      secondary: '#475569',
    },
    divider: '#E2E8F0',
  },
  typography: {
    fontFamily: '"Public Sans", -apple-system, BlinkMacSystemFont, sans-serif',
    h1: {
      fontFamily: '"Plus Jakarta Sans", "Public Sans", sans-serif',
      fontWeight: 700,
      letterSpacing: '-0.02em',
      color: '#0F172A',
    },
    h2: {
      fontFamily: '"Plus Jakarta Sans", "Public Sans", sans-serif',
      fontWeight: 700,
      letterSpacing: '-0.015em',
      color: '#0F172A',
    },
    h3: {
      fontFamily: '"Plus Jakarta Sans", "Public Sans", sans-serif',
      fontWeight: 600,
      letterSpacing: '-0.01em',
      color: '#0F172A',
    },
    h4: {
      fontFamily: '"Plus Jakarta Sans", "Public Sans", sans-serif',
      fontWeight: 600,
      color: '#0F172A',
    },
    h5: {
      fontFamily: '"Plus Jakarta Sans", "Public Sans", sans-serif',
      fontWeight: 600,
      color: '#0F172A',
    },
    h6: {
      fontFamily: '"Plus Jakarta Sans", "Public Sans", sans-serif',
      fontWeight: 600,
      color: '#0F172A',
    },
    button: {
      fontFamily: '"Public Sans", sans-serif',
      fontWeight: 600,
      textTransform: 'none',
    },
  },
  shape: {
    borderRadius: 10,
  },
  components: {
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          minHeight: 42,
          paddingLeft: 20,
          paddingRight: 20,
          borderRadius: 8,
          whiteSpace: 'nowrap',
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: '#FFFFFF',
          borderRadius: 8,
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: '#CBD5E1',
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: '#94A3B8',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: '#1D4ED8',
            borderWidth: 1.5,
          },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: '#334155',
          fontWeight: 500,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          backgroundColor: '#F8FAFC',
          color: '#334155',
          fontWeight: 600,
          fontSize: '0.8125rem',
          borderBottom: '1px solid #E2E8F0',
        },
        body: {
          fontSize: '0.875rem',
          borderBottom: '1px solid #F1F5F9',
        },
      },
    },
  },
});
