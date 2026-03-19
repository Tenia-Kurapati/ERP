import { createTheme } from '@mui/material/styles';

const theme = createTheme({
    palette: {
        mode: 'dark',
        primary: {
            main: '#ffffff',
            light: '#f8f9fa',
            dark: '#e9ecef',
            contrastText: '#000000',
        },
        secondary: {
            main: '#6c757d',
            light: '#adb5bd',
            dark: '#343a40',
        },
        success: {
            main: '#28a745', // Kept for status indicators
            light: '#85e090',
        },
        warning: {
            main: '#ffc107', // Kept for alerts
            light: '#ffe184',
        },
        error: {
            main: '#dc3545', // Kept for alerts
            light: '#f5929c',
        },
        background: {
            default: '#121212',
            paper: '#1e1e1e',
        },
        text: {
            primary: '#f8f9fa',
            secondary: '#adb5bd',
        },
        divider: 'rgba(255,255,255,0.1)',
    },
    typography: {
        fontFamily: "'Inter', -apple-system, sans-serif",
        h1: { fontWeight: 800 },
        h2: { fontWeight: 700 },
        h3: { fontWeight: 700 },
        h4: { fontWeight: 600 },
        h5: { fontWeight: 600 },
        h6: { fontWeight: 600 },
        button: { textTransform: 'none', fontWeight: 600 },
    },
    shape: {
        borderRadius: 8,
    },
    components: {
        MuiCssBaseline: {
            styleOverrides: { body: { scrollbarWidth: 'thin' } },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    background: '#1e1e1e',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: 12,
                    boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    background: '#1e1e1e',
                    backgroundImage: 'none',
                },
            },
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 6,
                    padding: '8px 20px',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    boxShadow: 'none',
                    '&:hover': { boxShadow: '0 4px 12px rgba(255,255,255,0.1)' },
                },
                contained: {
                    background: '#ffffff',
                    color: '#000000',
                    '&:hover': { background: '#e9ecef' },
                },
                outlined: {
                    borderColor: 'rgba(255,255,255,0.2)',
                    color: '#ffffff',
                    '&:hover': { borderColor: '#ffffff', background: 'rgba(255,255,255,0.05)' },
                }
            },
        },
        MuiTextField: {
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        borderRadius: 6,
                        '& fieldset': { borderColor: 'rgba(255,255,255,0.15)' },
                        '&:hover fieldset': { borderColor: '#adb5bd' },
                        '&.Mui-focused fieldset': { borderColor: '#ffffff' },
                    },
                },
            },
        },
        MuiTableHead: {
            styleOverrides: {
                root: {
                    '& .MuiTableCell-head': {
                        background: 'rgba(255,255,255,0.02)',
                        fontWeight: 600,
                        fontSize: '0.75rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.05em',
                        color: '#adb5bd',
                        borderBottom: '1px solid rgba(255,255,255,0.1)',
                    },
                },
            },
        },
        MuiTableRow: {
            styleOverrides: {
                root: {
                    '&:hover': { background: 'rgba(255,255,255,0.03)' },
                    transition: 'background 0.2s',
                },
            },
        },
        MuiChip: {
            styleOverrides: {
                root: { borderRadius: 4, fontWeight: 500 },
            },
        },
        MuiDialog: {
            styleOverrides: {
                paper: {
                    background: '#1e1e1e',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 12,
                },
            },
        },
        MuiDrawer: {
            styleOverrides: {
                paper: {
                    background: '#121212',
                    borderRight: '1px solid rgba(255,255,255,0.08)',
                    boxShadow: 'none',
                },
            },
        },
        MuiAppBar: {
            styleOverrides: {
                root: {
                    background: 'rgba(18, 18, 18, 0.95)',
                    backdropFilter: 'blur(10px)',
                    borderBottom: '1px solid rgba(255,255,255,0.08)',
                    boxShadow: 'none',
                },
            },
        },
        MuiLinearProgress: {
            styleOverrides: {
                root: {
                    borderRadius: 2,
                    background: 'rgba(255,255,255,0.1)',
                },
                bar: {
                    background: '#ffffff',
                    borderRadius: 2,
                },
            },
        },
    },
});

export default theme;
