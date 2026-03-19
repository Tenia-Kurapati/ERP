import React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';

export default function LoadingScreen() {
    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: '100vh',
                bgcolor: 'background.default',
            }}
        >
            <CircularProgress size={60} thickness={4} sx={{ color: '#ffffff', mb: 2 }} />
            <Typography variant="h6" sx={{ color: '#adb5bd', fontWeight: 600 }}>
                Loading ERP System...
            </Typography>
        </Box>
    );
}
